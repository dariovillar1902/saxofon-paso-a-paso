import { HIGH, LOW, parseTokens, solO, type Note } from "./music";

export type SongDef = {
  id: string; title: string; sub: string; kind: "Song" | "Exercise" | "Imported";
  level: number; tempo: number; ts: string; pickup?: number; src: string;
};
export type Song = SongDef & { notes: Note[]; mine?: boolean };

const tok = (m: number) => solO(m).replace("♯", "#").replace("♭", "b") + ":.5";
const chromatic = () => {
  const a: string[] = [];
  for (let m = LOW; m <= HIGH; m++) a.push(tok(m));
  for (let m = HIGH - 1; m >= LOW; m--) a.push(tok(m));
  return a.join(" ");
};

/** Melodías de dominio público y ejercicios, escritos para saxo, de la más fácil a la más difícil. */
export const LIBRARY: SongDef[] = [
  { id: "notas-largas", title: "Notas largas: Si, La, Sol", sub: "Calentamiento · sostené cada nota 4 tiempos", kind: "Exercise", level: 1, tempo: 72, ts: "4/4", src: "Si4:4 La4:4 Sol4:4 La4:4 | Si4:4 r:4" },
  { id: "hot-cross-buns", title: "Hot Cross Buns", sub: "Tradicional inglesa · solo Si, La y Sol", kind: "Song", level: 1, tempo: 92, ts: "4/4", src: "Si4 La4 Sol4:2 | Si4 La4 Sol4:2 | Sol4:.5 Sol4:.5 Sol4:.5 Sol4:.5 La4:.5 La4:.5 La4:.5 La4:.5 | Si4 La4 Sol4:2" },
  { id: "maria-corderito", title: "María tenía un corderito", sub: "Mary Had a Little Lamb · suma Re con la llave de octava", kind: "Song", level: 1, tempo: 100, ts: "4/4", src: "Si4 La4 Sol4 La4 | Si4 Si4 Si4:2 | La4 La4 La4:2 | Si4 Re5 Re5:2 | Si4 La4 Sol4 La4 | Si4 Si4 Si4 Si4 | La4 La4 Si4 La4 | Sol4:4" },
  { id: "escala-sol", title: "Escala de Sol mayor", sub: "Una octava, subiendo y bajando", kind: "Exercise", level: 2, tempo: 80, ts: "4/4", src: "Sol4 La4 Si4 Do5 | Re5 Mi5 Fa#5 Sol5 | Sol5 Fa#5 Mi5 Re5 | Do5 Si4 La4 Sol4" },
  { id: "estrellita", title: "Estrellita, ¿dónde estás?", sub: "Canción infantil tradicional", kind: "Song", level: 2, tempo: 100, ts: "4/4", src: "Sol4 Sol4 Re5 Re5 | Mi5 Mi5 Re5:2 | Do5 Do5 Si4 Si4 | La4 La4 Sol4:2 | Re5 Re5 Do5 Do5 | Si4 Si4 La4:2 | Re5 Re5 Do5 Do5 | Si4 Si4 La4:2 | Sol4 Sol4 Re5 Re5 | Mi5 Mi5 Re5:2 | Do5 Do5 Si4 Si4 | La4 La4 Sol4:2" },
  { id: "himno-alegria", title: "Himno a la alegría", sub: "Beethoven, Novena Sinfonía", kind: "Song", level: 2, tempo: 100, ts: "4/4", src: "Si4 Si4 Do5 Re5 | Re5 Do5 Si4 La4 | Sol4 Sol4 La4 Si4 | Si4:1.5 La4:.5 La4:2 | Si4 Si4 Do5 Re5 | Re5 Do5 Si4 La4 | Sol4 Sol4 La4 Si4 | La4:1.5 Sol4:.5 Sol4:2 | La4 La4 Si4 Sol4 | La4 Si4:.5 Do5:.5 Si4 Sol4 | La4 Si4:.5 Do5:.5 Si4 La4 | Sol4 La4 Re4:2 | Si4 Si4 Do5 Re5 | Re5 Do5 Si4 La4 | Sol4 Sol4 La4 Si4 | La4:1.5 Sol4:.5 Sol4:2" },
  { id: "martinillo", title: "Martinillo", sub: "Frère Jacques · canon tradicional francés", kind: "Song", level: 2, tempo: 100, ts: "4/4", src: "Sol4 La4 Si4 Sol4 | Sol4 La4 Si4 Sol4 | Si4 Do5 Re5:2 | Si4 Do5 Re5:2 | Re5:.5 Mi5:.5 Re5:.5 Do5:.5 Si4 Sol4 | Re5:.5 Mi5:.5 Re5:.5 Do5:.5 Si4 Sol4 | Sol4 Re4 Sol4:2 | Sol4 Re4 Sol4:2" },
  { id: "escala-do", title: "Escala de Do mayor", sub: "Do grave con el meñique derecho", kind: "Exercise", level: 2, tempo: 80, ts: "4/4", src: "Do4 Re4 Mi4 Fa4 | Sol4 La4 Si4 Do5 | Do5 Si4 La4 Sol4 | Fa4 Mi4 Re4 Do4" },
  { id: "jingle-bells", title: "Jingle Bells", sub: "Estribillo · James Lord Pierpont, 1857", kind: "Song", level: 2, tempo: 120, ts: "4/4", src: "Si4 Si4 Si4:2 | Si4 Si4 Si4:2 | Si4 Re5 Sol4:1.5 La4:.5 | Si4:4 | Do5 Do5 Do5:1.5 Do5:.5 | Do5 Si4 Si4 Si4:.5 Si4:.5 | Si4 La4 La4 Si4 | La4:2 Re5:2 | Si4 Si4 Si4:2 | Si4 Si4 Si4:2 | Si4 Re5 Sol4:1.5 La4:.5 | Si4:4 | Do5 Do5 Do5:1.5 Do5:.5 | Do5 Si4 Si4 Si4:.5 Si4:.5 | Re5 Re5 Do5 La4 | Sol4:4" },
  { id: "cuando-los-santos", title: "Cuando los santos marchan", sub: "When the Saints Go Marching In · clásico de Nueva Orleans", kind: "Song", level: 3, tempo: 112, ts: "4/4", src: "r:1 Sol4 Si4 Do5 | Re5:4 | r:1 Sol4 Si4 Do5 | Re5:4 | r:1 Sol4 Si4 Do5 | Re5:2 Si4:2 | Sol4:2 Si4:2 | La4:4 | r:1 Si4 Si4 La4 | Sol4:3 Sol4 | Si4:2 Re5:1.5 Re5:.5 | Do5:4 | r:2 Si4 Do5 | Re5:2 Si4:2 | Sol4:2 La4:2 | Sol4:4" },
  { id: "cumpleanos", title: "Cumpleaños feliz", sub: "En 3/4 · usa Re grave y Fa♯", kind: "Song", level: 3, tempo: 100, ts: "3/4", pickup: 1, src: "Re4:.75 Re4:.25 | Mi4 Re4 Sol4 | Fa#4:2 Re4:.75 Re4:.25 | Mi4 Re4 La4 | Sol4:2 Re4:.75 Re4:.25 | Re5 Si4 Sol4 | Fa#4 Mi4 Do5:.75 Do5:.25 | Si4 Sol4 La4 | Sol4:3" },
  { id: "sublime-gracia", title: "Sublime gracia", sub: "Amazing Grace · himno estadounidense, 3/4 lento", kind: "Song", level: 3, tempo: 76, ts: "3/4", pickup: 1, src: "Re4 | Sol4:2 Si4:.5 Sol4:.5 | Si4:2 La4 | Sol4:2 Mi4 | Re4:2 Re4 | Sol4:2 Si4:.5 Sol4:.5 | Si4:2 La4 | Re5:3 | Re5:2 Si4 | Re5:2 Si4:.5 Re5:.5 | Si4:2 Sol4 | Re4:2 Mi4 | Sol4:.5 Mi4:.5 Re4:2 | Re4:2 Re4 | Sol4:2 Si4:.5 Sol4:.5 | Si4:2 La4 | Sol4:3" },
  { id: "cromatica", title: "Escala cromática completa", sub: "Todas las notas del saxo, de Si♭3 a Fa6 y vuelta", kind: "Exercise", level: 4, tempo: 84, ts: "4/4", src: chromatic() },
];

export const hydrate = (s: SongDef, mine = false): Song => ({ ...s, notes: parseTokens(s.src).notes, mine });
export const findLibrarySong = (id: string) => LIBRARY.find((s) => s.id === id);

export const KIND_LABEL: Record<SongDef["kind"], string> = { Song: "Canción", Exercise: "Ejercicio", Imported: "Importada" };
