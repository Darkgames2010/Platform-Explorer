import { useEffect, useRef, useCallback, useState } from "react";
import { createLevelState, GameState, COMPLETION_DURATION, DASH_COOLDOWN, DASH_DURATION } from "@/game/engine";
import { renderGame, initStars } from "@/game/renderer";
import { useGameLoop } from "@/game/useGameLoop";
import { LEVELS } from "@/game/levels";
import type { Skin } from "@/game/skins";
import { ABILITIES } from "@/game/abilities";
import type { AbilityId } from "@/game/abilities";

const CANVAS_HEIGHT = 520;
const SHIELD_RECHARGE = 5.0;

interface Props {
  levelId: number;
  bestTime?: number;
  activeSkin: Skin;
  activeAbility: AbilityId;
  onBack: () => void;
  onComplete: (levelId: number, collected: number, total: number, time: number) => void;
}

function formatTime(ms: number): string {
  const totalTenths = Math.floor(ms / 100);
  const tenths = totalTenths % 10;
  const totalSecs = Math.floor(totalTenths / 10);
  const mins = Math.floor(totalSecs / 60);
  const secs = totalSecs % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}.${tenths}`;
}

function AbilityHUD({ state, ability }: { state: GameState; ability: AbilityId }) {
  const def = ABILITIES.find((a) => a.id === ability)!;
  const p = state.player;

  let label = "";
  let barFill = 1;
  let barColor = def.color;
  let statusText = "";

  if (ability === "dash") {
    const cd = p.dashCooldown;
    barFill = cd > 0 ? 1 - cd / DASH_COOLDOWN : 1;
    label = cd > 0 ? `${cd.toFixed(1)}s` : "Ready";
    statusText = p.isDashing ? "Dashing!" : cd > 0 ? "Charging" : "Ready";
  } else if (ability === "double_jump") {
    const jumpsLeft = Math.max(0, 2 - p.jumpCount);
    barFill = jumpsLeft / 2;
    label = `${jumpsLeft}/2`;
    statusText = p.onGround ? "Ready" : jumpsLeft > 0 ? `${jumpsLeft} jump${jumpsLeft > 1 ? "s" : ""} left` : "No jumps";
  } else if (ability === "shield") {
    if (p.shieldActive) {
      barFill = 1;
      label = "Active";
      statusText = "Protected";
    } else {
      const cd = p.shieldCooldown;
      barFill = 1 - cd / SHIELD_RECHARGE;
      label = `${cd.toFixed(1)}s`;
      statusText = "Recharging";
      barColor = "#64748b";
    }
  } else if (ability === "slam") {
    label = p.slamming ? "Slamming!" : "Ready";
    statusText = p.slamming ? "💥" : p.onGround ? "Jump first" : "Press Shift";
    barFill = p.slamming ? 0.5 : 1;
  }

  return (
    <div
      className="flex items-center gap-2 px-3 py-1.5 rounded-xl select-none"
      style={{ background: "rgba(0,0,0,0.55)", border: `1px solid ${def.color}44` }}
    >
      <span className="text-base leading-none">{def.icon}</span>
      <div className="flex flex-col gap-0.5">
        <span className="text-[10px] font-bold tracking-wide" style={{ color: def.color }}>
          {def.name}
        </span>
        <div className="w-20 h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.1)" }}>
          <div
            className="h-full rounded-full transition-all duration-100"
            style={{ width: `${Math.max(0, Math.min(1, barFill)) * 100}%`, background: barColor }}
          />
        </div>
      </div>
      <span className="text-[10px] text-slate-400 min-w-[32px] text-right">{label}</span>
    </div>
  );
}

export default function Game({ levelId, bestTime, activeSkin, activeAbility, onBack, onComplete }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const jumpPressedRef = useRef(false);
  const abilityPressedRef = useRef(false);
  const stateRef = useRef<GameState | null>(null);
  const [gameState, setGameStateRaw] = useState<GameState | null>(null);
  const completedCalledRef = useRef(false);
  const canvasWidthRef = useRef(800);
  const lastRenderTimeRef = useRef<number>(performance.now());
  const startTimeRef = useRef<number>(Date.now());
  const finalTimeRef = useRef<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const skinRef = useRef<Skin>(activeSkin);
  const abilityRef = useRef<AbilityId>(activeAbility);
  abilityRef.current = activeAbility;

  const level = LEVELS.find((l) => l.id === levelId)!;
  const accentColor = level?.theme?.cardAccent ?? "#4ade80";
  const abilityDef = ABILITIES.find((a) => a.id === activeAbility)!;

  const setGameState = useCallback((updater: (s: GameState) => GameState) => {
    setGameStateRaw((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      stateRef.current = next;
      return next;
    });
  }, []);

  // init level
  useEffect(() => {
    completedCalledRef.current = false;
    finalTimeRef.current = null;
    startTimeRef.current = Date.now();
    setElapsedMs(0);
    setIsNewRecord(false);
    skinRef.current = activeSkin;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const updateSize = () => {
      const w = Math.min(canvas.parentElement?.clientWidth ?? 800, 900);
      canvas.width = w;
      canvas.height = CANVAS_HEIGHT;
      canvasWidthRef.current = w;
    };
    updateSize();
    const initial = createLevelState(levelId, canvasWidthRef.current, CANVAS_HEIGHT);
    initStars(canvasWidthRef.current, CANVAS_HEIGHT);
    stateRef.current = initial;
    setGameStateRaw(initial);
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, [levelId, activeSkin]);

  // live timer
  useEffect(() => {
    const id = setInterval(() => {
      if (finalTimeRef.current === null) {
        setElapsedMs(Date.now() - startTimeRef.current);
      }
    }, 100);
    return () => clearInterval(id);
  }, []);

  // keyboard
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") { onBack(); return; }
      keysRef.current.add(e.key);
      if (["ArrowUp", "w", "W", " "].includes(e.key)) {
        jumpPressedRef.current = true;
        e.preventDefault();
      }
      if (["Shift", "e", "E"].includes(e.key)) {
        abilityPressedRef.current = true;
        e.preventDefault();
      }
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].includes(e.key)) {
        e.preventDefault();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => keysRef.current.delete(e.key);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [onBack]);

  useGameLoop(() => stateRef.current!, setGameState, keysRef, jumpPressedRef, abilityPressedRef, activeAbility);

  // completion detection
  useEffect(() => {
    if (!gameState) return;
    if (gameState.completed && !completedCalledRef.current &&
        gameState.completionTimer >= COMPLETION_DURATION) {
      completedCalledRef.current = true;
      const finalTime = (Date.now() - startTimeRef.current) / 1000;
      finalTimeRef.current = finalTime;
      const record = bestTime === undefined || finalTime < bestTime;
      setIsNewRecord(record);
      onComplete(levelId, gameState.collectedCoins, gameState.totalCoins, finalTime);
    }
  }, [gameState?.completionTimer, gameState?.completed, levelId, onComplete, bestTime]);

  // render
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !gameState) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const now = performance.now();
    const dt = Math.min((now - lastRenderTimeRef.current) / 1000, 0.05);
    lastRenderTimeRef.current = now;
    renderGame(ctx, gameState, now / 1000, dt, skinRef.current, abilityRef.current);
  }, [gameState]);

  const handleTouchLeft  = useCallback((down: boolean) => {
    if (down) keysRef.current.add("ArrowLeft"); else keysRef.current.delete("ArrowLeft");
  }, []);
  const handleTouchRight = useCallback((down: boolean) => {
    if (down) keysRef.current.add("ArrowRight"); else keysRef.current.delete("ArrowRight");
  }, []);
  const handleTouchJump  = useCallback(() => { jumpPressedRef.current = true; }, []);
  const handleTouchAbility = useCallback(() => { abilityPressedRef.current = true; }, []);

  const displayMs = finalTimeRef.current !== null ? finalTimeRef.current * 1000 : elapsedMs;

  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen"
      style={{ background: "linear-gradient(160deg, #0f0e17 0%, #1a1a2e 100%)" }}
    >
      <div className="flex items-center gap-4 mb-3 w-full max-w-[900px] px-2">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors"
        >
          ← Menu
        </button>
        <h1 className="text-white font-bold text-lg select-none flex-1 text-center">
          Level {levelId} — {level?.name}
        </h1>
        <div className="w-16" />
      </div>

      <div className="w-full max-w-[900px] px-2 relative">
        <canvas
          ref={canvasRef}
          className="block w-full rounded-xl border-2 shadow-2xl shadow-black/60"
          style={{ imageRendering: "pixelated", touchAction: "none", borderColor: `${accentColor}44` }}
          tabIndex={0}
        />

        {/* live timer overlay */}
        <div className="absolute top-2 left-1/2 -translate-x-1/2 flex flex-col items-center gap-0.5 pointer-events-none select-none">
          <div
            className="px-3 py-1 rounded-lg text-sm font-mono font-bold tracking-widest"
            style={{
              background: "rgba(0,0,0,0.6)",
              color: isNewRecord && finalTimeRef.current !== null ? "#fbbf24" : "#e2e8f0",
              border: `1px solid ${isNewRecord && finalTimeRef.current !== null ? "#fbbf2466" : "rgba(255,255,255,0.08)"}`,
              boxShadow: isNewRecord && finalTimeRef.current !== null ? "0 0 12px #fbbf2444" : "none",
            }}
          >
            ⏱ {formatTime(displayMs)}
            {isNewRecord && finalTimeRef.current !== null && " 🏆"}
          </div>
          {bestTime !== undefined && finalTimeRef.current === null && (
            <div className="text-[10px] font-mono" style={{ color: "rgba(255,255,255,0.3)" }}>
              best {formatTime(bestTime * 1000)}
            </div>
          )}
        </div>

        {/* ability HUD — bottom-right of canvas */}
        {gameState && (
          <div className="absolute bottom-2 right-2 pointer-events-none">
            <AbilityHUD state={gameState} ability={activeAbility} />
          </div>
        )}
      </div>

      {/* touch controls */}
      <div className="flex gap-3 mt-5 select-none">
        <button className="touch-btn" onPointerDown={() => handleTouchLeft(true)} onPointerUp={() => handleTouchLeft(false)} onPointerLeave={() => handleTouchLeft(false)}>◀</button>
        <button className="touch-btn" onPointerDown={handleTouchJump}>▲</button>
        <button className="touch-btn" onPointerDown={() => handleTouchRight(true)} onPointerUp={() => handleTouchRight(false)} onPointerLeave={() => handleTouchRight(false)}>▶</button>
        <button
          className="touch-btn"
          onPointerDown={handleTouchAbility}
          style={{ color: abilityDef.color, borderColor: `${abilityDef.color}66` }}
        >
          {abilityDef.icon}
        </button>
      </div>
      <p className="text-[#64748b] text-xs mt-3 select-none">
        ←→/WASD move · ↑/W/Space jump · wall jump · Shift/E {abilityDef.name} · Esc menu
      </p>
    </div>
  );
}
