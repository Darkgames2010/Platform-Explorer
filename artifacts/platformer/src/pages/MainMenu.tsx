import { LEVELS, THEMES } from "@/game/levels";

interface Props {
  onSelectLevel: (levelId: number) => void;
  completedLevels: Set<number>;
  coinsByLevel: Record<number, { collected: number; total: number }>;
}

const DIFFICULTY_LABELS = ["", "Easy", "Moderate", "Hard", "Very Hard", "Expert"];
const DIFFICULTY_COLORS = ["", "#4ade80", "#38bdf8", "#a78bfa", "#f87171", "#fbbf24"];

export default function MainMenu({ onSelectLevel, completedLevels, coinsByLevel }: Props) {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center"
      style={{ background: "linear-gradient(160deg, #0f0e17 0%, #1a1a2e 100%)" }}
    >
      <div className="mb-8 text-center select-none">
        <h1 className="text-5xl font-black tracking-tight text-white drop-shadow-lg">
          🟠 Platformer
        </h1>
        <p className="mt-2 text-slate-400 text-sm tracking-widest uppercase">Select a Level</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 px-6 w-full max-w-3xl">
        {LEVELS.map((level) => {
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
                  <div className="flex flex-col items-end gap-0.5">
                    <span className="text-2xl leading-none" title="Level Complete" style={{
                      filter: `drop-shadow(0 0 8px #fbbf24)`,
                    }}>
                      ⭐
                    </span>
                  </div>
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

      <p className="mt-8 text-slate-600 text-xs select-none">Arrow keys / WASD to move · Space to jump</p>
    </div>
  );
}
