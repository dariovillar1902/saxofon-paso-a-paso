using System.Net;
using System.Net.Http.Json;
using System.Text;
using Microsoft.AspNetCore.Mvc.Testing;
using Saxofon.Api.Models;
using Saxofon.Api.Services;

namespace Saxofon.Api.Tests;

public class ApiTests(WebApplicationFactory<Program> factory) : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly HttpClient _http = factory.WithWebHostBuilder(b => b.UseSetting("ANTHROPIC_API_KEY", "")).CreateClient();

    [Fact]
    public async Task Health_is_ok() =>
        Assert.Equal(HttpStatusCode.OK, (await _http.GetAsync("/health")).StatusCode);

    [Fact]
    public async Task Capabilities_report_image_reading_off_without_a_key()
    {
        var caps = await _http.GetFromJsonAsync<ImportCapabilities>("/api/import/capabilities");
        Assert.True(caps!.MusicXml);
        Assert.False(caps.Image);
    }

    [Fact]
    public async Task Musicxml_upload_returns_notes()
    {
        const string xml = """
            <score-partwise><part id="P1"><measure>
              <attributes><divisions>1</divisions></attributes>
              <note><pitch><step>B</step><octave>4</octave></pitch><duration>1</duration></note>
              <note><pitch><step>A</step><octave>4</octave></pitch><duration>1</duration></note>
              <note><pitch><step>G</step><octave>4</octave></pitch><duration>2</duration></note>
            </measure></part></score-partwise>
            """;
        using var form = new MultipartFormDataContent { { new StringContent(xml, Encoding.UTF8, "application/xml"), "file", "hot-cross-buns.musicxml" } };
        var res = await _http.PostAsync("/api/import/musicxml", form);
        res.EnsureSuccessStatusCode();
        var score = await res.Content.ReadFromJsonAsync<ParsedScore>();
        Assert.Equal([71, 69, 67], score!.Notes.Select(n => n.Midi!.Value));
        Assert.Equal("hot-cross-buns", score.Title);
    }

    [Fact]
    public async Task Musicxml_rejects_wrong_extension()
    {
        using var form = new MultipartFormDataContent { { new StringContent("x"), "file", "song.pdf" } };
        Assert.Equal(HttpStatusCode.UnsupportedMediaType, (await _http.PostAsync("/api/import/musicxml", form)).StatusCode);
    }

    [Fact]
    public async Task Image_is_unavailable_without_a_key()
    {
        using var form = new MultipartFormDataContent { { new ByteArrayContent([1, 2, 3]) { Headers = { ContentType = new("image/png") } }, "files", "a.png" } };
        Assert.Equal(HttpStatusCode.ServiceUnavailable, (await _http.PostAsync("/api/import/image", form)).StatusCode);
    }

    [Fact]
    public void Transcription_json_maps_to_written_pitches()
    {
        var s = ClaudeSheetReader.ToScore("""
            {"title":"Estrellita","timeSignature":"4/4","tempo":0,"notes":[
              {"rest":false,"step":"G","alter":0,"octave":4,"beats":1},
              {"rest":false,"step":"F","alter":1,"octave":5,"beats":0.5},
              {"rest":true,"step":"C","alter":0,"octave":4,"beats":2}]}
            """);
        Assert.Equal([67, 78, null], s.Notes.Select(n => n.Midi));
        Assert.Null(s.Tempo);
    }
}
