import { forwardRef } from "react";
import { sol, spell, type Note } from "@/lib/music";
import styles from "./staff.module.css";

type Props = {
  notes: Note[];
  barBeats?: number;
  pickup?: number;
  current?: number;
  labels?: boolean;
  bars?: boolean;
  minWidth?: number;
  onNoteClick?: (i: number) => void;
};

const REST = { whole: "\u{1D13B}", half: "\u{1D13C}", quarter: "\u{1D13D}", eighth: "\u{1D13E}", sixteenth: "\u{1D13F}" };

/** Layout: x position of each note. Exposed so players can scroll to the current note. */
export function staffLayout(notes: Note[], barBeats = 4, pickup = 0, bars = true) {
  let x = 62, beat = 0;
  const xs: number[] = [], barXs: number[] = [];
  notes.forEach((n, i) => {
    xs.push(x);
    beat += n.d;
    const adv = Math.max(32, 25 + Math.min(n.d, 4) * 12);
    x += adv;
    if (bars && i < notes.length - 1 && beat > 1e-6 && beat >= pickup - 1e-6) {
      const q = (beat - pickup) / barBeats;
      if (Math.abs(q - Math.round(q)) < 1e-6) { barXs.push(x - 12); x += 6; }
    }
  });
  return { xs, barXs, end: x };
}

function NoteGlyph({ n, x, i, labels, current, onClick }: { n: Note; x: number; i: number; labels: boolean; current: boolean; onClick?: (i: number) => void }) {
  const cls = `${styles.nt} ${current ? styles.cur : ""}`;
  const handler = onClick ? () => onClick(i) : undefined;
  const hl = <rect className={styles.hl} x={x - 13} y={6} width={26} height={labels ? 142 : 112} rx={6} />;
  if (n.m == null) {
    const g = n.d >= 4 ? REST.whole : n.d >= 2 ? REST.half : n.d >= 1 ? REST.quarter : n.d >= 0.5 ? REST.eighth : REST.sixteenth;
    return (
      <g className={cls} onClick={handler}>
        {hl}
        <text className={styles.music} x={x} y={80} fontSize={40} textAnchor="middle">{g}</text>
        {labels && <text className={styles.lbl} x={x} y={140} textAnchor="middle">sil.</text>}
      </g>
    );
  }
  const sp = spell(n.m), step = sp.oct * 7 + sp.l - 30, y = 100 - step * 5;
  const ledgers: number[] = [];
  for (let k = -2; k >= step; k -= 2) ledgers.push(100 - k * 5);
  for (let k = 10; k <= step; k += 2) ledgers.push(100 - k * 5);
  const d = n.d, hollow = d >= 2, up = step < 4, sx = up ? x + 5.4 : x - 5.4, y2 = up ? y - 32 : y + 32;
  const flags = d < 4 ? (d < 0.5 ? 2 : d < 1 ? 1 : 0) : 0;
  return (
    <g className={cls} onClick={handler}>
      {hl}
      {ledgers.map((ly) => <line key={ly} className={styles.stroke} x1={x - 10} x2={x + 10} y1={ly} y2={ly} />)}
      {sp.a !== 0 && <text className={styles.music} x={x - 15} y={y + 5} fontSize={17} textAnchor="middle">{sp.a > 0 ? "♯" : "♭"}</text>}
      <ellipse className={`${styles.head} ${hollow ? styles.hollow : ""}`} cx={x} cy={y} rx={5.9} ry={4.2} transform={`rotate(-20 ${x} ${y})`} />
      {d < 4 && <line className={styles.stroke} x1={sx} x2={sx} y1={y} y2={y2} />}
      {Array.from({ length: flags }, (_, k) => {
        const yy = up ? y2 + k * 7 : y2 - k * 7;
        return <path key={k} className={styles.stroke} d={up ? `M${sx} ${yy} q9 7 5 17` : `M${sx} ${yy} q9 -7 5 -17`} />;
      })}
      {[3, 1.5, 0.75, 6].includes(d) && <circle cx={x + 10} cy={step % 2 === 0 ? y - 3 : y} r={1.8} fill="currentColor" />}
      {labels && <text className={styles.lbl} x={x} y={140} textAnchor="middle">{sol(n.m)}</text>}
    </g>
  );
}

/** Pentagrama en clave de sol con el nombre de cada nota debajo. */
export const Staff = forwardRef<HTMLDivElement, Props>(function Staff(
  { notes, barBeats = 4, pickup = 0, current = -1, labels = true, bars = true, minWidth = 0, onNoteClick }, ref,
) {
  const { xs, barXs, end } = staffLayout(notes, barBeats, pickup, bars);
  const W = Math.max(end + 4, minWidth), H = labels ? 150 : 122;
  return (
    <div className={styles.box} ref={ref}>
      <svg className={styles.svg} viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label="Pentagrama">
        {[0, 1, 2, 3, 4].map((k) => <line key={k} className={styles.line} x1={0} x2={W} y1={60 + k * 10} y2={60 + k * 10} />)}
        <text className={styles.music} x={8} y={90} fontSize={40}>{"\u{1D11E}"}</text>
        {barXs.map((bx) => <line key={bx} className={styles.bar} x1={bx} x2={bx} y1={60} y2={100} />)}
        {bars && notes.length > 0 && (
          <>
            <line className={styles.bar} x1={end - 12} x2={end - 12} y1={60} y2={100} />
            <line className={styles.bar} x1={end - 8} x2={end - 8} y1={60} y2={100} strokeWidth={3} />
          </>
        )}
        {notes.map((n, i) => <NoteGlyph key={i} n={n} x={xs[i]} i={i} labels={labels} current={i === current} onClick={onNoteClick} />)}
      </svg>
    </div>
  );
});
