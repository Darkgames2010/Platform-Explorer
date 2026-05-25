import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface Props {
  onFinish: () => void;
}

type Stage =
  | "throne_arrival"
  | "flashback"
  | "snap_back"
  | "halo_charge"
  | "beam"
  | "dust"
  | "title";

const STAGE_DURATIONS: Record<Stage, number> = {
  throne_arrival: 5.0,
  flashback: 7.5,
  snap_back: 2.5,
  halo_charge: 2.2,
  beam: 3.2,
  dust: 3.8,
  title: 6.5,
};

const STAGE_ORDER: Stage[] = [
  "throne_arrival",
  "flashback",
  "snap_back",
  "halo_charge",
  "beam",
  "dust",
  "title",
];

function easeOut(t: number) { return 1 - Math.pow(1 - t, 3); }
function easeInOut(t: number) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

// ─── Player avatar (simple stylized humanoid) ─────────────────────────────
interface PlayerProps {
  position: [number, number, number];
  facing: number;           // y-rotation in radians
  eyeGlow: number;          // 0..1 — gold eye intensity
  haloOpacity: number;      // 0..1 — halo visibility
  haloPulse: number;        // 0..1 — pulsing scale offset
  dustProgress: number;     // 0..1 — body crumble (0 solid, 1 gone)
  silhouette?: boolean;     // for flashback (pure black)
}

function PlayerAvatar({
  position, facing, eyeGlow, haloOpacity, haloPulse, dustProgress, silhouette,
}: PlayerProps) {
  const bodyColor = silhouette ? "#000" : "#3b2563";
  const skinColor = silhouette ? "#000" : "#e8d4ff";
  const bodyOpacity = 1 - dustProgress;
  return (
    <group position={position} rotation={[0, facing, 0]}>
      {/* Halo */}
      {haloOpacity > 0.01 && (
        <mesh position={[0, 1.55, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.45 + haloPulse * 0.05, 0.045, 16, 48]} />
          <meshBasicMaterial color="#fff3a8" transparent opacity={haloOpacity} toneMapped={false} />
        </mesh>
      )}
      {haloOpacity > 0.01 && (
        <pointLight position={[0, 1.55, 0]} intensity={haloOpacity * 3} color="#ffe066" distance={6} />
      )}
      {/* Head */}
      <mesh position={[0, 1.2, 0]}>
        <sphereGeometry args={[0.28, 24, 24]} />
        <meshStandardMaterial color={skinColor} transparent opacity={bodyOpacity} roughness={0.6} />
      </mesh>
      {/* Eyes */}
      {!silhouette && eyeGlow > 0.01 && (
        <>
          <mesh position={[-0.09, 1.22, 0.24]}>
            <sphereGeometry args={[0.04, 12, 12]} />
            <meshBasicMaterial color="#ffea4a" toneMapped={false} transparent opacity={eyeGlow} />
          </mesh>
          <mesh position={[0.09, 1.22, 0.24]}>
            <sphereGeometry args={[0.04, 12, 12]} />
            <meshBasicMaterial color="#ffea4a" toneMapped={false} transparent opacity={eyeGlow} />
          </mesh>
          <pointLight position={[0, 1.22, 0.3]} intensity={eyeGlow * 2.5} color="#ffea4a" distance={2.5} />
        </>
      )}
      {/* Torso */}
      <mesh position={[0, 0.55, 0]}>
        <boxGeometry args={[0.5, 0.8, 0.3]} />
        <meshStandardMaterial color={bodyColor} transparent opacity={bodyOpacity} roughness={0.8} />
      </mesh>
      {/* Arms */}
      <mesh position={[-0.34, 0.55, 0]}>
        <boxGeometry args={[0.16, 0.7, 0.18]} />
        <meshStandardMaterial color={bodyColor} transparent opacity={bodyOpacity} roughness={0.8} />
      </mesh>
      <mesh position={[0.34, 0.55, 0]}>
        <boxGeometry args={[0.16, 0.7, 0.18]} />
        <meshStandardMaterial color={bodyColor} transparent opacity={bodyOpacity} roughness={0.8} />
      </mesh>
      {/* Legs */}
      <mesh position={[-0.13, -0.1, 0]}>
        <boxGeometry args={[0.2, 0.6, 0.22]} />
        <meshStandardMaterial color={bodyColor} transparent opacity={bodyOpacity} roughness={0.8} />
      </mesh>
      <mesh position={[0.13, -0.1, 0]}>
        <boxGeometry args={[0.2, 0.6, 0.22]} />
        <meshStandardMaterial color={bodyColor} transparent opacity={bodyOpacity} roughness={0.8} />
      </mesh>
    </group>
  );
}

