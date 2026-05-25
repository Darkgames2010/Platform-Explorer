import { useEffect, useRef, useState } from "react";
import { LEVELS, THEMES, MAIN_LEVEL_IDS, SECRET_LEVEL_ID, ABYSS_LEVEL_ID, TUTORIAL_LEVEL_ID, VOID_BOSS_LEVEL_ID } from "@/game/levels";
import { CUSTOM_SKIN_ID } from "@/game/skins";
import type { CustomColors, Skin } from "@/game/skins";
import { drawPlayerSkin } from "@/game/costumes";
import { ABILITIES } from "@/game/abilities";
import type { AbilityId } from "@/game/abilities";
import SaveSlotPicker from "@/pages/SaveSlotPicker";
import { NUM_SLOTS } from "@/game/saveSlots";
import { setMusicVolume } from "@/game/music";
import { setSfxVolume } from "@/game/sfx";
import type { Difficulty } from "@/game/difficulty";

const _CUSTOM_SKIN_ID = CUSTOM_SKIN_ID;

interface Props {
  onSelectLevel: (levelId: number) => void;
  onOpenStore: () => void;
  onOpenAchievements: () => void;
  completedLevels: Set<number>;
  coinsByLevel: Record<number, { collected: number; total: number }>;
  bestTimesByLevel: Record<number, number>;
  secretUnlocked: boolean;
  wallet: number;
  activeSkinId: string;
  customColors: CustomColors;
  onChangeColors: (colors: CustomColors) => void;
  activeSkin: Skin;
  activeAbility: AbilityId;
  onChangeAbility: (id: AbilityId) => void;
  activeSlot: number;
  onSwitchSlot: (slot: number) => void;
  onResetSlot: (slot: number) => void;
  playerName: string;
  onUnlockAll: () => void;
  difficulty: Difficulty;
  onChangeDifficulty: (d: Difficulty) => void;
}

