using System.IO.Compression;
using System.Text.RegularExpressions;
using System.Xml;
using System.Xml.Linq;
using Saxofon.Api.Models;

namespace Saxofon.Api.Services;

public sealed class ScoreParseException(string message) : Exception(message);

/// <summary>
/// Reads the top line of a MusicXML score (partwise, .xml/.musicxml, or compressed .mxl).
/// Keeps voice 1 of staff 1, drops chord tones and grace notes, and merges tied notes.
/// </summary>
public static partial class MusicXmlParser
{
    private static readonly Dictionary<string, int> StepPc = new()
    {
        ["C"] = 0, ["D"] = 2, ["E"] = 4, ["F"] = 5, ["G"] = 7, ["A"] = 9, ["B"] = 11,
    };

    public static ParsedScore Parse(Stream stream, string fileName)
    {
        if (fileName.EndsWith(".mxl", StringComparison.OrdinalIgnoreCase))
        {
            return ParseXml(ExtractMxl(stream), fileName);
        }
        using var reader = new StreamReader(stream);
        return ParseXml(reader.ReadToEnd(), fileName);
    }

    public static string ExtractMxl(Stream stream)
    {
        ZipArchive zip;
        try { zip = new ZipArchive(stream, ZipArchiveMode.Read, leaveOpen: true); }
        catch (InvalidDataException) { throw new ScoreParseException("Este archivo .mxl no es un MusicXML comprimido válido."); }

        using (zip)
        {
            string? path = null;
            var container = zip.GetEntry("META-INF/container.xml");
            if (container is not null)
            {
                using var r = new StreamReader(container.Open());
                var m = FullPathRegex().Match(r.ReadToEnd());
                if (m.Success) path = m.Groups[1].Value;
            }
            path ??= zip.Entries
                .Select(e => e.FullName)
                .FirstOrDefault(n => !n.StartsWith("META-INF", StringComparison.OrdinalIgnoreCase)
                    && (n.EndsWith(".xml", StringComparison.OrdinalIgnoreCase) || n.EndsWith(".musicxml", StringComparison.OrdinalIgnoreCase)));
            var entry = path is null ? null : zip.GetEntry(path);
            if (entry is null) throw new ScoreParseException("No se encontró ninguna partitura dentro del archivo .mxl.");
            using var sr = new StreamReader(entry.Open());
            return sr.ReadToEnd();
        }
    }

    public static ParsedScore ParseXml(string xml, string fileName)
    {
        XDocument doc;
        try
        {
            var settings = new XmlReaderSettings { DtdProcessing = DtdProcessing.Ignore, XmlResolver = null };
            using var xr = XmlReader.Create(new StringReader(xml), settings);
            doc = XDocument.Load(xr);
        }
        catch (XmlException) { throw new ScoreParseException("Este archivo no es un MusicXML válido."); }

        var root = doc.Root ?? throw new ScoreParseException("El archivo está vacío.");
        if (root.Name.LocalName == "score-timewise")
            throw new ScoreParseException("El MusicXML \"timewise\" no está soportado. Volvé a exportarlo como MusicXML estándar (partwise).");
        if (root.Name.LocalName != "score-partwise")
            throw new ScoreParseException("Este archivo no es una partitura MusicXML.");

        var part = El(root, "part").FirstOrDefault() ?? throw new ScoreParseException("No se encontró música en este archivo.");
        var title = (Desc(root, "work-title").FirstOrDefault()?.Value
                     ?? Desc(root, "movement-title").FirstOrDefault()?.Value
                     ?? Path.GetFileNameWithoutExtension(fileName)).Trim();

        var warnings = new List<string>();
        double divisions = 1;
        string? timeSig = null;
        int? tempo = null;
        var notes = new List<(int? Midi, double Beats, bool TieOpen)>();
        bool sawChords = false, sawOtherVoices = false;

        foreach (var measure in El(part, "measure"))
        {
            var skipRest = false;
            foreach (var el in measure.Elements())
            {
                switch (el.Name.LocalName)
                {
                    case "attributes":
                        if (double.TryParse(Child(el, "divisions")?.Value, out var dv) && dv > 0) divisions = dv;
                        var time = Child(el, "time");
                        if (time is not null && timeSig is null)
                        {
                            var b = Child(time, "beats")?.Value; var bt = Child(time, "beat-type")?.Value;
                            if (b is not null && bt is not null) timeSig = $"{b.Trim()}/{bt.Trim()}";
                        }
                        break;
                    case "backup":
                        skipRest = true; sawOtherVoices = true;
                        break;
                    case "sound":
                    case "direction":
                        var snd = el.Name.LocalName == "sound" ? el : Desc(el, "sound").FirstOrDefault();
                        if (tempo is null && double.TryParse(snd?.Attribute("tempo")?.Value, System.Globalization.CultureInfo.InvariantCulture, out var t) && t > 0)
                            tempo = (int)Math.Round(t);
                        break;
                    case "note" when !skipRest:
                        if (Child(el, "chord") is not null) { sawChords = true; continue; }
                        if (Child(el, "grace") is not null) continue;
                        var staff = Child(el, "staff")?.Value.Trim();
                        if (staff is not null && staff != "1") continue;
                        if (!double.TryParse(Child(el, "duration")?.Value, System.Globalization.CultureInfo.InvariantCulture, out var dur) || dur <= 0) continue;
                        var beats = Math.Round(dur / divisions, 4);

                        if (Child(el, "rest") is not null) { notes.Add((null, beats, false)); continue; }
                        var pitch = Child(el, "pitch");
                        if (pitch is null) continue;
                        var step = Child(pitch, "step")?.Value.Trim().ToUpperInvariant() ?? "";
                        if (!StepPc.TryGetValue(step, out var pc)) continue;
                        double.TryParse(Child(pitch, "alter")?.Value, System.Globalization.CultureInfo.InvariantCulture, out var alter);
                        if (!int.TryParse(Child(pitch, "octave")?.Value, out var octave)) continue;
                        var midi = 12 * (octave + 1) + pc + (int)Math.Round(alter);

                        var ties = El(el, "tie").Select(x => (string?)x.Attribute("type")).ToList();
                        var tieStart = ties.Contains("start");
                        if (ties.Contains("stop") && notes.Count > 0 && notes[^1].Midi == midi && notes[^1].TieOpen)
                        {
                            var prev = notes[^1];
                            notes[^1] = (prev.Midi, Math.Round(prev.Beats + beats, 4), tieStart);
                            continue;
                        }
                        notes.Add((midi, beats, tieStart));
                        break;
                }
            }
        }

        if (!notes.Any(n => n.Midi is not null))
            throw new ScoreParseException("No se encontraron notas en la primera parte de este archivo.");
        if (sawChords) warnings.Add("Había acordes; se dejó solo la nota más aguda de cada uno.");
        if (sawOtherVoices) warnings.Add("Había más voces o un segundo pentagrama; se dejó solo la primera línea.");

        return new ParsedScore(
            string.IsNullOrWhiteSpace(title) ? "Canción importada" : title,
            timeSig ?? "4/4",
            tempo,
            notes.Select(n => new ScoreNote(n.Midi, n.Beats)).ToList(),
            warnings);
    }

    private static IEnumerable<XElement> El(XElement e, string name) => e.Elements().Where(x => x.Name.LocalName == name);
    private static IEnumerable<XElement> Desc(XElement e, string name) => e.Descendants().Where(x => x.Name.LocalName == name);
    private static XElement? Child(XElement e, string name) => El(e, name).FirstOrDefault();

    [GeneratedRegex("full-path=\"([^\"]+)\"")]
    private static partial Regex FullPathRegex();
}