// ─── Dust particles ───────────────────────────────────────────────────────
const _dummy = new THREE.Object3D();
const _vCam = new THREE.Vector3();
const _vLook = new THREE.Vector3();

function DustParticles({ progress, origin }: { progress: number; origin: [number, number, number] }) {
  const count = 220;
  const mesh = useRef<THREE.InstancedMesh>(null);
  const data = useMemo(() => {
    const arr: { ox: number; oy: number; oz: number; vx: number; vy: number; vz: number; phase: number }[] = [];
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const r = Math.random() * 0.35;
      arr.push({
        ox: Math.cos(theta) * r,
        oy: -0.3 + Math.random() * 1.8,
        oz: Math.sin(theta) * r,
        vx: (Math.random() - 0.5) * 0.6,
        vy: 0.3 + Math.random() * 0.9,
        vz: (Math.random() - 0.5) * 0.6,
        phase: Math.random(),
      });
    }
    return arr;
  }, []);

  useFrame(() => {
    if (!mesh.current) return;
    for (let i = 0; i < count; i++) {
      const d = data[i];
      const t = Math.max(0, progress - d.phase * 0.25);
      const lift = easeOut(Math.min(1, t * 1.2));
      const x = origin[0] + d.ox + d.vx * lift * 1.5;
      const y = origin[1] + d.oy + d.vy * lift * 2.0;
      const z = origin[2] + d.oz + d.vz * lift * 1.5;
      _dummy.position.set(x, y, z);
      const s = (1 - lift) * 0.08 + 0.02;
      _dummy.scale.set(s, s, s);
      _dummy.updateMatrix();
      mesh.current.setMatrixAt(i, _dummy.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial color="#fff3a8" transparent opacity={0.85} toneMapped={false} />
    </instancedMesh>
  );
}

// ─── Black mist (the void) ────────────────────────────────────────────────
function VoidMist({ density, x }: { density: number; x: number }) {
  const group = useRef<THREE.Group>(null);
  const blobs = useMemo(
    () => Array.from({ length: 14 }, (_, i) => ({
      x: (Math.random() - 0.5) * 4,
      y: 0.6 + Math.random() * 2.2,
      z: (Math.random() - 0.5) * 2,
      s: 0.7 + Math.random() * 1.1,
      phase: i,
    })),
    [],
  );
  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    group.current.children.forEach((c, i) => {
      const b = blobs[i];
      if (!b) return;
      c.position.x = b.x + Math.sin(t * 0.6 + b.phase) * 0.3;
      c.position.y = b.y + Math.cos(t * 0.5 + b.phase * 1.3) * 0.2;
    });
  });
  return (
    <group ref={group} position={[x, 0, 0]}>
      {blobs.map((b, i) => (
        <mesh key={i} position={[b.x, b.y, b.z]}>
          <sphereGeometry args={[b.s, 16, 16]} />
          <meshBasicMaterial color="#0a0212" transparent opacity={density * 0.92} />
        </mesh>
      ))}
    </group>
  );
}

// ─── Throne room scene ────────────────────────────────────────────────────
interface ThroneSceneProps {
  stage: Stage;
  stageT: number;          // 0..1 progress through current stage
  globalT: number;         // total elapsed seconds
}

