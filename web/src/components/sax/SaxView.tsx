"use client";

import dynamic from "next/dynamic";
import styles from "./sax.module.css";

/** The WebGL saxophone, loaded only in the browser. */
export const SaxView = dynamic(() => import("./Sax3D"), {
  ssr: false,
  loading: () => <div className={styles.placeholder}>Loading the 3D saxophone…</div>,
});