function AbilityModal({
  activeAbility,
  onChangeAbility,
  onClose,
}: {
  activeAbility: AbilityId;
  onChangeAbility: (id: AbilityId) => void;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.75)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="w-full max-w-md rounded-2xl p-6"
        style={{
          background: "linear-gradient(135deg, #1e1b4b 0%, #0f0e17 100%)",
          border: "1px solid rgba(99,102,241,0.3)",
          boxShadow: "0 0 40px rgba(99,102,241,0.2)",
        }}
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-white font-black text-lg">🎮 Ability</h2>
            <p className="text-slate-500 text-xs mt-0.5">Choose your special ability before playing</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white text-xl leading-none transition w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/10"
          >
            ✕
          </button>
        </div>

        <div className="flex flex-col gap-3">
          {ABILITIES.map((ab) => {
            const active = activeAbility === ab.id;
            return (
              <button
                key={ab.id}
                onClick={() => { onChangeAbility(ab.id); }}
                className="w-full text-left rounded-xl p-4 transition-all duration-150 hover:scale-[1.02] active:scale-[0.98] focus:outline-none relative"
                style={{
                  background: active
                    ? `linear-gradient(135deg, ${ab.color}22 0%, ${ab.color}0a 100%)`
                    : "rgba(255,255,255,0.03)",
                  border: `2px solid ${active ? ab.color + "77" : "rgba(255,255,255,0.07)"}`,
                  boxShadow: active ? `0 0 18px ${ab.color}33` : "none",
                }}
              >
                <div className="flex items-center gap-3">
                  <span className="text-3xl leading-none">{ab.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-bold text-white text-sm">{ab.name}</span>
                      {active && (
                        <span
                          className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                          style={{ background: `${ab.color}22`, color: ab.color, border: `1px solid ${ab.color}44` }}
                        >
                          ACTIVE
                        </span>
                      )}
                    </div>
                    <p className="text-slate-400 text-xs leading-snug">{ab.description}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span
                      className="text-[10px] font-mono px-2 py-1 rounded-lg"
                      style={{ background: "rgba(255,255,255,0.06)", color: "#94a3b8" }}
                    >
                      {ab.keybind}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <p className="text-slate-600 text-xs mt-4 text-center">
          Your selection is saved automatically
        </p>
      </div>
    </div>
  );
}

const DIFFICULTY_LABELS = ["", "Easy", "Moderate", "Hard", "Very Hard", "Expert"];
const DIFFICULTY_COLORS = ["", "#4ade80", "#38bdf8", "#a78bfa", "#f87171", "#fbbf24"];

const tutorialLevel = LEVELS.find((l) => l.id === TUTORIAL_LEVEL_ID)!;
const mainLevels = LEVELS.filter((l) => MAIN_LEVEL_IDS.includes(l.id));
const secretLevel = LEVELS.find((l) => l.id === SECRET_LEVEL_ID)!;
const abyssLevel = LEVELS.find((l) => l.id === ABYSS_LEVEL_ID)!;
const voidBossLevel = LEVELS.find((l) => l.id === VOID_BOSS_LEVEL_ID)!;
const allLevels = [...mainLevels, secretLevel, abyssLevel, voidBossLevel];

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
      ctx.strokeStyle = grad; ctx.lineWidth = 3;
      ctx.strokeRect(1.5, 1.5, w - 3, h - 3);
      t += 0.015;
      rafRef.current = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(rafRef.current);
  }, [active]);
  if (!active) return null;
  return (
    <canvas ref={canvasRef} width={600} height={200}
      className="absolute inset-0 w-full h-full rounded-2xl pointer-events-none" />
  );
}

// Mini live preview canvas for the color picker modal
function PlayerPreview({ skin }: { skin: Skin }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const PW = 36, PH = 48;
  const CW = 90, CH = 110;
  const SCALE = 1.6;
  const TX = (CW - PW * SCALE) / 2;
  const TY = 24;
  const rafRef = useRef<number>(0);

  useEffect(() => {
    let t = 0;
    const draw = () => {
      const canvas = ref.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, CW, CH);
      ctx.save();
      ctx.translate(TX, TY);
      ctx.scale(SCALE, SCALE);
      drawPlayerSkin(ctx, 0, 0, PW, PH, true, false, t, skin);
      ctx.restore();
      t += 0.016;
      rafRef.current = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(rafRef.current);
  }, [skin, TX, TY, SCALE, PW, PH, CW, CH]);

  return <canvas ref={ref} width={CW} height={CH} style={{ imageRendering: "pixelated" }} />;
}

function ColorSwatch({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div className="flex items-center gap-3">
      <span className="text-slate-400 text-xs w-10 shrink-0">{label}</span>
      <button
        onClick={() => inputRef.current?.click()}
        className="w-8 h-8 rounded-lg border-2 border-white/20 shadow-md transition hover:scale-110 active:scale-95 shrink-0"
        style={{ background: value }}
        title={value}
      />
      <span className="text-slate-500 text-xs font-mono">{value.toUpperCase()}</span>
      <input ref={inputRef} type="color" value={value}
        onChange={(e) => onChange(e.target.value)} className="sr-only" />
    </div>
  );
}

function ColorModal({
  customColors, activeSkinId, activeSkin, onChangeColors, onClose,
}: {
  customColors: CustomColors;
  activeSkinId: string;
  activeSkin: Skin;
  onChangeColors: (c: CustomColors) => void;
  onClose: () => void;
}) {
  const [local, setLocal] = useState<CustomColors>(customColors);

  // Build a preview skin that reflects live local colors
  const previewSkin: Skin = {
    id: _CUSTOM_SKIN_ID,
    name: "Custom",
    description: "",
    price: 0,
    bodyColor: local.body,
    eyeColor: local.eye,
    pupilColor: local.pupil,
  };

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

  const isActive = activeSkinId === _CUSTOM_SKIN_ID;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.7)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="w-full max-w-sm rounded-2xl p-6"
        style={{ background: "linear-gradient(135deg, #1e1b4b 0%, #0f0e17 100%)", border: "1px solid rgba(99,102,241,0.3)", boxShadow: "0 0 40px rgba(99,102,241,0.2)" }}
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-white font-black text-lg">🎨 Custom Colors</h2>
            {isActive && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full mt-0.5 inline-block"
                style={{ background: "#22c55e22", color: "#4ade80", border: "1px solid #4ade8044" }}>
                ACTIVE SKIN
              </span>
            )}
          </div>
          <button onClick={onClose}
            className="text-slate-400 hover:text-white text-xl leading-none transition w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/10">
            ✕
          </button>
        </div>

        <div className="flex gap-5 items-center mb-5">
          {/* live preview */}
          <div className="shrink-0 rounded-xl flex items-center justify-center"
            style={{ width: 90, height: 110, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
            <PlayerPreview skin={previewSkin} />
          </div>

          {/* color pickers */}
          <div className="flex flex-col gap-3 flex-1">
            <ColorSwatch label="Body" value={local.body} onChange={(v) => handleChange("body", v)} />
            <ColorSwatch label="Eye" value={local.eye} onChange={(v) => handleChange("eye", v)} />
            <ColorSwatch label="Pupil" value={local.pupil} onChange={(v) => handleChange("pupil", v)} />
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-white/10">
          <p className="text-slate-600 text-xs">Applies instantly in-game</p>
          <button onClick={handleReset}
            className="text-xs text-slate-400 hover:text-white transition px-3 py-1.5 rounded-lg hover:bg-white/5">
            ↺ Reset
          </button>
        </div>
      </div>
    </div>
  );
}

