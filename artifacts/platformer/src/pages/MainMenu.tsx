import { useEffect, useRef } from "react";
import { LEVELS, THEMES, MAIN_LEVEL_IDS, SECRET_LEVEL_ID } from "@/game/levels";

interface Props {
  onSelectLevel: (levelId: number) => void;
  completedLevels: Set<number>;
  coinsByLevel: Record<number, { collected: number; total: number }>;
  secretUnlocked: boolean;
}

const DIFFICULTY_LABELS = ["", "Easy", "Moderate", "Hard", "Very Hard", "Expert"];
const DIFFICULTY_COLORS = ["", "#4ade80", "#38bdf8", "#a78bfa", "#f87171", "#fbbf24"];

const mainLevels = LEVELS.filter((l) => MAIN_LEVEL_IDS.includes(l.id));
const secretLevel = LEVELS.find((l) => l.id === SECRET_LEVEL_ID)!;

function RainbowBorder({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    let t = 0;

    const draw = () => {
      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const grad = ctx.createLinearGradient(
        w * (0.5 + 0.5 * Math.cos(t)), 0,
        w * (0.5 - 0.5 * Math.cos(t)), h
      );
      const stops = [
        `hsl(${(t * 60) % 360}, 100%, 65%)`,
        `hsl(${(t * 60 + 60) % 360}, 100%, 65%)`,
        `hsl(${(t * 60 + 120) % 360}, 100%, 65%)`,
        `hsl(${(t * 60 + 180) % 360}, 100%, 65%)`,
        `hsl(${(t * 60 + 240) % 360}, 100%, 65%)`,
      ];
      stops.forEach((c, i) => grad.addColorStop(i / (stops.length - 1), c));
      ctx.strokeStyle = grad;
      ctx.lineWidth = 3;
      ctx.strokeRect(1.5, 1.5, w - 3, h - 3);
      t += 0.015;
      rafRef.current = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(rafRef.current);
  }, [active]);

  if (!active) return null;
  return (
    <canvas
      ref={canvasRef}
      width={600} height={200}
      className="absolute inset-0 w-full h-full rounded-2xl pointer-events-none"
      style={{ borderRadius: "1rem" }}
    />
  );
}

