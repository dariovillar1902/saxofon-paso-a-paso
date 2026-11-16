"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CONCERT_OFFSET, EN, HIGH, LET, LET_PC, LOW, altName, en, fingering, register, sol, solO, spell, tips,
} from "@/lib/music";
import { synth } from "@/lib/audio";
import { useInstrument } from "@/lib/storage";
import { SaxView } from "./sax/SaxView";
import { Staff } from "./Staff";
import { Hands } from "./Hands";
import { Quiz } from "./Quiz";

export function NoteExplorer() {
  const params = useSearchParams();
  const initial = Number(params.get("m"));
  const [m, setM] = useState(Number.isFinite(initial) && initial >= LOW && initial <= HIGH ? initial : 67);
  const [playing, setPlaying] = useState(false);
  const [inst] = useInstrument();
  const walk = useRef<ReturnType<typeof setInterval> | null>(null);
  const airTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback((next: number, sound: boolean) => {
    setM(next);
    if (sound && fingering(next)) {
      synth.hear(next, inst, 0.9);
      setPlaying(true);
      if (airTimer.current) clearTimeout(airTimer.current);
      airTimer.current = setTimeout(() => setPlaying(false), 900);
    }
  }, [inst]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input,textarea,select")) return;
      if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); show(Math.min(HIGH, m + 1), true); }
      if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); show(Math.max(LOW, m - 1), true); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [m, show]);
  useEffect(() => () => { if (walk.current) clearInterval(walk.current); }, []);

  const sp = spell(m);
  const keys = fingering(m);
  const pick = (l: number, a: number, o: number) => show(12 * (o + 1) + LET_PC[l] + a, true);
  const alt = altName(m);

  const walkScale = () => {
    const seq = [60, 62, 64, 65, 67, 69, 71, 72];
    if (walk.current) clearInterval(walk.current);
    let i = 0;
    show(seq[0], true);
    walk.current = setInterval(() => {
      i++;
      if (i >= seq.length) { if (walk.current) clearInterval(walk.current); return; }
      show(seq[i], true);
    }, 850);
  };

  return (
    <div className="workbench">
      <div className="stack">
        <div className="card stack">
          <div className="letters">
            {LET.map((l, i) => (
              <button key={l} type="button" aria-pressed={sp.l === i} onClick={() => pick(i, 0, sp.oct)}>
                {l}<small>{EN[i]}</small>
              </button>
            ))}
          </div>
          <div className="row spread">
            <div className="row">
              <span className="label">Sharp / flat</span>
              <div className="seg">
                {[[-1, "♭"], [0, "♮"], [1, "♯"]].map(([a, s]) => (
                  <button key={a} type="button" aria-pressed={sp.a === a} onClick={() => pick(sp.l, a as number, sp.oct)}>{s}</button>
                ))}
              </div>
            </div>
            <div className="row">
              <span className="label">Octave</span>
              <div className="seg">
                {[3, 4, 5, 6].map((o) => (
                  <button key={o} type="button" aria-pressed={sp.oct === o} onClick={() => pick(sp.l, sp.a, o)}>{o}</button>
                ))}
              </div>
            </div>
            <div className="row">
              <button className="btn" type="button" aria-label="Half step down" onClick={() => show(Math.max(LOW, m - 1), true)}>◀</button>
              <button className="btn" type="button" aria-label="Half step up" onClick={() => show(Math.min(HIGH, m + 1), true)}>▶</button>
            </div>
          </div>
        </div>

        <div className="card stack">
          <div className="bignote"><span className="nm">{sol(m)}</span><span className="muted">{en(m)} · octave {sp.oct}{alt ? ` · also called ${alt}` : ""}</span></div>
          <div className="row">
            <span className="pill">{keys ? register(m) : "Out of range"}</span>
            <span className="pill">Sounds as {solO(m + CONCERT_OFFSET[inst])} on the piano ({inst})</span>
          </div>
          <Staff notes={[{ m, d: 4 }]} bars={false} minWidth={200} />
          <ul className="tips">
            {keys ? tips(m).map((t) => <li key={t}>{t}</li>) : <li className="warn">{solO(m)} is outside the normal saxophone range (Si♭3 to Fa6). Pick another octave.</li>}
          </ul>
          <div className="row">
            <button className="btn pri" type="button" disabled={!keys} onClick={() => show(m, true)}>▶ Hear it</button>
            <button className="btn" type="button" onClick={walkScale}>Walk the Do mayor scale</button>
          </div>
        </div>

        <Quiz onAnswer={(q) => show(q, true)} />
      </div>

      <div className="card saxcard">
        <SaxView keys={keys ?? []} playing={playing} />
        <Hands keys={keys ?? []} />
      </div>
    </div>
  );
}