const SLOT_ICONS = ["🟠", "🔵", "🟢"];

const DIFF_OPTIONS: { id: Difficulty; icon: string; label: string; color: string }[] = [
  { id: "normal",   icon: "🟢", label: "Normal",      color: "#4ade80" },
  { id: "hardcore", icon: "💀", label: "Hardcore",    color: "#f87171" },
  { id: "slow",     icon: "🐢", label: "Slow Motion", color: "#38bdf8" },
];

export default function MainMenu({
  onSelectLevel, onOpenStore, onOpenAchievements, completedLevels, coinsByLevel, bestTimesByLevel,
  secretUnlocked, wallet, activeSkinId, customColors, onChangeColors, activeSkin,
  activeAbility, onChangeAbility, activeSlot, onSwitchSlot, onResetSlot, playerName, onUnlockAll,
  difficulty, onChangeDifficulty,
}: Props) {
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showColorModal, setShowColorModal] = useState(false);
  const [showAbilityModal, setShowAbilityModal] = useState(false);
  const [showSlotPicker, setShowSlotPicker] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [unlockFlash, setUnlockFlash] = useState(false);
  const [volume, setVolume] = useState<number>(() => {
    const saved = localStorage.getItem("platformer_volume");
    return saved !== null ? parseFloat(saved) : 1.0;
  });

  useEffect(() => {
    setMusicVolume(volume);
    setSfxVolume(volume);
    localStorage.setItem("platformer_volume", String(volume));
  }, [volume]);

  // Secret keyboard sequence: type "unlock" on the main menu to grant everything
  useEffect(() => {
    const SECRET = "unlock";
    const buf: string[] = [];
    const handler = (e: KeyboardEvent) => {
      if (e.key.length !== 1) return;
      buf.push(e.key.toLowerCase());
      if (buf.length > SECRET.length) buf.shift();
      if (buf.join("") === SECRET) {
        onUnlockAll();
        setUnlockFlash(true);
        buf.length = 0;
        setTimeout(() => setUnlockFlash(false), 2800);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onUnlockAll]);

  const abilityDef = ABILITIES.find((a) => a.id === activeAbility)!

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
      className="min-h-screen flex flex-col items-center py-10 overflow-y-auto"
      style={{ background: "linear-gradient(160deg, #0f0e17 0%, #1a1a2e 100%)" }}
    >
      {/* Unlock-all toast */}
      {unlockFlash && (
        <div
          className="fixed top-6 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-2xl flex items-center gap-3 select-none"
          style={{
            background: "linear-gradient(135deg, #e0f9ff22 0%, #0a0015cc 100%)",
            border: "1.5px solid #e0f9ffaa",
            boxShadow: "0 0 40px #e0f9ff55, 0 4px 32px rgba(0,0,0,0.8)",
            backdropFilter: "blur(12px)",
            animation: "fadeInDown 0.3s ease",
          }}
        >
          <span className="text-2xl" style={{ filter: "drop-shadow(0 0 8px #e0f9ff)" }}>⚪</span>
          <div>
            <p className="text-white font-black text-sm tracking-wide">All unlocked!</p>
            <p className="text-slate-400 text-xs">All levels, coins, achievements &amp; White Hole skin</p>
          </div>
        </div>
      )}
      {showColorModal && (
        <ColorModal
          customColors={customColors}
          activeSkinId={activeSkinId}
          activeSkin={activeSkin}
          onChangeColors={onChangeColors}
          onClose={() => setShowColorModal(false)}
        />
      )}
      {showAbilityModal && (
        <AbilityModal
          activeAbility={activeAbility}
          onChangeAbility={onChangeAbility}
          onClose={() => setShowAbilityModal(false)}
        />
      )}
      {showSlotPicker && (
        <SaveSlotPicker
          onSwitch={onSwitchSlot}
          onReset={onResetSlot}
          onClose={() => setShowSlotPicker(false)}
        />
      )}
      {showSettingsModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.78)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowSettingsModal(false); }}
        >
          <div
            className="w-full max-w-sm rounded-2xl p-6"
            style={{
              background: "linear-gradient(135deg, #0f0e17 0%, #1a1a2e 100%)",
              border: "1px solid rgba(255,255,255,0.1)",
              boxShadow: "0 0 50px rgba(0,0,0,0.8)",
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-white font-black text-lg tracking-tight">⚙️ Settings</h2>
                <p className="text-slate-500 text-xs mt-0.5">Game options &amp; tools</p>
              </div>
              <button
                onClick={() => setShowSettingsModal(false)}
                className="text-slate-400 hover:text-white text-xl leading-none transition w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/10"
              >✕</button>
            </div>

            {/* Volume slider */}
            <div className="rounded-xl p-4 mb-4" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
              <div className="flex items-center justify-between mb-3">
                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Volume</p>
                <span className="text-slate-300 text-xs font-mono tabular-nums">{Math.round(volume * 100)}%</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-base">🔇</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(volume * 100)}
                  onChange={(e) => setVolume(Number(e.target.value) / 100)}
                  className="flex-1 h-2 rounded-full appearance-none cursor-pointer"
                  style={{
                    accentColor: "#a78bfa",
                    background: `linear-gradient(to right, #a78bfa ${Math.round(volume * 100)}%, rgba(255,255,255,0.1) ${Math.round(volume * 100)}%)`,
                  }}
                />
                <span className="text-base">🔊</span>
              </div>
            </div>

            {/* Difficulty picker */}
            <div className="rounded-xl p-4 mb-4" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-3">Difficulty</p>
              <div className="flex gap-2">
                {DIFF_OPTIONS.map((opt) => {
                  const active = difficulty === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => onChangeDifficulty(opt.id)}
                      className="flex-1 py-2 rounded-lg text-xs font-bold transition-all hover:scale-105 active:scale-95"
                      style={{
                        background: active ? `${opt.color}18` : "rgba(255,255,255,0.04)",
                        border: `1.5px solid ${active ? opt.color : "rgba(255,255,255,0.1)"}`,
                        color: active ? opt.color : "#64748b",
                        boxShadow: active ? `0 0 10px ${opt.color}22` : "none",
                      }}
                    >
                      <span className="block text-base mb-0.5">{opt.icon}</span>
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Controls reference */}
            <div className="rounded-xl p-4 mb-4" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-3">Controls</p>
              <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-xs">
                {[
                  ["Move", "← → / A D"],
                  ["Jump", "↑ / W / Space"],
                  ["Wall jump", "Jump near wall"],
                  ["Ability", "Shift / E"],
                  ["Skin ability", "Z"],
                  ["Menu", "Esc"],
                ].map(([action, key]) => (
                  <div key={action} className="contents">
                    <span className="text-slate-500">{action}</span>
                    <span className="text-slate-300 font-mono">{key}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Unlock all */}
            <button
              onClick={() => {
                onUnlockAll();
                setUnlockFlash(true);
                setTimeout(() => setUnlockFlash(false), 2800);
                setShowSettingsModal(false);
              }}
              className="w-full py-3 rounded-xl font-bold text-sm transition-all hover:scale-[1.02] active:scale-95"
              style={{
                background: "linear-gradient(135deg, rgba(224,249,255,0.08) 0%, rgba(10,0,30,0.6) 100%)",
                border: "1px solid rgba(224,249,255,0.2)",
                color: "#e0f9ff",
              }}
            >
              ⚪ Unlock Everything
            </button>
          </div>
        </div>
      )}

      <div className="mb-8 text-center select-none">
        <h1 className="text-5xl font-black tracking-tight text-white drop-shadow-lg">
          🟠 Platformer
        </h1>
        <p className="mt-2 text-slate-400 text-sm tracking-widest uppercase">Select a Level</p>
      </div>

      {/* top bar */}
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
          style={{ background: "rgba(168,85,247,0.12)", border: "1px solid rgba(168,85,247,0.3)", color: "#c084fc" }}
        >
          🛒 Store
        </button>
        <button
          onClick={onOpenAchievements}
          className="flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all hover:scale-105 active:scale-95"
          style={{ background: "rgba(234,179,8,0.1)", border: "1px solid rgba(234,179,8,0.28)", color: "#facc15" }}
        >
          🏆 Achievements
        </button>
        <button
          onClick={() => setShowColorModal(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all hover:scale-105 active:scale-95 relative"
          style={{
            background: activeSkinId === _CUSTOM_SKIN_ID ? "rgba(99,102,241,0.2)" : "rgba(99,102,241,0.1)",
            border: `1px solid ${activeSkinId === _CUSTOM_SKIN_ID ? "rgba(99,102,241,0.5)" : "rgba(99,102,241,0.25)"}`,
            color: "#818cf8",
          }}
        >
          🎨 Colors
          {activeSkinId === _CUSTOM_SKIN_ID && (
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-indigo-400 border border-[#0f0e17]" />
          )}
        </button>
        <button
          onClick={() => setShowAbilityModal(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all hover:scale-105 active:scale-95 relative"
          style={{
            background: `${abilityDef.color}18`,
            border: `1px solid ${abilityDef.color}44`,
            color: abilityDef.color,
          }}
        >
          {abilityDef.icon} {abilityDef.name}
        </button>
        <button
          onClick={() => setShowSlotPicker(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all hover:scale-105 active:scale-95 relative ml-auto"
          style={{
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.1)",
            color: "#94a3b8",
          }}
          title={`Save file ${activeSlot + 1} of ${NUM_SLOTS}`}
        >
          {SLOT_ICONS[activeSlot]} File {activeSlot + 1}
        </button>
        <button
          onClick={() => setShowSettingsModal(true)}
          className="flex items-center justify-center w-10 h-10 rounded-xl transition-all hover:scale-110 active:scale-95"
          style={{
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.12)",
            color: "#94a3b8",
            fontSize: 18,
          }}
          title="Settings"
        >
          ⚙️
        </button>
      </div>

      {/* tutorial card */}
      <div className="px-6 w-full max-w-3xl mb-3">
        <button
          onClick={() => onSelectLevel(TUTORIAL_LEVEL_ID)}
          className="relative w-full rounded-2xl p-4 text-left transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] focus:outline-none overflow-hidden"
          style={{
            background: "linear-gradient(135deg, #0b2212 0%, #0e2a18 60%, rgba(0,0,0,0.5) 100%)",
            border: `2px solid ${completedLevels.has(TUTORIAL_LEVEL_ID) ? "#4ade8088" : "#4ade8033"}`,
            boxShadow: completedLevels.has(TUTORIAL_LEVEL_ID)
              ? "0 0 24px #4ade8044, 0 4px 20px rgba(0,0,0,0.4)"
              : "0 4px 20px rgba(0,0,0,0.4)",
          }}
        >
          <div className="flex items-center gap-4">
            <div className="text-3xl select-none" style={{ filter: "drop-shadow(0 0 8px #4ade80)" }}>📋</div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-0.5">
                <h2 className="text-white font-black text-base">{tutorialLevel.name}</h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                  style={{ background: "#4ade8022", color: "#4ade80", border: "1px solid #4ade8044" }}>
                  START HERE
                </span>
                {completedLevels.has(TUTORIAL_LEVEL_ID) && (
                  <span className="text-lg" style={{ filter: "drop-shadow(0 0 6px #fbbf24)" }}>⭐</span>
                )}
              </div>
              <p className="text-slate-400 text-xs">{tutorialLevel.subtitle}</p>
            </div>
            <div className="shrink-0 flex flex-col items-end gap-1">
              {coinsByLevel[TUTORIAL_LEVEL_ID] && (
                <span className="text-xs text-amber-400 font-mono">🪙 {coinsByLevel[TUTORIAL_LEVEL_ID].collected}/{coinsByLevel[TUTORIAL_LEVEL_ID].total}</span>
              )}
              {bestTimesByLevel[TUTORIAL_LEVEL_ID] !== undefined && (
                <span className="text-xs font-mono" style={{ color: "#4ade80" }}>⏱ {formatTime(bestTimesByLevel[TUTORIAL_LEVEL_ID])}</span>
              )}
            </div>
          </div>
        </button>
      </div>

      {/* level cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 px-6 w-full max-w-3xl">
        {mainLevels.map((level, idx) => {
          const theme = THEMES[level.id];
          const done = completedLevels.has(level.id);
          const coinInfo = coinsByLevel[level.id];
          const bestTime = bestTimesByLevel[level.id];
          const diffColor = DIFFICULTY_COLORS[level.difficulty];

          // Level 1 requires tutorial; each subsequent level requires the previous
          const prerequisiteId = idx === 0 ? TUTORIAL_LEVEL_ID : mainLevels[idx - 1].id;
          const locked = !completedLevels.has(prerequisiteId);
          const prereqName = idx === 0 ? "Tutorial Zone" : `Level ${prerequisiteId}`;

          if (locked) {
            return (
              <div
                key={level.id}
                className="relative rounded-2xl p-5 select-none"
                style={{
                  background: "rgba(0,0,0,0.35)",
                  border: "2px dashed rgba(255,255,255,0.07)",
                }}
              >
                <div className="flex items-start justify-between mb-3">
                  <span className="text-3xl font-black opacity-20" style={{ color: theme.cardAccent }}>
                    {level.id}
                  </span>
                  <span className="text-2xl opacity-30">🔒</span>
                </div>
                <h2 className="text-slate-600 font-bold text-lg leading-tight">{level.name}</h2>
                <p className="text-slate-700 text-xs mt-1 italic">Complete {prereqName} first</p>
                <div className="mt-4">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full"
                    style={{ background: "rgba(255,255,255,0.04)", color: "#334155", border: "1px solid rgba(255,255,255,0.06)" }}>
                    {DIFFICULTY_LABELS[level.difficulty]}
                  </span>
                </div>
              </div>
            );
          }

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
                {coinInfo && <span className="text-xs text-amber-400 font-mono">🪙 {coinInfo.collected}/{coinInfo.total}</span>}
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

      {/* abyss level */}
      <div className="mt-4 px-6 w-full max-w-3xl">
        {completedLevels.has(SECRET_LEVEL_ID) ? (
          <button
            onClick={() => onSelectLevel(ABYSS_LEVEL_ID)}
            className="relative w-full rounded-2xl p-5 text-left transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] focus:outline-none overflow-hidden"
            style={{
              background: "linear-gradient(135deg, #000000 0%, #05000f 60%, #0a0015 100%)",
              border: "2px solid #5b21b666",
              boxShadow: "0 0 40px #7c3aed44, 0 4px 32px rgba(0,0,0,0.9)",
            }}
          >
            <div className="relative z-10 flex items-center gap-5">
              <div className="text-4xl select-none" style={{ filter: "drop-shadow(0 0 14px #7c3aed)" }}>🕳️</div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <h2 className="text-white font-black text-xl" style={{ textShadow: "0 0 16px #7c3aed, 0 0 32px #5b21b6" }}>
                    {abyssLevel.name}
                  </h2>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full"
                    style={{ background: "#7c3aed22", color: "#a78bfa", border: "1px solid #7c3aed44" }}>
                    ABYSS
                  </span>
                  {completedLevels.has(ABYSS_LEVEL_ID) && (
                    <span className="text-xl" style={{ filter: "drop-shadow(0 0 8px #a78bfa)" }}>⭐</span>
                  )}
                </div>
                <p className="text-slate-500 text-sm">{abyssLevel.subtitle}</p>
                {bestTimesByLevel[ABYSS_LEVEL_ID] !== undefined && (
                  <p className="text-xs font-mono mt-1" style={{ color: "#a78bfa" }}>
                    ⏱ {formatTime(bestTimesByLevel[ABYSS_LEVEL_ID])} best
                  </p>
                )}
              </div>
              {coinsByLevel[ABYSS_LEVEL_ID] && (
                <span className="text-sm text-amber-400 font-mono shrink-0">
                  🪙 {coinsByLevel[ABYSS_LEVEL_ID].collected}/{coinsByLevel[ABYSS_LEVEL_ID].total}
                </span>
              )}
              <div className="shrink-0 flex flex-col items-end gap-1">
                {"★★★★★".split("").map((s, i) => (
                  <span key={i} className="text-xs leading-none" style={{ color: "#7c3aed", opacity: i < 5 ? 1 : 0.2 }}>{s}</span>
                )).reverse()}
              </div>
            </div>
          </button>
        ) : (
          <div className="w-full rounded-2xl p-5 select-none"
            style={{ background: "rgba(0,0,0,0.4)", border: "2px dashed rgba(255,255,255,0.08)" }}>
            <div className="flex items-center gap-4">
              <div className="text-4xl opacity-30">🔒</div>
              <div>
                <h2 className="text-slate-500 font-black text-xl">The Abyss</h2>
                <p className="text-slate-600 text-sm mt-0.5">Complete the Secret Level to unlock</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* void boss level — unlocks when Abyss is cleared */}
      <div className="mt-4 px-6 w-full max-w-3xl">
        {completedLevels.has(ABYSS_LEVEL_ID) ? (
          <button
            onClick={() => onSelectLevel(VOID_BOSS_LEVEL_ID)}
            className="relative w-full rounded-2xl p-5 text-left transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] focus:outline-none overflow-hidden"
            style={{
              background: "linear-gradient(135deg, #02000a 0%, #0a0014 60%, #0b001a 100%)",
              border: "2px solid #a78bfa66",
              boxShadow: "0 0 48px #dc262633, 0 4px 32px rgba(0,0,0,0.95)",
            }}
          >
            <div className="relative z-10 flex items-center gap-5">
              <div className="text-4xl select-none" style={{ filter: "drop-shadow(0 0 14px #dc2626)" }}>💀</div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <h2 className="text-white font-black text-xl" style={{ textShadow: "0 0 16px #a78bfa, 0 0 32px #dc2626" }}>
                    {voidBossLevel.name}
                  </h2>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full"
                    style={{ background: "#dc262622", color: "#fca5a5", border: "1px solid #dc262644" }}>
                    BOSS
                  </span>
                </div>
                <p className="text-slate-500 text-sm">{voidBossLevel.subtitle}</p>
              </div>
              <div className="shrink-0 flex flex-col items-end gap-1">
                {"★★★★★".split("").map((s, i) => (
                  <span key={i} className="text-xs leading-none" style={{ color: "#dc2626", opacity: i < 5 ? 1 : 0.2 }}>{s}</span>
                )).reverse()}
              </div>
            </div>
          </button>
        ) : (
          <div className="w-full rounded-2xl p-5 select-none"
            style={{ background: "rgba(0,0,0,0.4)", border: "2px dashed rgba(255,255,255,0.08)" }}>
            <div className="flex items-center gap-4">
              <div className="text-4xl opacity-30">🔒</div>
              <div>
                <h2 className="text-slate-500 font-black text-xl">Void Castle</h2>
                <p className="text-slate-600 text-sm mt-0.5">Clear the Abyss to face what lies beyond</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* leaderboard */}
      {hasAnyTime && (
        <div className="mt-6 px-6 w-full max-w-3xl">
          <button
            onClick={() => setShowLeaderboard((v) => !v)}
            className="w-full flex items-center justify-between px-5 py-3 rounded-xl transition-all duration-200 hover:bg-white/5 focus:outline-none"
            style={{ border: "1px solid rgba(255,255,255,0.08)", background: "rgba(0,0,0,0.25)" }}
          >
            <span className="text-white font-bold flex items-center gap-2">
              🏆 <span>Leaderboard</span>
              {playerName !== "" && (
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full"
                  style={{ background: "rgba(99,102,241,0.18)", color: "#a5b4fc", border: "1px solid rgba(99,102,241,0.3)" }}>
                  👤 {playerName}
                </span>
              )}
            </span>
            <span className="text-slate-400 text-sm">{showLeaderboard ? "▲ Hide" : "▼ Show"}</span>
          </button>
          {showLeaderboard && (
            <div className="mt-2 rounded-xl overflow-hidden"
              style={{ border: "1px solid rgba(255,255,255,0.08)", background: "rgba(0,0,0,0.4)" }}>
              <div className="px-5 py-2 text-xs text-slate-500 uppercase tracking-widest border-b border-white/5 grid grid-cols-[2rem_1fr_auto_auto] gap-3">
                <span>#</span><span>Level</span><span className="text-right">Best Time</span><span className="text-right">Coins</span>
              </div>
              {leaderboardRows.map((row, i) => {
                const theme = THEMES[row.level.id];
                const coinInfo = coinsByLevel[row.level.id];
                const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `${i + 1}.`;
                return (
                  <div key={row.level.id}
                    className="px-5 py-3 grid grid-cols-[2rem_1fr_auto_auto] gap-3 items-center border-b border-white/5 last:border-0"
                    style={{ background: i === 0 ? "rgba(251,191,36,0.05)" : "transparent" }}>
                    <span className="text-base leading-none">{medal}</span>
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xs font-bold px-1.5 py-0.5 rounded"
                        style={{ background: `${theme.cardAccent}22`, color: theme.cardAccent }}>
                        Lv{row.level.id}
                      </span>
                      <span className="text-white text-sm truncate">{row.level.name}</span>
                      {row.level.id === SECRET_LEVEL_ID && <span className="text-xs" style={{ color: "#e879f9" }}>✦</span>}
                      {row.level.id === ABYSS_LEVEL_ID && <span className="text-xs" style={{ color: "#a78bfa" }}>◆</span>}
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
