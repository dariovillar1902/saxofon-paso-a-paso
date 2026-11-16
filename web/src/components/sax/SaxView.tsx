"use client";

import dynamic from "next/dynamic";
import styles from "./sax.module.css";

/** El saxo en WebGL, cargado solo en el navegador. */
export const SaxView = dynamic(() => import("./Sax3D"), {
  ssr: false,
  loading: () => <div className={styles.placeholder}>Cargando el saxo en 3D…</div>,
});
