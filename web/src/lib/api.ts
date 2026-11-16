import type { Note } from "./music";

/** URL base de la API .NET, p. ej. https://api.example.com. Sin definir = las importaciones que necesitan el servidor quedan apagadas. */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/+$/, "");

export type ImportCapabilities = { musicXml: boolean; image: boolean; maxImageFiles: number; maxUploadBytes: number };
type ApiScore = { title: string; timeSignature: string; tempo: number | null; notes: { midi: number | null; beats: number }[]; warnings: string[] };
export type ImportedScore = { title: string; ts: string; tempo: number | null; notes: Note[]; warnings: string[] };

async function fail(res: Response): Promise<never> {
  let msg = `El servidor respondió ${res.status}.`;
  try { const p = await res.json(); if (p?.detail) msg = p.detail; } catch { /* not JSON */ }
  if (res.status === 429) msg = "Demasiadas importaciones por ahora. Probá de nuevo más tarde.";
  throw new Error(msg);
}
const toScore = (s: ApiScore): ImportedScore => ({
  title: s.title, ts: s.timeSignature, tempo: s.tempo, warnings: s.warnings ?? [],
  notes: s.notes.map((n) => ({ m: n.midi, d: n.beats })),
});

export async function getCapabilities(signal?: AbortSignal): Promise<ImportCapabilities | null> {
  if (!API_URL) return null;
  try {
    const res = await fetch(`${API_URL}/api/import/capabilities`, { signal });
    return res.ok ? await res.json() : null;
  } catch { return null; }
}

export async function importMusicXml(file: File): Promise<ImportedScore> {
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch(`${API_URL}/api/import/musicxml`, { method: "POST", body: fd });
  if (!res.ok) await fail(res);
  return toScore(await res.json());
}

export async function importImages(files: File[], signal?: AbortSignal): Promise<ImportedScore> {
  const fd = new FormData();
  for (const f of files) fd.append("files", f);
  const res = await fetch(`${API_URL}/api/import/image`, { method: "POST", body: fd, signal });
  if (!res.ok) await fail(res);
  return toScore(await res.json());
}