export default function MainMenu({ onSelectLevel, completedLevels, coinsByLevel, secretUnlocked }: Props) {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center py-10"
      style={{ background: "linear-gradient(160deg, #0f0e17 0%, #1a1a2e 100%)" }}
    >
      <div className="mb-8 text-center select-none">
        <h1 className="text-5xl font-black tracking-tight text-white drop-shadow-lg">
          🟠 Platformer
        </h1>
        <p className="mt-2 text-slate-400 text-sm tracking-widest uppercase">Select a Level</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 px-6 w-full max-w-3xl">
        {mainLevels.map((level) => {
          const theme = THEMES[level.id];
          const done = completedLevels.has(level.id);
          const coinInfo = coinsByLevel[level.id];
          const diffColor = DIFFICULTY_COLORS[level.difficulty];

          return (
            <button
              key={level.id}
              onClick={() => onSelectLevel(level.id)}
              className="relative rounded-2xl p-5 text-left transition-all duration-200 hover:scale-105 active:scale-95 focus:outline-none"
              style={{
                background: `linear-gradient(135deg, ${theme.cardColor} 0%, rgba(0,0,0,0.5) 100%)`,
                border: `2px solid ${done ? theme.cardAccent + "88" : theme.cardAccent + "33"}`,
                boxShadow: done
                  ? `0 0 28px ${theme.cardAccent}55, 0 4px 24px rgba(0,0,0,0.4)`
                  : "0 4px 24px rgba(0,0,0,0.4)",
              }}
            >
              <div className="flex items-start justify-between mb-3">
                <span
                  className="text-3xl font-black"
                  style={{ color: theme.cardAccent, textShadow: `0 0 20px ${theme.cardAccent}88` }}
                >
                  {level.id}
                </span>
                {done && (
                  <span className="text-2xl leading-none" style={{ filter: "drop-shadow(0 0 8px #fbbf24)" }}>
                    ⭐
                  </span>
                )}
              </div>

              <h2 className="text-white font-bold text-lg leading-tight">{level.name}</h2>
              <p className="text-slate-400 text-xs mt-1">{level.subtitle}</p>

              <div className="mt-4 flex items-center justify-between">
                <span
                  className="text-xs font-semibold px-2 py-0.5 rounded-full"
                  style={{ background: `${diffColor}22`, color: diffColor, border: `1px solid ${diffColor}44` }}
                >
                  {DIFFICULTY_LABELS[level.difficulty]}
                </span>
                {coinInfo && (
                  <span className="text-xs text-amber-400 font-mono">
                    🪙 {coinInfo.collected}/{coinInfo.total}
                  </span>
                )}
              </div>

              <div className="mt-3 h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.08)" }}>
                {coinInfo && coinInfo.total > 0 && (
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${(coinInfo.collected / coinInfo.total) * 100}%`,
                      background: done
                        ? `linear-gradient(90deg, ${theme.cardAccent}, #fbbf24)`
                        : theme.cardAccent,
                    }}
                  />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Secret level */}
      <div className="mt-6 px-6 w-full max-w-3xl">
        {secretUnlocked ? (
          <button
            onClick={() => onSelectLevel(SECRET_LEVEL_ID)}
            className="relative w-full rounded-2xl p-5 text-left transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] focus:outline-none overflow-hidden"
            style={{
              background: "linear-gradient(135deg, #120025 0%, #06001a 60%, #000000 100%)",
              border: "2px solid transparent",
              boxShadow: "0 0 40px #e879f966, 0 4px 32px rgba(0,0,0,0.7)",
            }}
          >
            <RainbowBorder active />

            <div className="relative z-10 flex items-center gap-5">
              <div className="text-4xl select-none" style={{ filter: "drop-shadow(0 0 12px #e879f9)" }}>
                🌀
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <h2
                    className="text-white font-black text-xl"
                    style={{ textShadow: "0 0 16px #e879f9, 0 0 32px #818cf8" }}
                  >
                    {secretLevel.name}
                  </h2>
                  <span
                    className="text-xs font-bold px-2 py-0.5 rounded-full"
                    style={{ background: "#e879f922", color: "#e879f9", border: "1px solid #e879f944" }}
                  >
                    SECRET
                  </span>
                  {completedLevels.has(SECRET_LEVEL_ID) && (
                    <span className="text-xl" style={{ filter: "drop-shadow(0 0 8px #fbbf24)" }}>⭐</span>
                  )}
                </div>
                <p className="text-slate-400 text-sm">{secretLevel.subtitle}</p>
              </div>
              {coinsByLevel[SECRET_LEVEL_ID] && (
                <span className="text-sm text-amber-400 font-mono shrink-0">
                  🪙 {coinsByLevel[SECRET_LEVEL_ID].collected}/{coinsByLevel[SECRET_LEVEL_ID].total}
                </span>
              )}
            </div>
          </button>
        ) : (
          <div
            className="w-full rounded-2xl p-5 select-none"
            style={{
              background: "rgba(0,0,0,0.4)",
              border: "2px dashed rgba(255,255,255,0.08)",
            }}
          >
            <div className="flex items-center gap-4">
              <div className="text-4xl opacity-30">🔒</div>
              <div>
                <h2 className="text-slate-500 font-black text-xl">Secret Level</h2>
                <p className="text-slate-600 text-sm mt-0.5">
                  Collect every coin in all 5 levels to unlock
                </p>
                <div className="mt-2 flex gap-2">
                  {MAIN_LEVEL_IDS.map((id) => {
                    const p = coinsByLevel[id];
                    const full = p && p.total > 0 && p.collected >= p.total;
                    return (
                      <div
                        key={id}
                        className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full"
                        style={{
                          background: full ? "#fbbf2422" : "rgba(255,255,255,0.04)",
                          color: full ? "#fbbf24" : "#475569",
                          border: `1px solid ${full ? "#fbbf2444" : "rgba(255,255,255,0.06)"}`,
                        }}
                      >
                        {full ? "🪙" : "○"} Lv{id}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <p className="mt-8 text-slate-600 text-xs select-none">
        Arrow keys / WASD to move · Space to jump
      </p>
    </div>
  );
}
