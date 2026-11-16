using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.AspNetCore.RateLimiting;
using Saxofon.Api.Models;
using Saxofon.Api.Services;

const long MaxUploadBytes = 15 * 1024 * 1024;
const int MaxImageFiles = 5;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddProblemDetails();
builder.Services.AddSingleton<ISheetReader, ClaudeSheetReader>();
builder.Services.Configure<FormOptions>(o => o.MultipartBodyLengthLimit = MaxUploadBytes);
builder.WebHost.ConfigureKestrel(o => o.Limits.MaxRequestBodySize = MaxUploadBytes);

// Comma-separated list, e.g. "https://saxofon.vercel.app,http://localhost:3000"
var origins = (builder.Configuration["ALLOWED_ORIGINS"] ?? "http://localhost:3000")
    .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p.WithOrigins(origins).AllowAnyHeader().WithMethods("GET", "POST")));

// Photo reading calls a paid API: limit it per client IP.
builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    o.AddPolicy("image", ctx => RateLimitPartition.GetFixedWindowLimiter(
        ctx.Connection.RemoteIpAddress?.ToString() ?? "unknown",
        _ => new FixedWindowRateLimiterOptions { PermitLimit = 10, Window = TimeSpan.FromHours(1) }));
});
builder.Services.Configure<Microsoft.AspNetCore.Builder.ForwardedHeadersOptions>(o =>
{
    o.ForwardedHeaders = Microsoft.AspNetCore.HttpOverrides.ForwardedHeaders.XForwardedFor | Microsoft.AspNetCore.HttpOverrides.ForwardedHeaders.XForwardedProto;
    o.KnownIPNetworks.Clear();
    o.KnownProxies.Clear();
});

var app = builder.Build();

app.UseForwardedHeaders();
app.UseExceptionHandler();
app.UseCors();
app.UseRateLimiter();

app.MapGet("/health", () => Results.Ok(new { status = "ok" }));

var import = app.MapGroup("/api/import").DisableAntiforgery();

import.MapGet("/capabilities", (ISheetReader reader) =>
    new ImportCapabilities(MusicXml: true, Image: reader.IsConfigured, MaxImageFiles, MaxUploadBytes));

import.MapPost("/musicxml", async (IFormFile file) =>
{
    if (file.Length == 0) return Problem("El archivo está vacío.", 400);
    var name = file.FileName ?? "score.xml";
    if (!new[] { ".xml", ".musicxml", ".mxl" }.Any(e => name.EndsWith(e, StringComparison.OrdinalIgnoreCase)))
        return Problem("Subí un archivo .musicxml, .xml o .mxl.", 415);
    try
    {
        await using var s = file.OpenReadStream();
        using var ms = new MemoryStream();
        await s.CopyToAsync(ms);
        ms.Position = 0;
        return Results.Ok(MusicXmlParser.Parse(ms, name));
    }
    catch (ScoreParseException ex) { return Problem(ex.Message, 422); }
});

import.MapPost("/image", async (IFormFileCollection files, ISheetReader reader, CancellationToken ct) =>
{
    if (!reader.IsConfigured) return Problem("La lectura de fotos no está configurada en este servidor.", 503);
    if (files.Count == 0) return Problem("Agregá al menos una foto o un PDF.", 400);
    if (files.Count > MaxImageFiles) return Problem($"Mandá como máximo {MaxImageFiles} archivos a la vez.", 400);

    var allowed = new HashSet<string> { "image/jpeg", "image/png", "image/webp", "image/gif", "application/pdf" };
    var pages = new List<SheetImage>();
    foreach (var f in files)
    {
        if (!allowed.Contains(f.ContentType)) return Problem($"{f.FileName}: usá un archivo JPEG, PNG, WebP o PDF.", 415);
        await using var s = f.OpenReadStream();
        using var ms = new MemoryStream();
        await s.CopyToAsync(ms, ct);
        pages.Add(new SheetImage(ms.ToArray(), f.ContentType));
    }
    try { return Results.Ok(await reader.ReadAsync(pages, ct)); }
    catch (SheetReaderException ex) { return Problem(ex.Message, ex.StatusCode); }
}).RequireRateLimiting("image");

app.Run();

static IResult Problem(string detail, int status) => Results.Problem(detail: detail, statusCode: status);

public partial class Program;
