import { useEffect, useRef, useCallback, useState } from "react";
import { createInitialState, GameState } from "@/game/engine";
import { renderGame, initStars } from "@/game/renderer";
import { useGameLoop } from "@/game/useGameLoop";

const CANVAS_HEIGHT = 520;

export default function Game() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const jumpPressedRef = useRef(false);
  const stateRef = useRef<GameState | null>(null);
  const [gameState, setGameStateRaw] = useState<GameState | null>(null);
  const animFrameRef = useRef<number>(0);

  const canvasWidthRef = useRef(800);

  const setGameState = useCallback((updater: (s: GameState) => GameState) => {
    setGameStateRaw((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      stateRef.current = next;
      return next;
    });
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const updateSize = () => {
      const w = Math.min(canvas.parentElement?.clientWidth ?? 800, 900);
      canvas.width = w;
      canvas.height = CANVAS_HEIGHT;
      canvasWidthRef.current = w;
    };

    updateSize();
    const initial = createInitialState(canvasWidthRef.current, CANVAS_HEIGHT);
    initStars(canvasWidthRef.current, CANVAS_HEIGHT);
    stateRef.current = initial;
    setGameStateRaw(initial);

    const handleResize = () => {
      updateSize();
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      keysRef.current.add(e.key);
      if (
        e.key === "ArrowUp" ||
        e.key === "w" ||
        e.key === "W" ||
        e.key === " "
      ) {
        jumpPressedRef.current = true;
        e.preventDefault();
      }
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].includes(e.key)) {
        e.preventDefault();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  useGameLoop(
    () => stateRef.current!,
    setGameState,
    keysRef,
    jumpPressedRef
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !gameState) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const time = performance.now() / 1000;
    renderGame(ctx, gameState, time);
  }, [gameState]);

  const handleTouchLeft = useCallback((down: boolean) => {
    if (down) keysRef.current.add("ArrowLeft");
    else keysRef.current.delete("ArrowLeft");
  }, []);

  const handleTouchRight = useCallback((down: boolean) => {
    if (down) keysRef.current.add("ArrowRight");
    else keysRef.current.delete("ArrowRight");
  }, []);

  const handleTouchJump = useCallback(() => {
    jumpPressedRef.current = true;
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#0f0e17]">
      <h1 className="text-white font-bold text-2xl mb-3 tracking-wide select-none">
        🟠 Platformer
      </h1>
      <div className="w-full max-w-[900px] px-2">
        <canvas
          ref={canvasRef}
          className="block w-full rounded-xl border-2 border-[#4ade80]/30 shadow-2xl shadow-black/60"
          style={{ imageRendering: "pixelated", touchAction: "none" }}
          tabIndex={0}
        />
      </div>

      <div className="flex gap-4 mt-5 select-none">
        <button
          className="touch-btn"
          onPointerDown={() => handleTouchLeft(true)}
          onPointerUp={() => handleTouchLeft(false)}
          onPointerLeave={() => handleTouchLeft(false)}
        >
          ◀
        </button>
        <button
          className="touch-btn bg-[#4ade80]/20 border-[#4ade80]/60"
          onPointerDown={handleTouchJump}
        >
          ▲
        </button>
        <button
          className="touch-btn"
          onPointerDown={() => handleTouchRight(true)}
          onPointerUp={() => handleTouchRight(false)}
          onPointerLeave={() => handleTouchRight(false)}
        >
          ▶
        </button>
      </div>

      <p className="text-[#64748b] text-xs mt-3 select-none">
        Arrow keys / WASD to move · Space or ↑ to jump
      </p>
    </div>
  );
}
