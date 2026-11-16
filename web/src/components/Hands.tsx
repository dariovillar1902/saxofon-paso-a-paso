import { FINGER_OF, KEY_NAME, type FingerId, type KeyId } from "@/lib/music";
import styles from "./hands.module.css";

const LEFT: [FingerId, string][] = [["LT", "Thumb"], ["LP", "Palm"], ["L1", "Index"], ["L2", "Middle"], ["L3", "Ring"], ["L4", "Pinky"]];
const RIGHT: [FingerId, string][] = [["RS", "Index side"], ["R1", "Index"], ["R2", "Middle"], ["R3", "Ring"], ["R4", "Pinky"]];

/** Which finger presses what, for the current fingering. */
export function Hands({ keys }: { keys: KeyId[] }) {
  const by: Partial<Record<FingerId, string[]>> = {};
  for (const k of keys) (by[FINGER_OF[k]] ??= []).push(KEY_NAME[k].replace(" key", ""));
  const row = (list: [FingerId, string][]) => (
    <div className={styles.fingers}>
      {list.map(([id, name]) => {
        const v = by[id];
        return (
          <div key={id} className={`${styles.fg} ${v ? styles.on : ""}`}>
            <span className={styles.dot} />
            <b>{name}</b>
            <small>{v ? v.join(" + ") : "up"}</small>
          </div>
        );
      })}
    </div>
  );
  return (
    <div className={styles.hands}>
      <div className={styles.hand}><div className={styles.h}>Left hand <span>(top)</span></div>{row(LEFT)}</div>
      <div className={styles.hand}><div className={styles.h}>Right hand <span>(bottom)</span></div>{row(RIGHT)}</div>
    </div>
  );
}
