using System.Text.Json;
using Anthropic;
using Anthropic.Exceptions;
using Anthropic.Models.Beta.Messages;
using Saxofon.Api.Models;

namespace Saxofon.Api.Services;

public sealed record SheetImage(byte[] Data, string MediaType);

public sealed class SheetReaderException(string message, int statusCode) : Exception(message)
{
    public int StatusCode { get; } = statusCode;
}

public interface ISheetReader
{
    bool IsConfigured { get; }
    Task<ParsedScore> ReadAsync(IReadOnlyList<SheetImage> pages, CancellationToken ct);
}

/// <summary>Transcribes photos, screenshots or PDFs of sheet music with Claude.</summary>
public sealed class ClaudeSheetReader(IConfiguration config, ILogger<ClaudeSheetReader> log) : ISheetReader
{
    private const string Model = "claude-opus-5-5";

    private readonly string? _apiKey = config["ANTHROPIC_API_KEY"];
    private AnthropicClient? _client;

    public bool IsConfigured => !string.IsNullOrWhiteSpace(_apiKey);

    private const string Prompt = """
        These pages are sheet music. Transcribe the melody of the top staff (the first single-line part), in order, across all pages.
        - Write each pitch exactly as printed; do not transpose. Apply the key signature and accidentals.
        - step is the letter name (C D E F G A B), alter is -1 for flat, 1 for sharp, 0 otherwise, and octave uses scientific pitch notation (middle C is C4; the bottom line of the treble clef is E4).
        - beats is the length in quarter-note beats: whole 4, dotted half 3, half 2, dotted quarter 1.5, quarter 1, eighth 0.5, sixteenth 0.25. Merge tied notes into one note.
        - Rests have rest: true (step "C", alter 0, octave 4 are ignored for rests).
        - If there are chords, keep only the top note. Expand simple repeat signs.
        - timeSignature like "4/4"; tempo in beats per minute, or 0 if not marked; title from the page, or "" if none.
        """;

    private static readonly Dictionary<string, JsonElement> Schema = new()
    {
        ["type"] = JsonSerializer.SerializeToElement("object"),
        ["additionalProperties"] = JsonSerializer.SerializeToElement(false),
        ["required"] = JsonSerializer.SerializeToElement(new[] { "title", "timeSignature", "tempo", "notes" }),
        ["properties"] = JsonSerializer.SerializeToElement(new Dictionary<string, object>
        {
            ["title"] = new { type = "string" },
            ["timeSignature"] = new { type = "string" },
            ["tempo"] = new { type = "integer" },
            ["notes"] = new
            {
                type = "array",
                items = new Dictionary<string, object>
                {
                    ["type"] = "object",
                    ["additionalProperties"] = false,
                    ["required"] = new[] { "rest", "step", "alter", "octave", "beats" },
                    ["properties"] = new Dictionary<string, object>
                    {
                        ["rest"] = new { type = "boolean" },
                        ["step"] = new { type = "string", @enum = new[] { "C", "D", "E", "F", "G", "A", "B" } },
                        ["alter"] = new { type = "integer" },
                        ["octave"] = new { type = "integer" },
                        ["beats"] = new { type = "number" },
                    },
                },
            },
        }),
    };

