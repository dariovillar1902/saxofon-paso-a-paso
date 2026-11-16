import type { Metadata } from "next";
import { ImportPanel } from "@/components/ImportPanel";

export const metadata: Metadata = { title: "Import sheet music" };

export default function ImportPage() {
  return (
    <>
      <div className="stack tight">
        <h1>Import sheet music</h1>
        <p className="lede">Bring in any melody and practise it with the animated fingerings. It is saved in this browser under Songs → My imports and placed by difficulty.</p>
      </div>
      <ImportPanel />
    </>
  );
}
