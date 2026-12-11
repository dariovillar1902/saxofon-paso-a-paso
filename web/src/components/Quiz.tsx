"use client";

import { useState } from "react";
import { LET, solO, spell } from "@/lib/music";
import { Staff } from "./Staff";

const POOL = [62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83, 84];

/** "¿Qué nota es?": muestra una nota en el pentagrama y el alumno elige Do–Si. */
export function Quiz({ onAnswer }: { onAnswer: (m: number) => void }) {
  const [m, setM] = useState(71);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const correct = spell(m).l;

  const next = () => {
    let n: number;
    do n = POOL[Math.floor(Math.random() * POOL.length)]; while (n === m);
    setM(n);
    setPicked(null);
  };
  const answer = (l: number) => {
    if (picked != null) return;
    setPicked(l);
    setScore((s) => ({ right: s.right + (l === correct ? 1 : 0), total: s.total + 1 }));
    onAnswer(m);
  };

  return (
    <div className="card stack">
      <div className="row spread"><h2 className="h3">Desafío: ¿qué nota es?</h2><span className="pill">{score.right} / {score.total}</span></div>
      <p className="small muted">¿Qué nota hay en el pentagrama? Cuando respondas, el saxo te muestra su digitación.</p>
      <Staff notes={[{ m, d: 4 }]} bars={false} labels={false} minWidth={200} />
      <div className="quiz">
        {LET.map((l, i) => (
          <button key={l} type="button" onClick={() => answer(i)}
            className={picked == null ? "" : i === correct ? "ok" : i === picked ? "no" : ""}>{l}</button>
        ))}
      </div>
      <div className="row spread">
        <span className={`status ${picked == null ? "" : picked === correct ? "good" : "bad"}`} role="status">
          {picked == null ? "" : picked === correct ? `¡Sí! Es ${solO(m)}. Así se digita.` : `Es ${solO(m)}. Así se digita.`}
        </span>
        <button className="btn" type="button" onClick={next}>Otra nota</button>
      </div>
    </div>
  );
}
