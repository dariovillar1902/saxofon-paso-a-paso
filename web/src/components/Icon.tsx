const PATHS = {
  play: "M3 1.5v13l11-6.5z",
  pause: "M2.5 1.5h4v13h-4zM9.5 1.5h4v13h-4z",
  prev: "M13 1.5v13L3.5 8z",
  next: "M3 1.5v13L12.5 8z",
  rewind: "M2 1.5h2.5v13H2zM14 1.5v13L5.5 8z",
} as const;

/** Iconos de transporte dibujados en SVG; siempre decorativos (el botón lleva el nombre). */
export function Icon({ name }: { name: keyof typeof PATHS }) {
  return <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d={PATHS[name]} /></svg>;
}
