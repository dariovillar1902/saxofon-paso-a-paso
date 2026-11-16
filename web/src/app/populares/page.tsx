import type { Metadata } from "next";
import Link from "next/link";
import { PopularList } from "@/components/PopularList";

export const metadata: Metadata = { title: "Canciones populares" };

export default function PopularPage() {
  return (
    <>
      <div className="stack tight">
        <h1>Canciones populares con saxo</h1>
        <p className="lede">Temas famosos de Argentina y Estados Unidos donde el saxo se luce, ordenados por dificultad. Tienen derechos de autor, así que la app no puede incluir sus partituras. Conseguí un arreglo legal para saxo alto en Mi♭ o tenor en Si♭ (MuseScore, un método o tu profe) y traelo con <Link href="/importar">Importar partitura</Link>.</p>
      </div>
      <PopularList />
    </>
  );
}
