"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Environment, Html, Lightformer, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { KEY_NAME, type KeyId } from "@/lib/music";
import { BELL_RIM, KEY_SPECS, MOUTH, buildBodyGeometry, keyPlacement, type KeySpec } from "./saxGeometry";
import styles from "./sax.module.css";

export type SaxView = "front" | "left" | "back";
type Props = { keys: KeyId[]; playing?: boolean; view?: SaxView; onViewChange?: (v: SaxView) => void };

const PRESS = new THREE.Color("#12a3c4");
const PEARL = new THREE.Color("#f4eee0");
const BRASS = "#d2ab55";
const TARGET = new THREE.Vector3(0.3, 0.75, 0);
const VIEWS: Record<SaxView, THREE.Vector3> = {
  front: new THREE.Vector3(1.4, 1.3, 10.4),
  left: new THREE.Vector3(-8.8, 1.4, 2.6),
  back: new THREE.Vector3(-1.6, 1.6, -9.0),
};
const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function SaxKey({ spec, on, onHover, occluders }: { spec: KeySpec; on: boolean; onHover: (id: KeyId | null) => void; occluders: RefObject<THREE.Object3D>[] }) {
  const { position, normal } = useMemo(() => keyPlacement(spec), [spec]);
  const quat = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal), [normal]);
  const cap = useRef<THREE.Group>(null);
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  const tip = useRef<THREE.Mesh>(null);
  const tipMat = useRef<THREE.MeshStandardMaterial>(null);
  const press = useRef(on ? 1 : 0);
  const pressedAt = useRef<number | null>(null);

  useEffect(() => { if (on) pressedAt.current = performance.now(); }, [on]);

  useFrame((_, dt) => {
    const k = reducedMotion() ? 1 : Math.min(1, dt * 14);
    press.current += ((on ? 1 : 0) - press.current) * k;
    if (cap.current) cap.current.position.z = -0.015 * press.current;
    if (mat.current) {
      mat.current.color.copy(PEARL).lerp(PRESS, press.current);
      mat.current.emissive.copy(PRESS).multiplyScalar(0.55 * press.current);
    }
    // A fingertip lands on the key, then fades so the pressed colour stays readable.
    const t = pressedAt.current == null ? 99 : (performance.now() - pressedAt.current) / 1000;
    if (tip.current && tipMat.current) {
      const visible = on && t < 0.9 && !reducedMotion();
      tip.current.visible = visible;
      if (visible) {
        const land = Math.min(1, t / 0.28);
        tip.current.position.z = 0.75 - 0.62 * (1 - Math.pow(1 - land, 3));
        tipMat.current.opacity = t < 0.45 ? 0.75 : 0.75 * (1 - (t - 0.45) / 0.45);
      }
    }
  });

  const size = spec.shape === "pearl" ? 0.12 : spec.shape === "small" ? 0.065 : 0.07;
  let geom: React.ReactNode;
  if (spec.shape === "pill") {
    const horizontal = spec.hand === "L" || spec.id === "rEb" || spec.id === "rC";
    geom = <capsuleGeometry args={[0.05, 0.13, 6, 12]} {...(horizontal ? { rotation: [0, 0, Math.PI / 2] } : {})} />;
  } else if (spec.shape === "palm") {
    geom = <cylinderGeometry args={[0.07, 0.07, 0.04, 28]} />;
  } else {
    geom = <cylinderGeometry args={[size, size, 0.045, 32]} />;
  }
  const rotateCyl = spec.shape !== "pill";

  return (
    <group position={position} quaternion={quat}>
      {/* key cup */}
      {spec.shape === "pearl" && (
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.05]}>
          <cylinderGeometry args={[0.15, 0.15, 0.03, 32]} />
          <meshStandardMaterial color={BRASS} metalness={0.9} roughness={0.25} />
        </mesh>
      )}
      <group ref={cap}>
        <mesh
          rotation={rotateCyl ? [Math.PI / 2, 0, 0] : [0, 0, 0]}
          scale={spec.shape === "palm" ? [1.35, 1, 0.8] : 1}
          onPointerOver={(e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); onHover(spec.id); }}
          onPointerOut={() => onHover(null)}
        >
          {geom}
          <meshStandardMaterial ref={mat} color={PEARL} metalness={0} roughness={0.3} />
        </mesh>
      </group>
      <mesh ref={tip} visible={false} scale={[1, 1, 0.7]}>
        <sphereGeometry args={[Math.max(0.09, size), 24, 16]} />
        <meshStandardMaterial ref={tipMat} color="#e3ad86" roughness={0.7} transparent opacity={0} depthWrite={false} />
      </mesh>
      {spec.label && (
        <Html position={[0.24, 0, 0.02]} center occlude={occluders} zIndexRange={[10, 0]} className={styles.label}>
          {spec.label}
        </Html>
      )}
      {spec.id === "oct" && (
        <Html position={[0, 0.2, 0.02]} center occlude={occluders} zIndexRange={[10, 0]} className={styles.label}>
          8va · pulgar
        </Html>
      )}
    </group>
  );
}

