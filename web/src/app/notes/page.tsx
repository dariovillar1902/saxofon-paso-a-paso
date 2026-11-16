import type { Metadata } from "next";
import { Suspense } from "react";
import { NoteExplorer } from "@/components/NoteExplorer";

export const metadata: Metadata = { title: "Notes & fingerings" };

export default function NotesPage() {
  return (
    <>
      <div className="stack tight">
        <h1>Notes &amp; fingerings</h1>
        <p className="lede">Pick a note to see which keys to press: they turn blue and a fingertip lands on each one. Drag the saxophone to turn it, or use the arrow keys to move by half steps.</p>
      </div>
      <Suspense><NoteExplorer /></Suspense>
    </>
  );
}
