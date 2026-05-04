import { useEffect, useRef, useState } from "react";
import { LEVELS, THEMES, MAIN_LEVEL_IDS, SECRET_LEVEL_ID } from "@/game/levels";
import { CUSTOM_SKIN_ID } from "@/game/skins";
import type { CustomColors } from "@/game/skins";
import { PLAYER_WIDTH, PLAYER_HEIGHT } from "@/game/engine";

interface Props {
  onSelectLevel: (levelId: number) => void;
  onOpenStore: () => void;
  completedLevels: Set<number>;
  coinsByLevel: Record<number, { collected: number; total: number }>;
  bestTimesByLevel: Record<number, number>;
  secretUnlocked: boolean;
  wallet: number;
  activeSkinId: string;
  customColors: CustomColors;
  onChangeColors: (colors: CustomColors) => void;
}

const DIFFICULTY_LABELS = ["", "Easy", "Moderate", "Hard", "Very Hard", "Expert"];
const DIFFICULTY_COLORS = ["", "#4ade80", "#38bdf8", "#a78bfa", "#f87171", "#fbbf24"];

const mainLevels = LEVELS.filter((l) => MAIN_LEVEL_IDS.includes(l.id));
const secretLevel = LEVELS.find((l) => l.id === SECRET_LEVEL_ID)!;
const allLevels = [...mainLevels, secretLevel];

function formatTime(secs: number): string {
  const totalTenths = Math.floor(secs * 10);
  const tenths = totalTenths % 10;
  const totalSecs = Math.floor(secs);
  const mins = Math.floor(totalSecs / 60);
  const s = totalSecs % 60;
  return `${mins}:${s.toString().padStart(2, "0")}.${tenths}`;
}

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
      const grad = ctx.createLinearGradient(w * (0.5 + 0.5 * Math.cos(t)), 0, w * (0.5 - 0.5 * Math.cos(t)), h);
      [0, 60, 120, 180, 240].forEach((hue, i, arr) => {
        grad.addColorStop(i / (arr.length - 1), `hsl(${(t * 60 + hue) % 360}, 100%, 65%)`);
      });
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
      ref={canvasRef} width={600} height={200}
      className="absolute inset-0 w-full h-full rounded-2xl pointer-events-none"
    />
  );
}

// Draw a mini player preview onto the canvas
function drawPreviewPlayer(
  canvas: HTMLCanvasElement,
  body: string, eye: string, pupil: string,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const cw = canvas.width, ch = canvas.height;
  ctx.clearRect(0, 0, cw, ch);

  const scale = Math.min(cw / (PLAYER_WIDTH + 20), ch / (PLAYER_HEIGHT + 20));
  const pw = PLAYER_WIDTH * scale;
  const ph = PLAYER_HEIGHT * scale;
  const px = (cw - pw) / 2;
  const py = (ch - ph) / 2;
  const rx = 8 * scale;

  // body
  ctx.save();
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(px + rx, py);
  ctx.lineTo(px + pw - rx, py);
  ctx.quadraticCurveTo(px + pw, py, px + pw, py + rx);
  ctx.lineTo(px + pw, py + ph - rx);
  ctx.quadraticCurveTo(px + pw, py + ph, px + pw - rx, py + ph);
  ctx.lineTo(px + rx, py + ph);
  ctx.quadraticCurveTo(px, py + ph, px, py + ph - rx);
  ctx.lineTo(px, py + rx);
  ctx.quadraticCurveTo(px, py, px + rx, py);
  ctx.closePath();
  ctx.fill();

  // underside shadow
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  ctx.fillRect(px + 4 * scale, py + ph * 0.52, pw - 8 * scale, ph * 0.44);

  // eye white
  const eyeR = 6 * scale;
  const eyeX = px + pw * 0.62;
  const eyeY = py + ph * 0.28;
  ctx.beginPath();
  ctx.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2);
  ctx.fillStyle = eye;
  ctx.fill();

  // pupil
  ctx.beginPath();
  ctx.arc(eyeX + 1.5 * scale, eyeY + scale, eyeR * 0.5, 0, Math.PI * 2);
  ctx.fillStyle = pupil;
  ctx.fill();

  // glint
  ctx.beginPath();
  ctx.arc(eyeX - eyeR * 0.25, eyeY - eyeR * 0.3, eyeR * 0.22, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.fill();
  ctx.restore();
}