// Deterministic spread of particles (golden-ratio sequence) so render stays pure.
const SEEDS = Array.from({ length: 36 }, (_, i) => [(i * 0.618034) % 1, ((i * 0.381966) % 1) * Math.PI * 2, (i * 0.7548777) % 1]);

function Breath({ playing }: { playing: boolean }) {
  const count = 36;
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => new Float32Array(count * 3), []);
  const mat = useRef<THREE.PointsMaterial>(null);
  const dir = BELL_RIM.tangent.clone().normalize();
  const side = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 0, 1)).normalize();
  useFrame((state) => {
    if (!ref.current || !mat.current) return;
    mat.current.opacity += ((playing ? 0.8 : 0) - mat.current.opacity) * 0.1;
    if (mat.current.opacity < 0.01) return;
    const t = state.clock.elapsedTime;
    SEEDS.forEach(([s, a, sp], i) => {
      const life = (t * (0.5 + sp * 0.5) + s) % 1;
      const spread = BELL_RIM.radius * (0.4 + life * 1.4);
      const p = BELL_RIM.center.clone().addScaledVector(dir, life * 1.6)
        .addScaledVector(side, Math.cos(a) * spread).add(new THREE.Vector3(0, 0, Math.sin(a) * spread));
      positions.set([p.x, p.y, p.z], i * 3);
    });
    ref.current.geometry.attributes.position.needsUpdate = true;
  });
  return (
    <points ref={ref}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
      <pointsMaterial ref={mat} color="#12a3c4" size={0.06} transparent opacity={0} depthWrite={false} />
    </points>
  );
}

function CameraRig({ view, controls }: { view: SaxView; controls: RefObject<OrbitControlsImpl | null> }) {
  const { camera } = useThree();
  const goal = useRef<THREE.Vector3 | null>(null);
  useEffect(() => { goal.current = VIEWS[view].clone(); }, [view]);
  useFrame(() => {
    if (!goal.current) return;
    camera.position.lerp(goal.current, reducedMotion() ? 1 : 0.08);
    controls.current?.target.lerp(TARGET, 0.08);
    controls.current?.update();
    if (camera.position.distanceTo(goal.current) < 0.02) goal.current = null;
  });
  return null;
}