    public async Task<ParsedScore> ReadAsync(IReadOnlyList<SheetImage> pages, CancellationToken ct)
    {
        if (!IsConfigured) throw new SheetReaderException("La lectura de fotos no está configurada en este servidor.", StatusCodes.Status503ServiceUnavailable);
        _client ??= new AnthropicClient { ApiKey = _apiKey };

        var content = new List<BetaContentBlockParam>();
        foreach (var p in pages)
        {
            var b64 = Convert.ToBase64String(p.Data);
            if (p.MediaType == "application/pdf")
                content.Add(new BetaRequestDocumentBlock { Source = new BetaBase64PdfSource { Data = b64 } });
            else
                content.Add(new BetaImageBlockParam { Source = new BetaBase64ImageSource { Data = b64, MediaType = p.MediaType switch
                {
                    "image/png" => MediaType.ImagePng,
                    "image/webp" => MediaType.ImageWebP,
                    "image/gif" => MediaType.ImageGif,
                    _ => MediaType.ImageJpeg,
                } } });
        }
        content.Add(new BetaTextBlockParam { Text = Prompt });

        BetaMessage response;
        try
        {
            response = await _client.Beta.Messages.Create(new MessageCreateParams
            {
                Model = Model,
                MaxTokens = 16000,
                Betas = ["server-side-fallback-2026-07-01"],
                Fallbacks = new Default(),
                OutputConfig = new BetaOutputConfig
                {
                    Effort = Effort.Medium,
                    Format = new BetaJsonOutputFormat { Schema = Schema },
                },
                Messages = [new BetaUserMessageParam { Content = content }],
            }, ct);
        }
        catch (AnthropicRateLimitException)
        {
            throw new SheetReaderException("El lector de partituras está ocupado. Probá de nuevo en un minuto.", StatusCodes.Status429TooManyRequests);
        }
        catch (AnthropicApiException ex)
        {
            log.LogError(ex, "Claude request failed");
            throw new SheetReaderException("El lector de partituras falló. Probá de nuevo o usá MusicXML.", StatusCodes.Status502BadGateway);
        }

        if (response.StopReason == "refusal")
            throw new SheetReaderException("No se pudo leer esta imagen como partitura.", StatusCodes.Status422UnprocessableEntity);
        if (response.StopReason == "max_tokens")
            throw new SheetReaderException("La obra es demasiado larga para leerla de una vez. Probá con menos páginas.", StatusCodes.Status422UnprocessableEntity);

        var json = string.Concat(response.Content.Select(b => b.Value).OfType<BetaTextBlock>().Select(t => t.Text));
        return ToScore(json);
    }

    public static ParsedScore ToScore(string json)
    {
        Transcription? t;
        try { t = JsonSerializer.Deserialize<Transcription>(json, new JsonSerializerOptions(JsonSerializerDefaults.Web)); }
        catch (JsonException) { t = null; }
        if (t?.Notes is null || t.Notes.Count == 0)
            throw new SheetReaderException("No se encontró una melodía. Probá con una foto más nítida y de frente, de una sola página.", StatusCodes.Status422UnprocessableEntity);

        var pcs = new Dictionary<string, int> { ["C"] = 0, ["D"] = 2, ["E"] = 4, ["F"] = 5, ["G"] = 7, ["A"] = 9, ["B"] = 11 };
        var notes = t.Notes
            .Where(n => n.Beats > 0 && n.Beats <= 16)
            .Select(n => n.Rest || !pcs.TryGetValue(n.Step ?? "", out var pc)
                ? new ScoreNote(null, n.Beats)
                : new ScoreNote(12 * (n.Octave + 1) + pc + Math.Clamp(n.Alter, -2, 2), n.Beats))
            .ToList();
        if (!notes.Any(n => n.Midi is not null))
            throw new SheetReaderException("No se encontró una melodía. Probá con una foto más nítida y de frente, de una sola página.", StatusCodes.Status422UnprocessableEntity);

        var ts = System.Text.RegularExpressions.Regex.IsMatch(t.TimeSignature ?? "", @"^\d{1,2}/\d{1,2}$") ? t.TimeSignature! : "4/4";
        var title = string.IsNullOrWhiteSpace(t.Title) ? "Canción importada" : t.Title.Trim()[..Math.Min(80, t.Title.Trim().Length)];
        return new ParsedScore(title, ts, t.Tempo is > 20 and < 400 ? t.Tempo : null, notes,
            ["Transcripción automática. Comparala con tu partitura antes de practicar."]);
    }

    private sealed record Transcription(string? Title, string? TimeSignature, int? Tempo, List<TNote>? Notes);
    private sealed record TNote(bool Rest, string? Step, int Alter, int Octave, double Beats);
}