function ColorPicker({
  label, value, onChange,
}: { label: string; value: string; onChange: (v: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div className="flex items-center gap-3">
      <span className="text-slate-400 text-xs w-10">{label}</span>
      <button
        onClick={() => inputRef.current?.click()}
        className="w-8 h-8 rounded-lg border-2 border-white/20 shadow-md transition hover:scale-110 active:scale-95 shrink-0"
        style={{ background: value }}
        title={value}
      />
      <span className="text-slate-500 text-xs font-mono">{value.toUpperCase()}</span>
      <input
        ref={inputRef}
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="sr-only"
      />
    </div>
  );
}

function ColorCustomizer({
  customColors, activeSkinId, onChangeColors,
}: {
  customColors: CustomColors;
  activeSkinId: string;
  onChangeColors: (c: CustomColors) => void;
}) {
  const [open, setOpen] = useState(false);
  const [local, setLocal] = useState<CustomColors>(customColors);
  const previewRef = useRef<HTMLCanvasElement>(null);

  // keep local in sync when parent changes (e.g. on mount)
  useEffect(() => { setLocal(customColors); }, [customColors]);

  // redraw preview whenever local colors change
  useEffect(() => {
    if (previewRef.current) {
      drawPreviewPlayer(previewRef.current, local.body, local.eye, local.pupil);
    }
  }, [local]);

  const handleChange = (field: keyof CustomColors, value: string) => {
    const next = { ...local, [field]: value };
    setLocal(next);
    onChangeColors(next);
  };

  const handleReset = () => {
    const next = { body: "#f97316", eye: "#ffffff", pupil: "#1e293b" };
    setLocal(next);
    onChangeColors(next);
  };

  const isActive = activeSkinId === CUSTOM_SKIN_ID;

  return (
    <div className="w-full">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-5 py-3 rounded-xl transition-all duration-200 hover:bg-white/5 focus:outline-none"
        style={{ border: "1px solid rgba(255,255,255,0.08)", background: "rgba(0,0,0,0.25)" }}
      >
        <span className="text-white font-bold flex items-center gap-2">
          🎨 <span>Custom Skin Color</span>
          {isActive && (
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
              style={{ background: "#22c55e22", color: "#4ade80", border: "1px solid #4ade8044" }}>
              ACTIVE
            </span>
          )}
        </span>
        <span className="text-slate-400 text-sm">{open ? "▲ Hide" : "▼ Show"}</span>
      </button>

      {open && (
        <div
          className="mt-2 rounded-xl p-5"
          style={{ border: "1px solid rgba(255,255,255,0.1)", background: "rgba(0,0,0,0.45)" }}
        >
          <div className="flex gap-5 items-center">
            {/* live preview canvas */}
            <div
              className="shrink-0 rounded-xl flex items-center justify-center"
              style={{
                width: 88, height: 108,
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <canvas
                ref={previewRef}
                width={80}
                height={100}
                style={{ imageRendering: "pixelated" }}
              />
            </div>

            {/* pickers */}
            <div className="flex flex-col gap-3 flex-1">
              <ColorPicker label="Body" value={local.body} onChange={(v) => handleChange("body", v)} />
              <ColorPicker label="Eye" value={local.eye} onChange={(v) => handleChange("eye", v)} />
              <ColorPicker label="Pupil" value={local.pupil} onChange={(v) => handleChange("pupil", v)} />
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <p className="text-slate-600 text-xs">Changes apply immediately in-game</p>
            <button
              onClick={handleReset}
              className="text-xs text-slate-400 hover:text-white transition px-3 py-1.5 rounded-lg hover:bg-white/5"
            >
              ↺ Reset
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function MainMenu({
  onSelectLevel, onOpenStore, completedLevels, coinsByLevel, bestTimesByLevel,
  secretUnlocked, wallet, activeSkinId, customColors, onChangeColors,
}: Props) {
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  const hasAnyTime = Object.keys(bestTimesByLevel).length > 0;

  const leaderboardRows = allLevels
    .filter((l) => {
      if (l.id === SECRET_LEVEL_ID) return secretUnlocked && bestTimesByLevel[l.id] !== undefined;
      return bestTimesByLevel[l.id] !== undefined;
    })
    .map((l) => ({ level: l, time: bestTimesByLevel[l.id] }))
    .sort((a, b) => a.time - b.time);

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

      {/* top bar: wallet + store */}
      <div className="flex items-center gap-3 mb-6">
        <div
          className="flex items-center gap-2 px-4 py-2 rounded-xl"
          style={{ background: "rgba(251,191,36,0.08)", border: "1px solid rgba(251,191,36,0.2)" }}
        >
          <span className="text-lg">🪙</span>
          <span className="font-black text-amber-400 text-base">{wallet}</span>
          <span className="text-amber-700 text-xs">coins</span>
        </div>
        <button
          onClick={onOpenStore}
          className="flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all hover:scale-105 active:scale-95"
          style={{
            background: "rgba(168,85,247,0.12)",
            border: "1px solid rgba(168,85,247,0.3)",
            color: "#c084fc",
          }}
        >
          🛒 Skin Store
        </button>
      </div>

      {/* level cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 px-6 w-full max-w-3xl">
        {mainLevels.map((level) => {
          const theme = THEMES[level.id];
          const done = completedLevels.has(level.id);
          const coinInfo = coinsByLevel[level.id];
          const bestTime = bestTimesByLevel[level.id];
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
                <span className="text-3xl font-black" style={{ color: theme.cardAccent, textShadow: `0 0 20px ${theme.cardAccent}88` }}>
                  {level.id}
                </span>
                {done && <span className="text-2xl leading-none" style={{ filter: "drop-shadow(0 0 8px #fbbf24)" }}>⭐</span>}
              </div>

              <h2 className="text-white font-bold text-lg leading-tight">{level.name}</h2>
              <p className="text-slate-400 text-xs mt-1">{level.subtitle}</p>

              <div className="mt-4 flex items-center justify-between">
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full"
                  style={{ background: `${diffColor}22`, color: diffColor, border: `1px solid ${diffColor}44` }}>
                  {DIFFICULTY_LABELS[level.difficulty]}
                </span>
                {coinInfo && (
                  <span className="text-xs text-amber-400 font-mono">🪙 {coinInfo.collected}/{coinInfo.total}</span>
                )}
              </div>

              {bestTime !== undefined && (
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="text-xs font-mono" style={{ color: theme.cardAccent }}>⏱ {formatTime(bestTime)}</span>
                  <span className="text-[10px] text-slate-500">best</span>
                </div>
              )}

              <div className="mt-2 h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.08)" }}>
                {coinInfo && coinInfo.total > 0 && (
                  <div className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${(coinInfo.collected / coinInfo.total) * 100}%`,
                      background: done ? `linear-gradient(90deg, ${theme.cardAccent}, #fbbf24)` : theme.cardAccent,
                    }}
                  />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* secret level */}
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
              <div className="text-4xl select-none" style={{ filter: "drop-shadow(0 0 12px #e879f9)" }}>🌀</div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <h2 className="text-white font-black text-xl" style={{ textShadow: "0 0 16px #e879f9, 0 0 32px #818cf8" }}>
                    {secretLevel.name}
                  </h2>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full"
                    style={{ background: "#e879f922", color: "#e879f9", border: "1px solid #e879f944" }}>
                    SECRET
                  </span>
                  {completedLevels.has(SECRET_LEVEL_ID) && (
                    <span className="text-xl" style={{ filter: "drop-shadow(0 0 8px #fbbf24)" }}>⭐</span>
                  )}
                </div>
                <p className="text-slate-400 text-sm">{secretLevel.subtitle}</p>
                {bestTimesByLevel[SECRET_LEVEL_ID] !== undefined && (
                  <p className="text-xs font-mono mt-1" style={{ color: "#e879f9" }}>
                    ⏱ {formatTime(bestTimesByLevel[SECRET_LEVEL_ID])} best
                  </p>
                )}
              </div>
              {coinsByLevel[SECRET_LEVEL_ID] && (
                <span className="text-sm text-amber-400 font-mono shrink-0">
                  🪙 {coinsByLevel[SECRET_LEVEL_ID].collected}/{coinsByLevel[SECRET_LEVEL_ID].total}
                </span>
              )}
            </div>
          </button>
        ) : (
          <div className="w-full rounded-2xl p-5 select-none"
            style={{ background: "rgba(0,0,0,0.4)", border: "2px dashed rgba(255,255,255,0.08)" }}>
            <div className="flex items-center gap-4">
              <div className="text-4xl opacity-30">🔒</div>
              <div>
                <h2 className="text-slate-500 font-black text-xl">Secret Level</h2>
                <p className="text-slate-600 text-sm mt-0.5">Collect every coin in all 5 levels to unlock</p>
                <div className="mt-2 flex gap-2 flex-wrap">
                  {MAIN_LEVEL_IDS.map((id) => {
                    const p = coinsByLevel[id];
                    const full = p && p.total > 0 && p.collected >= p.total;
                    return (
                      <div key={id} className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full"
                        style={{
                          background: full ? "#fbbf2422" : "rgba(255,255,255,0.04)",
                          color: full ? "#fbbf24" : "#475569",
                          border: `1px solid ${full ? "#fbbf2444" : "rgba(255,255,255,0.06)"}`,
                        }}>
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

      {/* color customizer */}
      <div className="mt-6 px-6 w-full max-w-3xl">
        <ColorCustomizer
          customColors={customColors}
          activeSkinId={activeSkinId}
          onChangeColors={onChangeColors}
        />
      </div>

      {/* leaderboard */}
      {hasAnyTime && (
        <div className="mt-4 px-6 w-full max-w-3xl">
          <button
            onClick={() => setShowLeaderboard((v) => !v)}
            className="w-full flex items-center justify-between px-5 py-3 rounded-xl transition-all duration-200 hover:bg-white/5 focus:outline-none"
            style={{ border: "1px solid rgba(255,255,255,0.08)", background: "rgba(0,0,0,0.25)" }}
          >
            <span className="text-white font-bold flex items-center gap-2">
              🏆 <span>Leaderboard</span>
            </span>
            <span className="text-slate-400 text-sm">{showLeaderboard ? "▲ Hide" : "▼ Show"}</span>
          </button>

          {showLeaderboard && (
            <div
              className="mt-2 rounded-xl overflow-hidden"
              style={{ border: "1px solid rgba(255,255,255,0.08)", background: "rgba(0,0,0,0.4)" }}
            >
              <div className="px-5 py-2 text-xs text-slate-500 uppercase tracking-widest border-b border-white/5 grid grid-cols-[2rem_1fr_auto_auto] gap-3">
                <span>#</span><span>Level</span><span className="text-right">Best Time</span><span className="text-right">Coins</span>
              </div>
              {leaderboardRows.map((row, i) => {
                const theme = THEMES[row.level.id];
                const coinInfo = coinsByLevel[row.level.id];
                const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `${i + 1}.`;
                return (
                  <div
                    key={row.level.id}
                    className="px-5 py-3 grid grid-cols-[2rem_1fr_auto_auto] gap-3 items-center border-b border-white/5 last:border-0"
                    style={{ background: i === 0 ? "rgba(251,191,36,0.05)" : "transparent" }}
                  >
                    <span className="text-base leading-none">{medal}</span>
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xs font-bold px-1.5 py-0.5 rounded"
                        style={{ background: `${theme.cardAccent}22`, color: theme.cardAccent }}>
                        Lv{row.level.id}
                      </span>
                      <span className="text-white text-sm truncate">{row.level.name}</span>
                      {row.level.id === SECRET_LEVEL_ID && (
                        <span className="text-xs" style={{ color: "#e879f9" }}>✦</span>
                      )}
                    </div>
                    <span className="font-mono text-sm tabular-nums" style={{ color: i === 0 ? "#fbbf24" : "#94a3b8" }}>
                      {formatTime(row.time)}
                    </span>
                    <span className="font-mono text-xs text-slate-500 text-right">
                      {coinInfo ? `${coinInfo.collected}/${coinInfo.total}` : "—"}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <p className="mt-8 text-slate-600 text-xs select-none">
        Arrow keys / WASD to move · Space to jump
      </p>
    </div>
  );
}