function Saxophone({ keys, playing, onHover }: { keys: KeyId[]; playing: boolean; onHover: (id: KeyId | null) => void }) {
  const body = useMemo(() => buildBodyGeometry(), []);
  const bodyRef = useRef<THREE.Mesh>(null);
  const occluders = useMemo(() => [bodyRef as unknown as RefObject<THREE.Object3D>], []);
  const pressed = new Set(keys);
  const mouthQuat = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), MOUTH.tangent.clone().negate()), []);
  const rimQuat = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), BELL_RIM.tangent), []);
  return (
    <group rotation={[0, 0, 0.1]}>
      <mesh ref={bodyRef} geometry={body} castShadow>
        <meshStandardMaterial color={BRASS} metalness={0.6} roughness={0.32} side={THREE.DoubleSide} />
      </mesh>
      {/* mouthpiece */}
      <mesh position={MOUTH.point.clone().addScaledVector(MOUTH.tangent, -0.22)} quaternion={mouthQuat}>
        <cylinderGeometry args={[0.035, 0.075, 0.46, 24]} />
        <meshStandardMaterial color="#141414" roughness={0.35} />
      </mesh>
      {/* bell rim */}
      <mesh position={BELL_RIM.center} quaternion={rimQuat}>
        <torusGeometry args={[BELL_RIM.radius, 0.03, 12, 64]} />
        <meshStandardMaterial color={BRASS} metalness={0.9} roughness={0.2} />
      </mesh>
      {/* thumb rest + hook */}
      <mesh position={[0, 1.95, -0.22]}><boxGeometry args={[0.12, 0.08, 0.06]} /><meshStandardMaterial color="#3a3a3a" /></mesh>
      <mesh position={[0, 0.0, -0.3]}><boxGeometry args={[0.12, 0.08, 0.08]} /><meshStandardMaterial color="#3a3a3a" /></mesh>
      {KEY_SPECS.map((k) => <SaxKey key={k.id} spec={k} on={pressed.has(k.id)} onHover={onHover} occluders={occluders} />)}
      <Breath playing={playing} />
    </group>
  );
}

export default function Sax3D({ keys, playing = false, view: viewProp, onViewChange }: Props) {
  const [hover, setHover] = useState<KeyId | null>(null);
  const [localView, setLocalView] = useState<SaxView>("front");
  const view = viewProp ?? localView;
  const setView = (v: SaxView) => { setLocalView(v); onViewChange?.(v); };
  const controls = useRef<OrbitControlsImpl>(null);

  return (
    <div className={styles.wrap}>
      <Canvas camera={{ position: VIEWS.front.toArray(), fov: 36 }} dpr={[1, 2]} gl={{ antialias: true, alpha: true }} aria-label="Saxo en 3D que muestra qué llaves apretar">
        <ambientLight intensity={0.9} />
        <hemisphereLight args={["#ffffff", "#8a7a55", 0.8]} />
        <directionalLight position={[4, 6, 8]} intensity={2.2} />
        <directionalLight position={[-5, 2, -4]} intensity={0.5} />
        <Environment resolution={128}>
          <Lightformer intensity={3} position={[0, 5, 6]} scale={[12, 4, 1]} />
          <Lightformer intensity={1.5} position={[0, 0, 8]} scale={[10, 10, 1]} />
          <Lightformer intensity={1} position={[0, -5, 0]} rotation-x={-Math.PI / 2} scale={[12, 12, 1]} />
          <Lightformer intensity={1.2} position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} />
          <Lightformer intensity={0.9} position={[6, -1, 2]} rotation-y={-Math.PI / 2} scale={[8, 2, 1]} />
        </Environment>
        <Saxophone keys={keys} playing={playing} onHover={setHover} />
        <OrbitControls ref={controls} makeDefault enablePan={false} minDistance={4} maxDistance={15} target={TARGET} />
        <CameraRig view={view} controls={controls} />
      </Canvas>
      <div className={styles.toolbar} role="group" aria-label="Vista de la cámara">
        {(["front", "left", "back"] as const).map((v) => (
          <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>
            {v === "front" ? "Frente" : v === "left" ? "Costado izquierdo" : "Atrás (pulgar)"}
          </button>
        ))}
      </div>
      <p className={styles.hint} aria-live="polite">{hover ? KEY_NAME[hover] : "Arrastrá para girar · pasá el mouse por una llave"}</p>
    </div>
  );
}
