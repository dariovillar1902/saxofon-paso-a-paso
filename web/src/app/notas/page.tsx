import type { Metadata } from "next";
import { Suspense } from "react";
import { NoteExplorer } from "@/components/NoteExplorer";

export const metadata: Metadata = { title: "Notas y digitaciones" };

export default function NotasPage() {
  return (
    <>
      <header className="bill">
        <h1>Notas y digitaciones</h1>
        <p className="lede">Elegí una nota para ver qué llaves apretar: se pintan de fucsia y un dedo se apoya en cada una. Arrastrá el saxo para girarlo, o usá las flechas del teclado para moverte de a semitono.</p>
      </header>
      <Suspense><NoteExplorer /></Suspense>
    </>
  );
}
