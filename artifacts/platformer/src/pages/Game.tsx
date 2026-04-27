import { useEffect, useRef, useCallback, useState } from "react";
import { createLevelState, GameState, COMPLETION_DURATION } from "@/game/engine";
import { renderGame, initStars } from "@/game/renderer";
import { useGameLoop } from "@/game/useGameLoop";
import { LEVELS } from "@/game/levels";

const CANVAS_HEIGHT = 520;

interface Props {
  levelId: number;
  onBack: () => void;
  onComplete: (levelId: number, collected: number, total: number) => void;
}

export default function Game({ levelId, onBack, onComplete }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const jumpPressedRef = useRef(false);
  const stateRef = useRef<GameState | null>(null);
  const [gameState, setGameStateRaw] = useState<GameState | null>(null);
  const completedCalledRef = useRef(false);
  const canvasWidthRef = useRef(800);
  const lastRenderTimeRef = useRef<number>(performance.now());

  const level = LEVELS.find((l) => l.id === levelId)!;

  const setGameState = useCallback((updater: (s: GameState) => GameState) => {
    setGameStateRaw((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      stateRef.current = next;
      return next;
    });
  }, []);

  useEffect(() => {
    completedCalledRef.current = false;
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
  }, [levelId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") { onBack(); return; }
      keysRef.current.add(e.key);
      if (["ArrowUp", "w", "W", " "].includes(e.key)) {
        jumpPressedRef.current = true;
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

  useGameLoop(() => stateRef.current!, setGameState, keysRef, jumpPressedRef);

  useEffect(() => {
    if (!gameState) return;
    if (gameState.completed && !completedCalledRef.current &&
        gameState.completionTimer >= COMPLETION_DURATION) {
      completedCalledRef.current = true;
      onComplete(levelId, gameState.collectedCoins, gameState.totalCoins);
    }
  }, [gameState?.completionTimer, gameState?.completed, levelId, onComplete]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !gameState) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const now = performance.now();
    const dt = Math.min((now - lastRenderTimeRef.current) / 1000, 0.05);
    lastRenderTimeRef.current = now;
    renderGame(ctx, gameState, now / 1000, dt);
  }, [gameState]);

  const handleTouchLeft  = useCallback((down: boolean) => {
    if (down) keysRef.current.add("ArrowLeft"); else keysRef.current.delete("ArrowLeft");
  }, []);
  const handleTouchRight = useCallback((down: boolean) => {
    if (down) keysRef.current.add("ArrowRight"); else keysRef.current.delete("ArrowRight");
  }, []);
  const handleTouchJump  = useCallback(() => { jumpPressedRef.current = true; }, []);

  const accentColor = level?.theme?.cardAccent ?? "#4ade80";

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

      <div className="w-full max-w-[900px] px-2">
        <canvas
          ref={canvasRef}
          className="block w-full rounded-xl border-2 shadow-2xl shadow-black/60"
          style={{ imageRendering: "pixelated", touchAction: "none", borderColor: `${accentColor}44` }}
          tabIndex={0}
        />
      </div>

      <div className="flex gap-4 mt-5 select-none">
        <button className="touch-btn" onPointerDown={() => handleTouchLeft(true)} onPointerUp={() => handleTouchLeft(false)} onPointerLeave={() => handleTouchLeft(false)}>◀</button>
        <button className="touch-btn" onPointerDown={handleTouchJump}>▲</button>
        <button className="touch-btn" onPointerDown={() => handleTouchRight(true)} onPointerUp={() => handleTouchRight(false)} onPointerLeave={() => handleTouchRight(false)}>▶</button>
      </div>
      <p className="text-[#64748b] text-xs mt-3 select-none">
        Arrow keys / WASD to move · Space or ↑ to jump · Esc to return to menu
      </p>
    </div>
  );
}
