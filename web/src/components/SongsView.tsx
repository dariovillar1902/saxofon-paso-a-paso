"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LEVELS, fingering, solO, tsBeats, type Instrument, type Note } from "@/lib/music";
import { KIND_LABEL, LIBRARY, hydrate, type Song, type SongDef } from "@/lib/songs";
import { synth } from "@/lib/audio";
import { useInstrument, useMySongs } from "@/lib/storage";
import { SaxView } from "./sax/SaxView";
import { Staff, staffLayout } from "./Staff";
import { Hands } from "./Hands";
import { Icon } from "./Icon";

const stars = (l: number) => "★".repeat(l) + "☆".repeat(5 - l);
type Run = { times: number[]; end: number; out: GainNode; start: number };

export const PREVIEW_KEY = "saxpp.preview";
const noop = () => () => {};
/** False during server render and hydration, true afterwards (imported songs only exist in the browser). */
const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

export function SongsView({ songId }: { songId: string }) {
  const router = useRouter();
  // "Practise without saving" from the import page hands the song over in sessionStorage.
  const [sessionPreview, setSessionPreview] = useState<SongDef | null>(null);
  useEffect(() => {
    if (songId !== "preview") return;
    try {
      const raw = sessionStorage.getItem(PREVIEW_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sessionStorage only exists in the browser
      if (raw) setSessionPreview(JSON.parse(raw) as SongDef);
    } catch { /* blocked storage */ }
  }, [songId]);
  const preview = songId === "preview" ? sessionPreview ?? undefined : undefined;
  const [inst] = useInstrument();
  const [mine, setMine] = useMySongs();
  const [filter, setFilter] = useState<"all" | "lib" | "mine">("all");
  const hydrated = useHydrated();

  const all = useMemo(() => [
    ...LIBRARY.map((s) => ({ ...s, mine: false })),
    ...mine.map((s) => ({ ...s, mine: true })),
  ].sort((a, b) => a.level - b.level || Number(a.mine) - Number(b.mine)), [mine]);

  const def = preview ?? all.find((s) => s.id === songId);
  const song: Song | null = useMemo(() => (def ? hydrate(def, !!(def as { mine?: boolean }).mine) : null), [def]);

  const visible = all.filter((s) => filter === "all" || (filter === "mine" ? s.mine : !s.mine));
  const groups = [1, 2, 3, 4, 5].map((l) => ({ l, items: visible.filter((s) => s.level === l) })).filter((g) => g.items.length);

  return (
    <div className="songs">
      <aside className="stack">
        <div className="seg">
          {([["all", "Todas"], ["lib", "Incluidas"], ["mine", "Mis importadas"]] as const).map(([f, label]) => (
            <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>{label}</button>
          ))}
        </div>
        {groups.length === 0 && <p className="small muted">Todavía no importaste canciones. Usá <Link href="/importar">Importar partitura</Link> para agregar una.</p>}
        {groups.map((g) => (
          <div key={g.l} className="stack tight">
            <div className="lvl"><span className="label">Nivel {g.l} · {LEVELS[g.l]}</span><span className="stars">{stars(g.l)}</span></div>
            {g.items.map((s) => (
              <Link key={s.id} href={`/canciones/${s.id}`} className="sitem" aria-current={s.id === song?.id ? "true" : undefined} scroll={false}>
                <b>{s.title}</b><span className="pill">{s.mine ? "Tuya" : KIND_LABEL[s.kind]}</span><span className="sub">{s.sub}</span>
              </Link>
            ))}
          </div>
        ))}
      </aside>

      {!song && (!hydrated || songId === "preview") ? (
        <div className="card"><p className="muted">Cargando la canción…</p></div>
      ) : !song ? (
        <div className="card stack"><h2>No encontramos la canción</h2><p className="muted">Puede que la hayas importado en otro navegador. Las canciones importadas se guardan solo en el dispositivo donde las importaste.</p></div>
      ) : (
        <Player key={song.id} song={song} inst={inst} canDelete={!!song.mine && !preview}
          onDelete={() => { setMine(mine.filter((s) => s.id !== song.id)); router.push("/canciones"); }} />
      )}
    </div>
  );
}

function Player({ song, inst, canDelete, onDelete }: { song: Song; inst: Instrument; canDelete: boolean; onDelete: () => void }) {
  const [idx, setIdx] = useState(0);
  const [tempo, setTempo] = useState(song.tempo);
  const [isPlaying, setIsPlaying] = useState(false);
  const [sound, setSound] = useState(true);
  const [countIn, setCountIn] = useState(true);
  const [loop, setLoop] = useState(false);
  const [preview1, setPreview1] = useState<number | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const run = useRef<Run | null>(null);
  const raf = useRef(0);
  const staffRef = useRef<HTMLDivElement>(null);
  const [counting, setCounting] = useState(false);

  const stop = useCallback(() => {
    cancelAnimationFrame(raf.current);
    const r = run.current, c = synth.context;
    if (r && c) { r.out.gain.setTargetAtTime(0, c.currentTime, 0.02); setTimeout(() => r.out.disconnect(), 300); }
    run.current = null;
    setIsPlaying(false);
    setCounting(false);
  }, []);

  useEffect(() => stop, [stop]);

  const layout = useMemo(() => (song ? staffLayout(song.notes, tsBeats(song.ts), song.pickup ?? 0) : null), [song]);
  useEffect(() => {
    const box = staffRef.current, x = layout?.xs[idx];
    if (!box || x == null) return;
    const target = Math.max(0, x - box.clientWidth / 3);
    if (Math.abs(box.scrollLeft - target) > box.clientWidth / 4) box.scrollTo({ left: target, behavior: "smooth" });
  }, [idx, layout]);

  const playFromRef = useRef<(from: number) => void>(() => {});
  const playFrom = useCallback((from: number) => {
    stop();
    const out = synth.bus(), c = synth.context;
    if (!out || !c) return;
    const spb = 60 / tempo;
    let t = c.currentTime + 0.12;
    if (countIn) {
      const bb = Math.round(tsBeats(song.ts));
      for (let k = 0; k < bb; k++) synth.click(t + k * spb, k === 0, out);
      t += bb * spb;
      setCounting(true);
    }
    const times: number[] = [];
    for (let j = from; j < song.notes.length; j++) {
      times[j] = t;
      const n = song.notes[j], dur = n.d * spb;
      if (n.m != null && sound) synth.tone(n.m, inst, t, dur * 0.9, out);
      t += dur;
    }
    run.current = { times, end: t, out, start: from };
    setIsPlaying(true);
    setPreview1(null);
    const tick = () => {
      const r = run.current;
      if (!r) return;
      const now = c.currentTime;
      if (now >= r.end) {
        if (loop) { playFromRef.current(0); return; }
        stop();
        return;
      }
      let j = -1;
      for (let k = r.start; k < r.times.length; k++) { if (r.times[k] <= now) j = k; else break; }
      if (j >= 0) { setCounting(false); setIdx(j); }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, [song, tempo, countIn, sound, inst, loop, stop]);
  useEffect(() => { playFromRef.current = playFrom; }, [playFrom]);

  const toggle = useCallback(() => {
    if (!song) return;
    if (run.current) { stop(); return; }
    playFrom(idx >= song.notes.length - 1 ? 0 : idx);
  }, [song, idx, playFrom, stop]);

  const step = useCallback((d: number) => {
    if (!song) return;
    stop();
    const i = Math.max(0, Math.min(song.notes.length - 1, idx + d));
    setIdx(i);
    setPreview1(null);
    const n = song.notes[i];
    if (n.m != null) synth.hear(n.m, inst, 0.7);
  }, [song, idx, inst, stop]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input,textarea,select,button")) return;
      if (e.key === " ") { e.preventDefault(); toggle(); }
      if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle, step]);

  const cur: Note | undefined = song.notes[idx];
  const shownM = preview1 ?? cur?.m ?? null;
  const next = song.notes[idx + 1];
  const keys = shownM != null ? fingering(shownM) ?? [] : [];
  const needed = [...new Set(song.notes.filter((n) => n.m != null).map((n) => n.m as number))].sort((a, b) => a - b);

  return (
        <div className="stack">
          <div className="card stack">
            <div className="row spread top">
              <div className="stack tight"><h2>{song.title}</h2><span className="muted">{song.sub}</span></div>
              <div className="row"><span className="pill">Nivel {song.level} · {LEVELS[song.level]}</span><span className="pill">{song.ts} · {song.notes.length} notas</span></div>
            </div>
            <div className="row small">
              <span className="label">Notas que vas a usar</span>
              {needed.map((m) => (
                <button key={m} type="button" className="chip" title="Ver digitación" onClick={() => { stop(); setPreview1(m); synth.hear(m, inst, 0.7); }}>{solO(m)}</button>
              ))}
            </div>
            <Staff ref={staffRef} notes={song.notes} barBeats={tsBeats(song.ts)} pickup={song.pickup ?? 0} current={preview1 == null ? idx : -1}
              onNoteClick={(i) => { if (run.current) playFrom(i); else { setIdx(i); setPreview1(null); const n = song.notes[i]; if (n.m != null) synth.hear(n.m, inst, 0.7); } }} />
            <div className="row">
              <button className="btn pri" type="button" onClick={toggle}>{isPlaying ? <><Icon name="pause" />Pausa</> : <><Icon name="play" />Reproducir</>}</button>
              <button className="btn" type="button" aria-label="Volver al principio" onClick={() => { const was = !!run.current; stop(); setIdx(0); if (was) playFrom(0); }}><Icon name="rewind" /></button>
              <button className="btn" type="button" aria-label="Nota anterior" onClick={() => step(-1)}><Icon name="prev" /></button>
              <button className="btn" type="button" aria-label="Nota siguiente" onClick={() => step(1)}><Icon name="next" /></button>
              <label className="row small">Tempo
                <input type="range" min={40} max={180} step={2} value={tempo} onChange={(e) => setTempo(+e.target.value)}
                  onPointerUp={() => { if (run.current) playFrom(idx); }} />
                <span className="num">{tempo} bpm</span>
              </label>
            </div>
            <div className="row small">
              <label className="row"><input type="checkbox" checked={sound} onChange={(e) => setSound(e.target.checked)} /> Sonido</label>
              <label className="row"><input type="checkbox" checked={countIn} onChange={(e) => setCountIn(e.target.checked)} /> Cuenta previa</label>
              <label className="row"><input type="checkbox" checked={loop} onChange={(e) => setLoop(e.target.checked)} /> Repetir</label>
              {canDelete && (
                <button className="btn push" type="button" style={confirmDelete ? { color: "var(--bad)" } : undefined}
                  onClick={() => { if (!confirmDelete) { setConfirmDelete(true); return; } onDelete(); }}>{confirmDelete ? "Hacé clic de nuevo para borrar" : "Borrar esta canción"}</button>
              )}
            </div>
          </div>
          <div className="workbench">
            <div className="card stack now">
              <span className="label">{preview1 != null ? "Digitación" : "Ahora"}</span>
              <span className="nm">{counting ? "Preparate…" : shownM == null ? "Silencio" : solO(shownM)}</span>
              <span className="muted">{preview1 != null ? "" : next ? `Sigue: ${next.m == null ? "silencio" : solO(next.m)}` : "Última nota"}</span>
              <Hands keys={keys} />
            </div>
            <div className="card saxcard">
              <SaxView keys={keys} playing={isPlaying && !counting && cur?.m != null} />
            </div>
          </div>
        </div>
  );
}