function ThroneScene({ stage, stageT, globalT }: ThroneSceneProps) {
  // Camera animation per stage
  useFrame(({ camera }) => {
    if (stage === "throne_arrival") {
      const k = easeInOut(stageT);
      _vCam.set(
        THREE.MathUtils.lerp(0, -3.2, k),
        THREE.MathUtils.lerp(2.8, 1.6, k),
        THREE.MathUtils.lerp(7, 3.5, k),
      );
      _vLook.set(0, 1.0, 0);
    } else if (stage === "snap_back") {
      const k = easeOut(stageT);
      _vCam.set(-1.6, 1.4, 2.2 - k * 0.4);
      _vLook.set(0, 1.2, 0);
    } else if (stage === "halo_charge") {
      const ang = -0.3 + stageT * 0.4;
      _vCam.set(Math.sin(ang) * 4.2, 1.8, Math.cos(ang) * 4.2);
      _vLook.set(0, 1.3, 0);
    } else if (stage === "beam") {
      const shake = Math.sin(globalT * 80) * 0.04 * (1 - stageT);
      _vCam.set(shake, 2.2, 6.5);
      _vLook.set(3.5, 1.4, 0);
    } else if (stage === "dust") {
      const k = easeInOut(stageT);
      _vCam.set(-2.5, 1.4 + k * 0.6, 3.5 + k * 2);
      _vLook.set(0, 0.9, 0);
    } else {
      _vCam.set(-3.2, 1.6, 3.5);
      _vLook.set(0, 1.0, 0);
    }
    camera.position.lerp(_vCam, 0.08);
    camera.lookAt(_vLook);
  });

  // Derived visuals
  const isThroneStage =
    stage === "throne_arrival" || stage === "snap_back" ||
    stage === "halo_charge" || stage === "beam" || stage === "dust";
  if (!isThroneStage) return null;

  // Player facing: starts facing forward (toward viewer initially), then turns to mist (+X)
  let facing = 0;
  if (stage === "throne_arrival") {
    // Turn from facing camera (~PI) to facing the mist (PI/2)
    facing = THREE.MathUtils.lerp(Math.PI, Math.PI / 2, easeInOut(Math.min(1, stageT * 1.4)));
  } else {
    facing = Math.PI / 2;
  }

  const eyeGlow =
    stage === "snap_back" ? easeOut(stageT) :
    stage === "halo_charge" || stage === "beam" || stage === "dust" ? 1 : 0;

  const haloOpacity =
    stage === "halo_charge" ? easeOut(stageT) :
    stage === "beam" ? 1 :
    stage === "dust" ? 1 - easeOut(stageT) : 0;

  const haloPulse = Math.sin(globalT * 5) * 0.5 + 0.5;

  const dustProgress = stage === "dust" ? easeInOut(stageT) : 0;

  // Mist: starts dense at right side, gets pushed back during beam, gone after
  let mistDensity = 1;
  let mistX = 5.5;
  if (stage === "beam") {
    mistDensity = 1 - easeOut(stageT);
    mistX = 5.5 + stageT * 4;
  } else if (stage === "dust") {
    mistDensity = 0;
  }

  // Beam properties
  const showBeam = stage === "beam";
  const beamAlpha = showBeam ? Math.min(1, stageT * 4) * (1 - Math.max(0, (stageT - 0.7) / 0.3)) : 0;
  const beamThickness = showBeam ? 0.5 + Math.sin(globalT * 30) * 0.08 : 0;

  return (
    <>
      {/* Fog adds depth */}
      <fog attach="fog" args={["#1a0830", 6, 22]} />
      {/* Ambient + key lights */}
      <ambientLight intensity={0.35} color="#9c7bd9" />
      <pointLight position={[0, 5, 2]} intensity={1.2} color="#a78bfa" distance={15} />
      <pointLight position={[-4, 3, -2]} intensity={0.8} color="#6d28d9" distance={12} />

      {/* Floor */}
      <mesh position={[0, -0.5, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#1a0a2e" roughness={0.9} metalness={0.1} />
      </mesh>

      {/* Throne (big stone seat behind player on -X side) */}
      <group position={[-3.5, 0, 0]}>
        {/* Base */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[2.4, 0.4, 2.4]} />
          <meshStandardMaterial color="#2a1840" roughness={0.95} />
        </mesh>
        {/* Seat */}
        <mesh position={[0, 0.6, 0]}>
          <boxGeometry args={[2.0, 0.8, 2.0]} />
          <meshStandardMaterial color="#3a2255" roughness={0.9} />
        </mesh>
        {/* Backrest */}
        <mesh position={[0, 2.0, -0.9]}>
          <boxGeometry args={[2.0, 3.5, 0.3]} />
          <meshStandardMaterial color="#3a2255" roughness={0.9} />
        </mesh>
        {/* Crown tips on backrest */}
        {[-0.7, 0, 0.7].map((x, i) => (
          <mesh key={i} position={[x, 4.0, -0.9]}>
            <coneGeometry args={[0.18, 0.5, 6]} />
            <meshStandardMaterial color="#7c3aed" emissive="#3b0764" emissiveIntensity={0.6} />
          </mesh>
        ))}
        {/* Armrests */}
        <mesh position={[-1.1, 1.3, 0]}>
          <boxGeometry args={[0.3, 1.0, 2.0]} />
          <meshStandardMaterial color="#3a2255" roughness={0.9} />
        </mesh>
        <mesh position={[1.1, 1.3, 0]}>
          <boxGeometry args={[0.3, 1.0, 2.0]} />
          <meshStandardMaterial color="#3a2255" roughness={0.9} />
        </mesh>
      </group>

      {/* Pillars */}
      {[-7, 7].map((x) => (
        <group key={x}>
          {[-3, 3].map((z) => (
            <mesh key={z} position={[x, 2, z]}>
              <cylinderGeometry args={[0.4, 0.5, 5, 12]} />
              <meshStandardMaterial color="#241038" roughness={0.95} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Player */}
      <PlayerAvatar
        position={[0, 0.4, 0]}
        facing={facing}
        eyeGlow={eyeGlow}
        haloOpacity={haloOpacity}
        haloPulse={haloPulse}
        dustProgress={dustProgress}
      />

      {/* Dust particles when crumbling */}
      {stage === "dust" && <DustParticles progress={dustProgress} origin={[0, 0.4, 0]} />}

      {/* Void Mist */}
      {mistDensity > 0.01 && <VoidMist density={mistDensity} x={mistX} />}

      {/* Beam */}
      {showBeam && (
        <group>
          {/* Core */}
          <mesh position={[3.5, 1.4, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[beamThickness, beamThickness, 9, 24]} />
            <meshBasicMaterial color="#ffea4a" transparent opacity={beamAlpha} toneMapped={false} />
          </mesh>
          {/* Outer glow */}
          <mesh position={[3.5, 1.4, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[beamThickness * 2.2, beamThickness * 2.2, 9, 24]} />
            <meshBasicMaterial color="#fff3a8" transparent opacity={beamAlpha * 0.35} toneMapped={false} />
          </mesh>
          {/* Origin flash */}
          <pointLight position={[0.5, 1.4, 0]} intensity={5 * beamAlpha} color="#ffea4a" distance={12} />
          {/* Impact flash on mist */}
          <pointLight position={[mistX, 1.4, 0]} intensity={6 * beamAlpha} color="#fff3a8" distance={10} />
          {/* Shockwave ring at impact */}
          <mesh position={[mistX, 1.4, 0]} rotation={[0, Math.PI / 2, 0]}>
            <ringGeometry args={[stageT * 2.5, stageT * 2.7, 32]} />
            <meshBasicMaterial color="#ffea4a" transparent opacity={(1 - stageT) * 0.8} side={THREE.DoubleSide} toneMapped={false} />
          </mesh>
        </group>
      )}
    </>
  );
}

// ─── Flashback (white void) scene ─────────────────────────────────────────
function FlashbackScene({ stageT }: { stageT: number }) {
  useFrame(({ camera }) => {
    _vCam.set(0, 1.0, 4.5 - stageT * 0.5);
    camera.position.lerp(_vCam, 0.05);
    camera.lookAt(0, 0.9, 0);
  });
  return (
    <>
      <ambientLight intensity={1.5} color="#ffffff" />
      {/* Ground */}
      <mesh position={[0, -0.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[60, 60]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      {/* Silhouette player facing camera */}
      <PlayerAvatar
        position={[0, 0.4, 0]}
        facing={Math.PI}
        eyeGlow={0}
        haloOpacity={0}
        haloPulse={0}
        dustProgress={0}
        silhouette
      />
    </>
  );
}

// ─── Main component ───────────────────────────────────────────────────────
export default function ThroneCutscene({ onFinish }: Props) {
  const [stage, setStage] = useState<Stage>("throne_arrival");
  const [stageT, setStageT] = useState(0);
  const [globalT, setGlobalT] = useState(0);
  const finishedRef = useRef(false);

  // Drive stage progression with rAF
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let stageElapsed = 0;
    let totalElapsed = 0;
    let currentIdx = 0;
    const loop = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      stageElapsed += dt;
      totalElapsed += dt;
      const currentStage = STAGE_ORDER[currentIdx];
      const dur = STAGE_DURATIONS[currentStage];
      if (stageElapsed >= dur) {
        currentIdx++;
        stageElapsed = 0;
        if (currentIdx >= STAGE_ORDER.length) {
          if (!finishedRef.current) {
            finishedRef.current = true;
            onFinish();
          }
          return;
        }
        setStage(STAGE_ORDER[currentIdx]);
      }
      setStageT(Math.min(1, stageElapsed / dur));
      setGlobalT(totalElapsed);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [onFinish]);

  // Skip with Esc / Enter / Space
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        if (!finishedRef.current) {
          finishedRef.current = true;
          onFinish();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onFinish]);

  // Background color per stage
  const bg =
    stage === "flashback" ? "#ffffff" :
    stage === "title" ? "#000000" : "#0a0220";

  // Title text glitch logic
  const showTitle = stage === "title";
  const titleT = showTitle ? stageT : 0;
  // First 1s: "THE END" appears solid; 1-2s: glitches; 2-2.5s morphs to final text;
  // 2.5s..end: holds final text for ~4s (title duration = 6.5s).
  const finalText = "We will meet again. Be it in Hell or Heaven.";
  const initialText = "THE END";
  let titleContent = "";
  let glitchActive = false;
  if (showTitle) {
    if (titleT < 0.15) {
      titleContent = initialText;
    } else if (titleT < 0.38) {
      // glitch
      glitchActive = true;
      titleContent = initialText;
    } else {
      titleContent = finalText;
    }
  }

  return (
    <div
      style={{
        position: "fixed", inset: 0, background: bg, zIndex: 1000,
        overflow: "hidden", userSelect: "none",
        transition: "background 0.6s ease",
      }}
    >
      {/* 3D scene */}
      {stage !== "title" && (
        <Canvas
          camera={{ position: [0, 2.8, 7], fov: 55 }}
          gl={{ antialias: true }}
          style={{ position: "absolute", inset: 0 }}
        >
          {stage === "flashback" ? (
            <FlashbackScene stageT={stageT} />
          ) : (
            <ThroneScene stage={stage} stageT={stageT} globalT={globalT} />
          )}
        </Canvas>
      )}

      {/* Stage-specific overlays */}
      {stage === "throne_arrival" && stageT > 0.55 && (
        <div
          style={{
            position: "absolute", left: 0, right: 0, bottom: "12%",
            textAlign: "center", fontFamily: "monospace",
            color: "#a78bfa", letterSpacing: "0.4em", fontSize: 14,
            textShadow: "0 0 12px #7c3aed",
            opacity: Math.min(1, (stageT - 0.55) * 3),
          }}
        >
          THE THRONE ROOM
        </div>
      )}

      {/* Flashback voice text */}
      {stage === "flashback" && (
        <div
          style={{
            position: "absolute", inset: 0,
            display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "flex-end",
            paddingBottom: "14%",
            fontFamily: "'Cormorant Garamond', serif",
            color: "#1a0a2e",
            textAlign: "center",
            pointerEvents: "none",
          }}
        >
          <FlashbackText stageT={stageT} />
        </div>
      )}

      {/* Vignette during throne stages for cinematic feel */}
      {stage !== "flashback" && stage !== "title" && (
        <div
          style={{
            position: "absolute", inset: 0, pointerEvents: "none",
            background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,0.75) 100%)",
          }}
        />
      )}

      {/* Title card */}
      {showTitle && (
        <div
          style={{
            position: "absolute", inset: 0,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: "'Cinzel', 'Cormorant Garamond', serif",
            color: "#fff",
            textAlign: "center",
            padding: "0 8%",
          }}
        >
          <GlitchText text={titleContent} glitchActive={glitchActive} large={titleContent === initialText} />
        </div>
      )}

      {/* White flash when snapping back from flashback */}
      {stage === "snap_back" && (
        <div
          style={{
            position: "absolute", inset: 0, pointerEvents: "none",
            background: "#ffffff",
            opacity: Math.max(0, 1 - stageT * 2.5),
          }}
        />
      )}

      {/* Beam screen-flash */}
      {stage === "beam" && (
        <div
          style={{
            position: "absolute", inset: 0, pointerEvents: "none",
            background: "radial-gradient(ellipse at 70% 50%, rgba(255,234,74,0.45) 0%, rgba(255,234,74,0) 60%)",
            opacity: Math.min(1, stageT * 3) * (1 - Math.max(0, (stageT - 0.7) / 0.3)),
            mixBlendMode: "screen",
          }}
        />
      )}

      {/* Skip hint */}
      <div
        style={{
          position: "absolute", bottom: 16, right: 20,
          fontFamily: "monospace", fontSize: 11, letterSpacing: "0.15em",
          color: stage === "flashback" ? "#3b2563" : "#6d28d9",
          opacity: 0.6,
        }}
      >
        Esc to skip
      </div>
    </div>
  );
}

// ─── Flashback text (typewriter / fade) ───────────────────────────────────
function FlashbackText({ stageT }: { stageT: number }) {
  const lines = [
    "You are God's chosen.",
    "The Emperor of Parkour.",
    "None shall ever beat you.",
  ];
  // Each line fades in sequentially
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {lines.map((line, i) => {
        const start = 0.15 + i * 0.22;
        const k = Math.max(0, Math.min(1, (stageT - start) / 0.25));
        return (
          <div
            key={i}
            style={{
              fontSize: i === 1 ? 42 : 32,
              fontWeight: i === 1 ? 600 : 400,
              fontStyle: "italic",
              opacity: k,
              transform: `translateY(${(1 - k) * 12}px)`,
              transition: "none",
              letterSpacing: "0.04em",
              textShadow: "0 0 24px rgba(124,58,237,0.25)",
            }}
          >
            {line}
          </div>
        );
      })}
    </div>
  );
}

// ─── Glitch text component ────────────────────────────────────────────────
function GlitchText({ text, glitchActive, large }: { text: string; glitchActive: boolean; large: boolean }) {
  const [displayText, setDisplayText] = useState(text);
  useEffect(() => {
    if (!glitchActive) {
      setDisplayText(text);
      return;
    }
    const chars = "█▓▒░#@$%&*?!<>/\\|01";
    const id = setInterval(() => {
      const out = text.split("").map((c) =>
        c === " " ? " " : Math.random() < 0.5 ? chars[Math.floor(Math.random() * chars.length)] : c
      ).join("");
      setDisplayText(out);
    }, 55);
    return () => clearInterval(id);
  }, [text, glitchActive]);

  return (
    <div
      style={{
        fontSize: large ? 88 : 44,
        letterSpacing: large ? "0.3em" : "0.08em",
        fontWeight: 500,
        fontStyle: large ? "normal" : "italic",
        textShadow: glitchActive
          ? "3px 0 #ff00aa, -3px 0 #00f0ff, 0 0 30px rgba(255,255,255,0.4)"
          : "0 0 40px rgba(255,255,255,0.35), 0 0 8px rgba(255,234,74,0.4)",
        color: "#f5f5ff",
        lineHeight: 1.4,
        animation: glitchActive ? "tc-jitter 0.08s steps(2) infinite" : "none",
      }}
    >
      <style>{`
        @keyframes tc-jitter {
          0% { transform: translate(0, 0); }
          25% { transform: translate(-2px, 1px); }
          50% { transform: translate(2px, -1px); }
          75% { transform: translate(-1px, -2px); }
          100% { transform: translate(0, 0); }
        }
      `}</style>
      {displayText}
    </div>
  );
}
