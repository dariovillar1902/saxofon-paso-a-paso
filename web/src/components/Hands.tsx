import { FINGER_OF, KEY_NAME, type FingerId, type KeyId } from "@/lib/music";
import styles from "./hands.module.css";

const LEFT: [FingerId, string][] = [["LT", "Pulgar"], ["LP", "Palma"], ["L1", "Índice"], ["L2", "Mayor"], ["L3", "Anular"], ["L4", "Meñique"]];
const RIGHT: [FingerId, string][] = [["RS", "Costado del índice"], ["R1", "Índice"], ["R2", "Mayor"], ["R3", "Anular"], ["R4", "Meñique"]];

/** Qué dedo aprieta qué llave en la digitación actual. */
export function Hands({ keys }: { keys: KeyId[] }) {
  const by: Partial<Record<FingerId, string[]>> = {};
  for (const k of keys) (by[FINGER_OF[k]] ??= []).push(KEY_NAME[k].replace(/^Llave (de )?/, ""));
  const row = (list: [FingerId, string][]) => (
    <div className={styles.fingers}>
      {list.map(([id, name]) => {
        const v = by[id];
        return (
          <div key={id} className={`${styles.fg} ${v ? styles.on : ""}`}>
            <span className={styles.dot} />
            <b>{name}</b>
            <small>{v ? v.join(" + ") : "libre"}</small>
          </div>
        );
      })}
    </div>
  );
  return (
    <div className={styles.hands}>
      <div className={styles.hand}><div className={styles.h}>Mano izquierda <span>(arriba)</span></div>{row(LEFT)}</div>
      <div className={styles.hand}><div className={styles.h}>Mano derecha <span>(abajo)</span></div>{row(RIGHT)}</div>
    </div>
  );
}
