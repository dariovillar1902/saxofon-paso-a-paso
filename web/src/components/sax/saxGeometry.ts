import * as THREE from "three";
import type { KeyId } from "@/lib/music";

/** Centre line of the instrument: mouthpiece (top left) → neck → body → U-bend → bell. */
export const SAX_CURVE = new THREE.CatmullRomCurve3(
  [
    [-1.25, 4.1, 0], [-0.65, 3.98, 0], [-0.12, 3.62, 0], [0, 3.0, 0], [0, 1.2, 0], [0, -1.6, 0],
    [0.12, -2.45, 0], [0.8, -2.98, 0], [1.5, -2.62, 0], [1.72, -1.7, 0], [1.84, -0.7, 0],
  ].map(([x, y, z]) => new THREE.Vector3(x, y, z)),
  false,
  "centripetal",
);

const BODY_TOP = 3.0, BODY_BOTTOM = -1.6;
/** Radius of the straight body at height y (it widens towards the bottom). */
export const bodyRadius = (y: number) => 0.16 + ((BODY_TOP - y) / (BODY_TOP - BODY_BOTTOM)) * 0.14;

function nearestU(p: THREE.Vector3) {
  let best = 0, bd = Infinity;
  for (let i = 0; i <= 600; i++) {
    const u = i / 600, d = SAX_CURVE.getPointAt(u).distanceToSquared(p);
    if (d < bd) { bd = d; best = u; }
  }
  return best;
}
const U_TOP = nearestU(new THREE.Vector3(0, BODY_TOP, 0));
const U_BOTTOM = nearestU(new THREE.Vector3(0, BODY_BOTTOM, 0));

function radiusAt(u: number) {
  if (u < U_TOP) return 0.06 + (u / U_TOP) * 0.1;
  if (u < U_BOTTOM) return bodyRadius(SAX_CURVE.getPointAt(u).y);
  if (u < 0.86) return 0.3 + ((u - U_BOTTOM) / (0.86 - U_BOTTOM)) * 0.07;
  return 0.37 + Math.pow((u - 0.86) / 0.14, 2.4) * 0.5;
}

/** A tube whose radius changes along the curve (TubeGeometry only supports a constant radius). */
export function buildBodyGeometry(segments = 260, radial = 40) {
  const frames = SAX_CURVE.computeFrenetFrames(segments, false);
  const pos: number[] = [], nor: number[] = [], idx: number[] = [];
  const p = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    SAX_CURVE.getPointAt(u, p);
    const r = radiusAt(u), N = frames.normals[i], B = frames.binormals[i];
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      n.copy(N).multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a)).normalize();
      pos.push(p.x + n.x * r, p.y + n.y * r, p.z + n.z * r);
      nor.push(n.x, n.y, n.z);
    }
  }
  for (let i = 0; i < segments; i++)
    for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j, b = a + radial + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

export const BELL_RIM = { center: SAX_CURVE.getPointAt(1), radius: radiusAt(1), tangent: SAX_CURVE.getTangentAt(1) };
export const MOUTH = { point: SAX_CURVE.getPointAt(0), tangent: SAX_CURVE.getTangentAt(0) };

export type KeyShape = "pearl" | "small" | "pill" | "palm";
export type KeySpec = { id: KeyId; y: number; angle: number; shape: KeyShape; label?: string; hand: "L" | "R" };

/**
 * angle: position around the body in degrees. 0 = facing the player (front, +z), 90 = player's right (+x),
 * -90 = left (-x), 180 = back.
 */
export const KEY_SPECS: KeySpec[] = [
  { id: "palmF", y: 2.95, angle: -62, shape: "palm", hand: "L" },
  { id: "palmD", y: 2.72, angle: -78, shape: "palm", hand: "L" },
  { id: "palmEb", y: 2.48, angle: -66, shape: "palm", hand: "L" },
  { id: "oct", y: 2.35, angle: 168, shape: "small", hand: "L" },
  { id: "L1", y: 2.25, angle: 0, shape: "pearl", label: "Si", hand: "L" },
  { id: "bis", y: 2.02, angle: 0, shape: "small", hand: "L" },
  { id: "L2", y: 1.8, angle: 0, shape: "pearl", label: "La", hand: "L" },
  { id: "L3", y: 1.36, angle: 0, shape: "pearl", label: "Sol", hand: "L" },
  { id: "gs", y: 1.08, angle: -48, shape: "pill", hand: "L" },
  { id: "cs", y: 0.86, angle: -60, shape: "pill", hand: "L" },
  { id: "lowB", y: 0.86, angle: -36, shape: "pill", hand: "L" },
  { id: "lowBb", y: 0.64, angle: -48, shape: "pill", hand: "L" },
  { id: "sideE", y: 0.98, angle: 62, shape: "pill", hand: "R" },
  { id: "sideC", y: 0.74, angle: 64, shape: "pill", hand: "R" },
  { id: "sideBb", y: 0.5, angle: 66, shape: "pill", hand: "R" },
  { id: "R1", y: 0.36, angle: 0, shape: "pearl", label: "Fa", hand: "R" },
  { id: "R2", y: -0.1, angle: 0, shape: "pearl", label: "Mi", hand: "R" },
  { id: "R3", y: -0.56, angle: 0, shape: "pearl", label: "Re", hand: "R" },
  { id: "rEb", y: -0.92, angle: 44, shape: "pill", hand: "R" },
  { id: "rC", y: -1.14, angle: 44, shape: "pill", hand: "R" },
];

/** World position and outward normal of a key on the body surface. */
export function keyPlacement(k: KeySpec) {
  const a = THREE.MathUtils.degToRad(k.angle);
  const normal = new THREE.Vector3(Math.sin(a), 0, Math.cos(a));
  const r = bodyRadius(k.y) + 0.02;
  return { position: new THREE.Vector3(normal.x * r, k.y, normal.z * r), normal };
}
