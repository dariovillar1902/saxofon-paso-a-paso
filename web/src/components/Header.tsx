"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useInstrument } from "@/lib/storage";

const LINKS = [
  ["/", "Basics"],
  ["/notes", "Notes & fingerings"],
  ["/songs", "Songs"],
  ["/popular", "Popular songs"],
  ["/import", "Import sheet music"],
] as const;

export function Header() {
  const path = usePathname();
  const [inst, setInst] = useInstrument();
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  return (
    <header className="header">
      <div className="wrap hd">
        <Link href="/" className="brand">
          <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M12 3h7v3h-3l-1 15a5 5 0 0 0 10 0v-4h-3v-2h7v6a9 9 0 0 1-18 0z" fill="var(--body)" stroke="var(--body-edge)" strokeWidth="1.2" /><circle cx="14" cy="11" r="1.6" fill="var(--press)" /><circle cx="14" cy="15" r="1.6" fill="var(--press)" /><circle cx="14" cy="19" r="1.6" fill="var(--key)" stroke="var(--keyline)" strokeWidth=".8" /></svg>
          <span>Saxofón <em>Paso a Paso</em></span>
        </Link>
        <nav aria-label="Sections">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} aria-current={active(href) ? "page" : undefined}>{label}</Link>
          ))}
        </nav>
        <div className="inst">
          <span>My sax</span>
          <div className="seg">
            <button type="button" aria-pressed={inst === "alto"} onClick={() => setInst("alto")}>Alto E♭</button>
            <button type="button" aria-pressed={inst === "tenor"} onClick={() => setInst("tenor")}>Tenor B♭</button>
          </div>
        </div>
      </div>
    </header>
  );
}
