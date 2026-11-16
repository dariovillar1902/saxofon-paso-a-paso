/** Teoría musical para saxo, con nombres de notas en español. Todas las alturas son notas ESCRITAS, como números MIDI. */

export type Note = { m: number | null; d: number }; // m = written MIDI pitch (null = rest), d = length in quarter-note beats
export type Instrument = "alto" | "tenor";

export const LET = ["Do", "Re", "Mi", "Fa", "Sol", "La", "Si"] as const;
export const EN = ["C", "D", "E", "F", "G", "A", "B"] as const;
export const LET_PC = [0, 2, 4, 5, 7, 9, 11];
const SPELL: [number, number][] = [[0, 0], [0, 1], [1, 0], [2, -1], [2, 0], [3, 0], [3, 1], [4, 0], [4, 1], [5, 0], [6, -1], [6, 0]];
const ALT_NAME: Record<number, string> = { 1: "Re♭", 3: "Re♯", 6: "Sol♭", 8: "La♭", 10: "La♯" };

export const LOW = 58; // Si♭3
export const HIGH = 89; // Fa6
/** Written pitch + this = concert pitch. */
export const CONCERT_OFFSET: Record<Instrument, number> = { alto: -9, tenor: -14 };

export function spell(m: number) {
  const pc = ((m % 12) + 12) % 12;
  const [l, a] = SPELL[pc];
  return { l, a, oct: Math.floor(m / 12) - 1 };
}
export const accSymbol = (a: number) => (a > 0 ? "♯" : a < 0 ? "♭" : "");
export const sol = (m: number) => { const s = spell(m); return LET[s.l] + accSymbol(s.a); };
export const solO = (m: number) => sol(m) + spell(m).oct;
export const en = (m: number) => { const s = spell(m); return EN[s.l] + accSymbol(s.a) + s.oct; };
export const altName = (m: number) => ALT_NAME[((m % 12) + 12) % 12];

/* ---------------- fingerings ---------------- */
export type KeyId =
  | "oct" | "palmD" | "palmEb" | "palmF" | "L1" | "bis" | "L2" | "L3" | "gs" | "cs" | "lowB" | "lowBb"
  | "sideE" | "sideC" | "sideBb" | "R1" | "R2" | "R3" | "rEb" | "rC";

const BASE: Record<number, KeyId[]> = {
  62: ["L1", "L2", "L3", "R1", "R2", "R3"], 63: ["L1", "L2", "L3", "R1", "R2", "R3", "rEb"], 64: ["L1", "L2", "L3", "R1", "R2"],
  65: ["L1", "L2", "L3", "R1"], 66: ["L1", "L2", "L3", "R2"], 67: ["L1", "L2", "L3"], 68: ["L1", "L2", "L3", "gs"],
  69: ["L1", "L2"], 70: ["L1", "bis"], 71: ["L1"], 72: ["L2"], 73: [],
};
const SPECIAL: Record<number, KeyId[]> = {
  58: ["L1", "L2", "L3", "lowBb", "R1", "R2", "R3"], 59: ["L1", "L2", "L3", "lowB", "R1", "R2", "R3"],
  60: ["L1", "L2", "L3", "R1", "R2", "R3", "rC"], 61: ["L1", "L2", "L3", "cs", "R1", "R2", "R3", "rC"],
  86: ["oct", "palmD"], 87: ["oct", "palmD", "palmEb"], 88: ["oct", "palmD", "palmEb", "sideE"], 89: ["oct", "palmD", "palmEb", "palmF", "sideE"],
};
export function fingering(m: number): KeyId[] | null {
  if (SPECIAL[m]) return SPECIAL[m];
  if (BASE[m]) return BASE[m];
  if (m >= 74 && m <= 85) return ["oct", ...BASE[m - 12]];
  return null;
}

