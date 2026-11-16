namespace Saxofon.Api.Models;

/// <summary>One note or rest. <see cref="Midi"/> is null for a rest. Beats are quarter-note beats.</summary>
public sealed record ScoreNote(int? Midi, double Beats);

/// <summary>A single-line melody read from sheet music, pitches exactly as printed (not transposed).</summary>
public sealed record ParsedScore(
    string Title,
    string TimeSignature,
    int? Tempo,
    IReadOnlyList<ScoreNote> Notes,
    IReadOnlyList<string> Warnings);

public sealed record ImportCapabilities(bool MusicXml, bool Image, int MaxImageFiles, long MaxUploadBytes);
