using System.IO.Compression;
using System.Text;
using Saxofon.Api.Services;

namespace Saxofon.Api.Tests;

public class MusicXmlParserTests
{
    private const string Score = """
        <?xml version="1.0" encoding="UTF-8"?>
        <score-partwise version="4.0">
          <work><work-title>Test Tune</work-title></work>
          <part-list><score-part id="P1"><part-name>Alto Sax</part-name></score-part></part-list>
          <part id="P1">
            <measure number="1">
              <attributes><divisions>2</divisions><time><beats>3</beats><beat-type>4</beat-type></time></attributes>
              <direction><sound tempo="96"/></direction>
              <note><pitch><step>G</step><octave>4</octave></pitch><duration>2</duration></note>
              <note><pitch><step>B</step><octave>4</octave></pitch><duration>2</duration></note>
              <note><chord/><pitch><step>D</step><octave>5</octave></pitch><duration>2</duration></note>
              <note><pitch><step>F</step><alter>1</alter><octave>4</octave></pitch><duration>2</duration><tie type="start"/></note>
            </measure>
            <measure number="2">
              <note><pitch><step>F</step><alter>1</alter><octave>4</octave></pitch><duration>1</duration><tie type="stop"/></note>
              <note><rest/><duration>1</duration></note>
              <note><grace/><pitch><step>A</step><octave>4</octave></pitch></note>
              <note><pitch><step>B</step><alter>-1</alter><octave>4</octave></pitch><duration>4</duration></note>
              <backup><duration>6</duration></backup>
              <note><pitch><step>C</step><octave>4</octave></pitch><duration>6</duration></note>
            </measure>
          </part>
        </score-partwise>
        """;

    [Fact]
    public void Reads_title_time_and_tempo()
    {
        var s = MusicXmlParser.ParseXml(Score, "x.musicxml");
        Assert.Equal("Test Tune", s.Title);
        Assert.Equal("3/4", s.TimeSignature);
        Assert.Equal(96, s.Tempo);
    }

    [Fact]
    public void Keeps_top_line_merges_ties_and_skips_chords_grace_and_other_voices()
    {
        var s = MusicXmlParser.ParseXml(Score, "x.musicxml");
        var got = s.Notes.Select(n => (n.Midi, n.Beats)).ToArray();
        (int?, double)[] want = [(67, 1), (71, 1), (66, 1.5), (null, 0.5), (70, 2)];
        Assert.Equal(want, got);
        Assert.Equal(2, s.Warnings.Count);
    }

    [Fact]
    public void Reads_compressed_mxl()
    {
        using var ms = new MemoryStream();
        using (var zip = new ZipArchive(ms, ZipArchiveMode.Create, leaveOpen: true))
        {
            Write(zip, "META-INF/container.xml", """<container><rootfiles><rootfile full-path="score.xml"/></rootfiles></container>""");
            Write(zip, "score.xml", Score);
        }
        ms.Position = 0;
        var s = MusicXmlParser.Parse(ms, "tune.mxl");
        Assert.Equal(5, s.Notes.Count);
    }

    [Theory]
    [InlineData("not xml at all", "no es un MusicXML válido")]
    [InlineData("<score-timewise/>", "timewise")]
    [InlineData("<score-partwise><part id='P1'><measure/></part></score-partwise>", "No se encontraron notas")]
    public void Rejects_bad_input_with_readable_errors(string xml, string expected)
    {
        var ex = Assert.Throws<ScoreParseException>(() => MusicXmlParser.ParseXml(xml, "a.xml"));
        Assert.Contains(expected, ex.Message);
    }

    private static void Write(ZipArchive zip, string name, string text)
    {
        using var w = new StreamWriter(zip.CreateEntry(name).Open(), Encoding.UTF8);
        w.Write(text);
    }
}