export const KEY_NAME: Record<KeyId, string> = {
  oct: "Llave de octava", palmD: "Llave de palma Re", palmEb: "Llave de palma Mi♭", palmF: "Llave de palma Fa", L1: "Llave Si",
  bis: "Llave Si♭ bis", L2: "Llave La", L3: "Llave Sol", gs: "Llave Sol♯", cs: "Llave Do♯ grave", lowB: "Llave Si grave",
  lowBb: "Llave Si♭ grave", sideE: "Llave lateral Mi agudo", sideC: "Llave lateral Do", sideBb: "Llave lateral Si♭",
  R1: "Llave Fa", R2: "Llave Mi", R3: "Llave Re", rEb: "Llave Mi♭", rC: "Llave Do grave",
};
export type FingerId = "LT" | "LP" | "L1" | "L2" | "L3" | "L4" | "RS" | "R1" | "R2" | "R3" | "R4";
export const FINGER_OF: Record<KeyId, FingerId> = {
  oct: "LT", palmD: "LP", palmEb: "LP", palmF: "LP", L1: "L1", bis: "L1", L2: "L2", L3: "L3", gs: "L4", cs: "L4", lowB: "L4",
  lowBb: "L4", sideE: "RS", sideC: "RS", sideBb: "RS", R1: "R1", R2: "R2", R3: "R3", rEb: "R4", rC: "R4",
};

export function register(m: number) {
  if (m < 62) return "Notas más graves · llaves del meñique";
  if (m < 74) return "Registro grave · sin llave de octava";
  if (m < 86) return "Registro agudo · con llave de octava";
  return "Llaves de palma · notas más agudas";
}
export function tips(m: number): string[] {
  const t: string[] = [];
  const pc = ((m % 12) + 12) % 12;
  if (m < 62) t.push("Aflojá la mandíbula, abrí la garganta y usá bastante aire, lento y tibio. Apretá firme la llave del meñique para que cierre bien.");
  else if (m < 74) t.push("Sin llave de octava. Mantené el aire parejo y los dedos cerca de las llaves.");
  else if (m < 86) t.push("Los mismos dedos que la nota una octava más grave, más la llave de octava con el pulgar izquierdo. Inclinás el pulgar sobre la llave, sin despegarlo del apoyo.");
  else t.push("Apretá las llaves de palma con la parte interna de la mano izquierda, cerca del nudillo del índice. Usá aire rápido y concentrado.");
  if (m === 71) t.push("La primera nota más fácil: solo el índice izquierdo.");
  if (m === 67) t.push("Los tres dedos de la mano izquierda; la derecha descansa sobre sus llaves sin apretar.");
  if (pc === 10 && m < 86) t.push("Alternativas: llave Si + llave Fa (índice izquierdo + índice derecho), o llave Si + llave lateral Si♭.");
  if (pc === 0 && m >= 72 && m < 86) t.push("Alternativa para pasar rápido de Si a Do: llave Si + llave lateral Do con el índice derecho.");
  if (pc === 1 && m >= 73) t.push("Ningún dedo apretado. Sostené el saxo firme con los pulgares y el arnés. Esta nota tiende a sonar alta, así que aflojá un poco el labio.");
  if (pc === 6 && m < 86) t.push("El Fa♯ se hace solo con el mayor derecho, no con el índice.");
  if (pc === 8 && m < 86) t.push("La llave Sol♯ es la de arriba de la mesa del meñique izquierdo.");
  return t;
}

