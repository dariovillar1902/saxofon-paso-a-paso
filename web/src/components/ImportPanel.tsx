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
const notas = (n: number) => `${n} ${n === 1 ? "nota" : "notas"}`;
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
    if (!p.notes.length) { setStatus({ text: "No encontré notas. Probá con algo como: Sol4:1 La4:1 Si4:2", kind: "bad" }); return; }
    load({ title: "Mi canción", notes: p.notes, ts: "4/4", tempo: 90 }, p.bad.length
      ? { text: `Salteé ${p.bad.length} elemento(s) que no pude leer: ${p.bad.slice(0, 5).join(", ")}`, kind: "bad" }
      : { text: `Leí ${notas(p.notes.length)}.`, kind: "good" });
  };

  const fromXml = async (file: File) => {
    setBusy(true); setStatus({ text: `Reading ${file.name}…` });
    try {
      const s = await importMusicXml(file);
      load({ title: s.title, notes: s.notes, ts: s.ts, tempo: s.tempo ?? 90 },
        { text: [`Leí “${s.title}”: ${notas(s.notes.length)}.`, ...s.warnings, "Si estaba escrita para piano o voz, cambiá “La partitura está escrita para”."].join(" "), kind: "good" });
    } catch (e) { setStatus({ text: (e as Error).message, kind: "bad" }); }
    finally { setBusy(false); }
  };

  const fromImages = async (files: File[]) => {
    abort.current = new AbortController();
    setBusy(true); setReading(true); setStatus({ text: "Leyendo tu partitura. Puede tardar hasta un minuto…" });
    try {
      const s = await importImages(files, abort.current.signal);
      setText(toTokens(s.notes));
      load({ title: s.title, notes: s.notes, ts: s.ts, tempo: s.tempo ?? 90 },
        { text: `Transcribí ${notas(s.notes.length)}. Comparalas con tu partitura; podés corregirlas en “Escribí las notas” y volver a previsualizar.`, kind: "good" });
    } catch (e) {
      setStatus((e as Error).name === "AbortError" ? { text: "Cancelado." } : { text: (e as Error).message, kind: "bad" });
    } finally { setBusy(false); setReading(false); abort.current = null; }
  };

  const makeSong = (): SongDef | null => {
    if (!result) return null;
    const t = Math.max(30, Math.min(240, tempo || 90));
    return {
      id: "u" + Date.now().toString(36), title: (title.trim() || "Mi canción").slice(0, 80),
      sub: "Importada · " + new Date().toLocaleDateString("es-AR"), kind: "Imported", level, tempo: t, ts, src: toTokens(result.notes),
    };
  };

  const serverNote = !API_URL
    ? "El servidor de importación todavía no está conectado, así que esta opción está apagada. Escribir las notas sí funciona."
    : caps === "loading" ? "Consultando el servidor de importación…" : caps == null ? "No se puede llegar al servidor de importación en este momento." : null;
  const imageOff = serverNote ?? (caps !== "loading" && caps && !caps.image ? "La lectura de fotos todavía no está configurada en el servidor." : null);

  return (
    <div className="stack">
      <div className="grid3">
        <div className="card stack">
          <h2 className="h3">Archivo MusicXML</h2>
          <p className="small muted">La opción más precisa. Casi todos los programas de partituras lo exportan (MuseScore: Archivo → Exportar → MusicXML). Acepta <code>.musicxml</code>, <code>.xml</code> y <code>.mxl</code>. Se usa la línea de arriba de la partitura.</p>
          <label className={`btn file ${serverNote || busy ? "off" : ""}`}>
            Elegir archivo
            <input id="fXml" type="file" accept=".musicxml,.xml,.mxl" disabled={!!serverNote || busy}
              onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void fromXml(f); }} />
          </label>
          {serverNote && <p className="small warn">{serverNote}</p>}
        </div>
        <div className="card stack">
          <h2 className="h3">Foto o PDF</h2>
          <p className="small muted">Claude lee una foto, captura o PDF de la partitura y escribe la melodía. Revisá el resultado antes de guardar.</p>
          <label className={`btn file ${imageOff || busy ? "off" : ""}`}>
            Elegir fotos o PDF
          <input id="fImg" type="file" accept="image/png,image/jpeg,image/webp,application/pdf" multiple disabled={!!imageOff || busy}
            onChange={(e) => {
              const fs = [...(e.target.files ?? [])].slice(0, caps && caps !== "loading" ? caps.maxImageFiles : 5);
              e.target.value = "";
              if (fs.length) void fromImages(fs);
            }} />
          </label>
          {imageOff && <p className="small warn">{imageOff}</p>}
          {reading && <button className="btn" type="button" onClick={() => abort.current?.abort()}>Cancelar</button>}
        </div>
        <div className="card stack">
          <h2 className="h3">Escribí las notas</h2>
          <p className="small muted">Nombre de la nota con octava y duración en tiempos: <code>Sol4:1</code> es una negra, <code>:2</code> blanca, <code>:0.5</code> corchea. Usá <code>#</code> o <code>b</code> para sostenidos y bemoles, y <code>r:1</code> para un silencio.</p>
          <textarea id="tNotes" spellCheck={false} value={text} onChange={(e) => setText(e.target.value)} />
          <div className="row"><button className="btn" type="button" onClick={fromText}>Previsualizar estas notas</button></div>
        </div>
      </div>

      <p className={`status ${status.kind ?? ""}`} role="status">{status.text}</p>

      {raw && result && (
        <div className="card stack" ref={previewRef}>
          <h2 className="h3">Revisá y guardá</h2>
          <div className="form">
            <label>Título <input id="iTitle" type="text" value={title} onChange={(e) => setTitle(e.target.value)} /></label>
            <label>La partitura está escrita para
              <select id="iSrc" value={src} onChange={(e) => setSrc(e.target.value as SheetSource)}>
                <option value="same">Saxo (mi instrumento)</option>
                <option value="concert">Tono real (en Do): piano, voz, guitarra, flauta, violín</option>
                <option value="bb">Instrumento en Si♭: trompeta, clarinete, saxo tenor o soprano</option>
                <option value="eb">Instrumento en Mi♭: saxo alto o barítono</option>
              </select>
            </label>
            <label>Tempo (pulsos por minuto) <input id="iTempo" type="number" min={30} max={240} value={tempo} onChange={(e) => setTempo(+e.target.value)} /></label>
            <label>Compás
              <select id="iTs" value={ts} onChange={(e) => setTs(e.target.value)}>
                {[...new Set([...TIME_SIGS, ts])].map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
          </div>
          <div className="row">
            <span className="pill">Nivel {level} · {LEVELS[level]}</span>
            <span className="small muted">{notas(result.notes.length)}{result.moved ? ` · ${result.moved} nota(s) movida(s) una octava para entrar en el registro del saxo` : ""}</span>
          </div>
          <Staff notes={result.notes} barBeats={tsBeats(ts)} />
          <div className="row">
            <button className="btn pri" type="button" onClick={() => {
              const s = makeSong(); if (!s) return;
              setMine([...mine, s]);
              router.push(`/canciones/${s.id}`);
            }}>Guardar en Mis importadas</button>
            <button className="btn" type="button" onClick={() => {
              const s = makeSong(); if (!s) return;
              try { sessionStorage.setItem(PREVIEW_KEY, JSON.stringify({ ...s, sub: "Sin guardar" })); } catch { /* blocked */ }
              router.push("/canciones/preview");
            }}>Practicar sin guardar</button>
          </div>
        </div>
      )}
    </div>
  );
}
