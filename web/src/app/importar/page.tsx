import type { Metadata } from "next";
import { ImportPanel } from "@/components/ImportPanel";

export const metadata: Metadata = { title: "Importar partitura" };

export default function ImportPage() {
  return (
    <>
      <div className="stack tight">
        <h1>Importar partitura</h1>
        <p className="lede">Traé cualquier melodía y practicala con las digitaciones animadas. Se guarda en este navegador en Canciones → Mis importadas, ordenada por dificultad.</p>
      </div>
      <ImportPanel />
    </>
  );
}
