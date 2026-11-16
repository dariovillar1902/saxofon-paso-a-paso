import type { Metadata } from "next";
import Link from "next/link";
import { PopularList } from "@/components/PopularList";

export const metadata: Metadata = { title: "Popular songs" };

export default function PopularPage() {
  return (
    <>
      <div className="stack tight">
        <h1>Popular songs with saxophone</h1>
        <p className="lede">Famous tunes from Argentina and the US where the sax shines, ordered by difficulty. They&apos;re under copyright, so the app can&apos;t include their sheet music. Find a legal arrangement for E♭ alto or B♭ tenor sax (MuseScore, a method book, or your teacher), then bring it in with <Link href="/import">Import sheet music</Link>.</p>
      </div>
      <PopularList />
    </>
  );
}
