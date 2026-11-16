"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LEVELS, estimateLevel, parseTokens, toTokens, transformNotes, tsBeats, type Note, type SheetSource } from "@/lib/music";
import { API_URL, getCapabilities, importImages, importMusicXml, type ImportCapabilities } from "@/lib/api";
import { useInstrument, useMySongs } from "@/lib/storage";
import type { SongDef } from "@/lib/songs";
import { Staff } from "./Staff";
import { PREVIEW_KEY } from "./SongsView";

type Raw = { title: string; notes: Note[]; ts: string; tempo: number };
type Status = { text: string; kind?: "good" | "bad" };
const TIME_SIGS = ["4/4", "3/4", "2/4", "6/8", "12/8", "5/4"];
const EXAMPLE = "Sol4:1 Sol4:1 Re5:1 Re5:1 | Mi5:1 Mi5:1 Re5:2 | Do5:1 Do5:1 Si4:1 Si4:1 | La4:1 La4:1 Sol4:2";

export function ImportPanel() {
  const router = useRouter();
  const [inst] = useInstrument();
  const [mine, setMine] = useMySongs();
  const [caps, setCaps] = useState<ImportCapabilities | null | "loading">(API_URL ? "loading" : null);
  const [status, setStatus] = useState<Status>({ text: "" });
  const [busy, setBusy] = useState(false);
  const [reading, setReading] = useState(false);
  const [text, setText] = useState(EXAMPLE);
  const [raw, setRaw] = useState<Raw | null>(null);
  const [title, setTitle] = useState("");
  const [src, setSrc] = useState<SheetSource>("same");
  const [tempo, setTempo] = useState(90);
  const [ts, setTs] = useState("4/4");
  const abort = useRef<AbortController | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!API_URL) return;
    const ctl = new AbortController();
    getCapabilities(ctl.signal).then((c) => { if (!ctl.signal.aborted) setCaps(c); });
    return () => ctl.abort();
  }, []);

  const result = useMemo(() => (raw ? transformNotes(raw.notes, src, inst) : null), [raw, src, inst]);
  const level = result ? estimateLevel(result.notes, tempo) : 1;

  const load = (r: Raw, message: Status) => {
    setRaw(r); setTitle(r.title); setTempo(r.tempo); setTs(r.ts); setSrc("same"); setStatus(message);
    setTimeout(() => previewRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  const fromText = () => {
    const p = parseTokens(text);
    if (!p.notes.length) { setStatus({ text: "No notes found. Try something like: Sol4:1 La4:1 Si4:2", kind: "bad" }); return; }
    load({ title: "My song", notes: p.notes, ts: "4/4", tempo: 90 }, p.bad.length
      ? { text: `Skipped ${p.bad.length} item(s) that couldn't be read: ${p.bad.slice(0, 5).join(", ")}`, kind: "bad" }
      : { text: `Read ${p.notes.length} notes.`, kind: "good" });
  };

  const fromXml = async (file: File) => {
    setBusy(true); setStatus({ text: `Reading ${file.name}…` });
    try {
      const s = await importMusicXml(file);
      load({ title: s.title, notes: s.notes, ts: s.ts, tempo: s.tempo ?? 90 },
        { text: [`Read “${s.title}”: ${s.notes.length} notes.`, ...s.warnings, "If it was written for piano or voice, change “The sheet is written for”."].join(" "), kind: "good" });
    } catch (e) { setStatus({ text: (e as Error).message, kind: "bad" }); }
    finally { setBusy(false); }
  };

  const fromImages = async (files: File[]) => {
    abort.current = new AbortController();
    setBusy(true); setReading(true); setStatus({ text: "Reading your sheet music. This can take up to a minute…" });
    try {
      const s = await importImages(files, abort.current.signal);
      setText(toTokens(s.notes));
      load({ title: s.title, notes: s.notes, ts: s.ts, tempo: s.tempo ?? 90 },
        { text: `Transcribed ${s.notes.length} notes. Compare with your sheet; you can fix notes in “Type the notes” and preview again.`, kind: "good" });
    } catch (e) {
      setStatus((e as Error).name === "AbortError" ? { text: "Stopped." } : { text: (e as Error).message, kind: "bad" });
    } finally { setBusy(false); setReading(false); abort.current = null; }
  };

  const makeSong = (): SongDef | null => {
    if (!result) return null;
    const t = Math.max(30, Math.min(240, tempo || 90));
    return {
      id: "u" + Date.now().toString(36), title: (title.trim() || "My song").slice(0, 80),
      sub: "Imported · " + new Date().toLocaleDateString(), kind: "Imported", level, tempo: t, ts, src: toTokens(result.notes),
    };
  };

  const serverNote = !API_URL
    ? "The import server isn't connected yet, so this option is off. Typing notes works."
    : caps === "loading" ? "Checking the import server…" : caps == null ? "The import server isn't reachable right now." : null;
  const imageOff = serverNote ?? (caps !== "loading" && caps && !caps.image ? "Reading photos isn't set up on the server yet." : null);

  return (
    <div className="stack">
      <div className="grid3">
        <div className="card stack">
          <h3>MusicXML file</h3>
          <p className="small muted">The most accurate option. Most notation apps export it (MuseScore: File → Export → MusicXML). Accepts <code>.musicxml</code>, <code>.xml</code> and <code>.mxl</code>. The top line of the score is used.</p>
          <input id="fXml" type="file" accept=".musicxml,.xml,.mxl" disabled={!!serverNote || busy}
            onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void fromXml(f); }} />
          {serverNote && <p className="small warn">{serverNote}</p>}
        </div>
        <div className="card stack">
          <h3>Photo or PDF</h3>
          <p className="small muted">Claude reads a photo, screenshot or PDF of the sheet music and writes out the melody. Check the result before saving.</p>
          <input id="fImg" type="file" accept="image/png,image/jpeg,image/webp,application/pdf" multiple disabled={!!imageOff || busy}
            onChange={(e) => {
              const fs = [...(e.target.files ?? [])].slice(0, caps && caps !== "loading" ? caps.maxImageFiles : 5);
              e.target.value = "";
              if (fs.length) void fromImages(fs);
            }} />
          {imageOff && <p className="small warn">{imageOff}</p>}
          {reading && <button className="btn" type="button" onClick={() => abort.current?.abort()}>Stop</button>}
        </div>
        <div className="card stack">
          <h3>Type the notes</h3>
          <p className="small muted">Spanish names with octave and length in beats: <code>Sol4:1</code> is a quarter note, <code>:2</code> half, <code>:0.5</code> eighth. Use <code>#</code> or <code>b</code> for sharps and flats, and <code>r:1</code> for a rest.</p>
          <textarea id="tNotes" spellCheck={false} value={text} onChange={(e) => setText(e.target.value)} />
          <div className="row"><button className="btn" type="button" onClick={fromText}>Preview these notes</button></div>
        </div>
      </div>

      <p className={`status ${status.kind ?? ""}`} role="status">{status.text}</p>

      {raw && result && (
        <div className="card stack" ref={previewRef}>
          <h3>Check and save</h3>
          <div className="form">
            <label>Title <input id="iTitle" type="text" value={title} onChange={(e) => setTitle(e.target.value)} /></label>
            <label>The sheet is written for
              <select id="iSrc" value={src} onChange={(e) => setSrc(e.target.value as SheetSource)}>
                <option value="same">Saxophone (my instrument)</option>
                <option value="concert">Concert pitch: piano, voice, guitar, flute, violin</option>
                <option value="bb">B♭ instrument: trumpet, clarinet, tenor or soprano sax</option>
                <option value="eb">E♭ instrument: alto or baritone sax</option>
              </select>
            </label>
            <label>Tempo (beats per minute) <input id="iTempo" type="number" min={30} max={240} value={tempo} onChange={(e) => setTempo(+e.target.value)} /></label>
            <label>Time signature
              <select id="iTs" value={ts} onChange={(e) => setTs(e.target.value)}>
                {[...new Set([...TIME_SIGS, ts])].map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
          </div>
          <div className="row">
            <span className="pill">Level {level} · {LEVELS[level]}</span>
            <span className="small muted">{result.notes.length} notes{result.moved ? ` · ${result.moved} note(s) moved an octave to fit the sax range` : ""}</span>
          </div>
          <Staff notes={result.notes} barBeats={tsBeats(ts)} />
          <div className="row">
            <button className="btn pri" type="button" onClick={() => {
              const s = makeSong(); if (!s) return;
              setMine([...mine, s]);
              router.push(`/songs/${s.id}`);
            }}>Save to My imports</button>
            <button className="btn" type="button" onClick={() => {
              const s = makeSong(); if (!s) return;
              try { sessionStorage.setItem(PREVIEW_KEY, JSON.stringify({ ...s, sub: "Not saved" })); } catch { /* blocked */ }
              router.push("/songs/preview");
            }}>Practise without saving</button>
          </div>
        </div>
      )}
    </div>
  );
}
