"use client";

import { useState } from "react";
import Link from "next/link";
import { LEVELS } from "@/lib/music";
import { POPULAR } from "@/lib/popular";

const stars = (l: number) => "★".repeat(l) + "☆".repeat(5 - l);

export function PopularList() {
  const [country, setCountry] = useState<"all" | "AR" | "US">("all");
  const list = POPULAR.filter((p) => country === "all" || p.c === country);
  return (
    <div className="stack">
      <div className="seg" role="group" aria-label="País">
        {([["all", "Todas"], ["AR", "Argentina"], ["US", "Estados Unidos"]] as const).map(([c, label]) => (
          <button key={c} type="button" aria-pressed={country === c} onClick={() => setCountry(c)}>{label}</button>
        ))}
      </div>
      {[1, 2, 3, 4, 5].map((l) => {
        const g = list.filter((p) => p.l === l);
        if (!g.length) return null;
        return (
          <section key={l} className="stack">
            <div className="lvl"><span className="label">Nivel {l} · {LEVELS[l]}</span><span className="stars">{stars(l)}</span></div>
            <div className="pgrid">
              {g.map((p) => {
                const q = encodeURIComponent(`${p.t} ${p.a.split("·")[0]}`);
                return (
                  <article key={p.t} className="card stack tight">
                    <div className="row spread"><h3>{p.t}</h3><span className="flag">{p.c === "AR" ? "ARG" : "EE. UU."}</span></div>
                    <span className="small muted">{p.a} · {p.y}</span>
                    <p className="small">{p.w}</p>
                    <div className="row small links">
                      <a href={`https://www.youtube.com/results?search_query=${q}`} target="_blank" rel="noopener noreferrer">Escuchar ↗</a>
                      <a href={`https://musescore.com/sheetmusic?text=${encodeURIComponent(p.t + " saxophone")}`} target="_blank" rel="noopener noreferrer">Buscar partitura para saxo ↗</a>
                      <Link href="/importar">Importarla</Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