/* ---------------- text notation: "Sol4:1 La4:0.5 r:1" ---------------- */
function parseDur(s?: string) {
  if (!s) return 1;
  if (s.includes("/")) { const [a, b] = s.split("/").map(Number); return b ? a / b : 1; }
  const v = Number(s);
  return Number.isFinite(v) && v > 0 ? v : 1;
}
export function parseTokens(str: string): { notes: Note[]; bad: string[] } {
  const notes: Note[] = [], bad: string[] = [];
  let last = 67;
  for (const tk of str.replace(/[|,;\n\t]/g, " ").split(/\s+/).filter(Boolean)) {
    let r = tk.match(/^(r|rest|silencio|-)(?::([\d./]+))?$/i);
    if (r) { notes.push({ m: null, d: parseDur(r[2]) }); continue; }
    r = tk.match(/^(do|re|mi|fa|sol|la|si|[a-g])(##|#|♯|bb|b|♭)?(-?\d)?(?::([\d./]+))?$/i);
    if (!r) { bad.push(tk); continue; }
    const nm = r[1].toLowerCase();
    const li = ["do", "re", "mi", "fa", "sol", "la", "si"].indexOf(nm);
    const pc = li >= 0 ? LET_PC[li] : LET_PC["cdefgab".indexOf(nm)];
    const acc = r[2] ?? "";
    const a = acc === "##" ? 2 : acc === "bb" ? -2 : /[#♯]/.test(acc) ? 1 : /[b♭]/.test(acc) ? -1 : 0;
    let m: number;
    if (r[3] != null) m = 12 * (Number(r[3]) + 1) + pc + a;
    else { m = 12 * Math.floor(last / 12) + pc + a; while (m - last > 6) m -= 12; while (last - m > 6) m += 12; }
    last = m;
    notes.push({ m, d: parseDur(r[4]) });
  }
  return { notes, bad };
}
export const toTokens = (notes: Note[]) =>
  notes.map((n) => (n.m == null ? "r" : solO(n.m).replace("♯", "#").replace("♭", "b")) + ":" + +n.d.toFixed(4)).join(" ");

export const tsBeats = (ts?: string) => { const [n, d] = String(ts || "4/4").split("/").map(Number); return (n * 4) / (d || 4); };

/* ---------------- difficulty & transposition ---------------- */
export const LEVELS = ["", "Principiante", "Fácil", "Intermedio", "Avanzado", "Experto"] as const;

export function estimateLevel(notes: Note[], tempo = 90): number {
  const ms = notes.filter((n) => n.m != null).map((n) => n.m as number);
  if (!ms.length) return 1;
  const lo = Math.min(...ms), hi = Math.max(...ms);
  let sc = 0;
  if (hi - lo > 12) sc++;
  if (hi - lo > 19) sc++;
  if (lo < 62) sc++;
  if (hi >= 86) sc++;
  const acc = ms.filter((m) => spell(m).a !== 0).length / ms.length;
  if (acc > 0.12) sc++;
  if (acc > 0.3) sc++;
  const minD = Math.min(...notes.map((n) => n.d));
  if (minD <= 0.25) sc++;
  if (tempo > 140 && minD <= 0.5) sc++;
  if (notes.length > 120) sc += 0.5;
  return Math.max(1, Math.min(5, 1 + Math.round(sc * 0.75)));
}

export type SheetSource = "same" | "concert" | "bb" | "eb";
/** Moves a melody into the user's sax: transposes from the sheet's instrument, then picks the octave that fits the range best. */
export function transformNotes(raw: Note[], src: SheetSource, inst: Instrument) {
  const off = CONCERT_OFFSET[inst];
  const shift = { same: 0, concert: -off, bb: -2 - off, eb: -9 - off }[src];
  const ms = raw.filter((n) => n.m != null).map((n) => (n.m as number) + shift);
  let best = 0, bestScore = -Infinity;
  for (let k = -4; k <= 4; k++) {
    const s = ms.reduce((a, m) => { const v = m + 12 * k; return a + (v >= LOW && v <= HIGH ? 10 : 0) + (v >= 62 && v <= 84 ? 1 : 0); }, 0) - Math.abs(k) * 0.1;
    if (s > bestScore) { bestScore = s; best = k; }
  }
  let moved = 0;
  const notes = raw.map((n) => {
    if (n.m == null) return { m: null, d: n.d };
    let v = n.m + shift + 12 * best;
    if (v < LOW || v > HIGH) { moved++; while (v < LOW) v += 12; while (v > HIGH) v -= 12; }
    return { m: v, d: n.d };
  });
  return { notes, moved };
}
