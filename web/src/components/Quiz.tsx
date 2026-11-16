"use client";

import { useState } from "react";
import { LET, solO, spell } from "@/lib/music";
import { Staff } from "./Staff";

const POOL = [62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83, 84];

/** "Name that note": show a note on the staff, the learner picks Do–Si. */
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
      <div className="row spread"><h3>Quiz: name the note</h3><span className="pill">{score.right} / {score.total}</span></div>
      <p className="small muted">Which note is on the staff? After you answer, the sax shows its fingering.</p>
      <Staff notes={[{ m, d: 4 }]} bars={false} labels={false} minWidth={200} />
      <div className="quiz">
        {LET.map((l, i) => (
          <button key={l} type="button" onClick={() => answer(i)}
            className={picked == null ? "" : i === correct ? "ok" : i === picked ? "no" : ""}>{l}</button>
        ))}
      </div>
      <div className="row spread">
        <span className={`status ${picked == null ? "" : picked === correct ? "good" : "bad"}`} role="status">
          {picked == null ? "" : picked === correct ? `Yes! That's ${solO(m)}. Here's how to finger it.` : `It's ${solO(m)}. Here's how to finger it.`}
        </span>
        <button className="btn" type="button" onClick={next}>Next note</button>
      </div>
    </div>
  );
}
