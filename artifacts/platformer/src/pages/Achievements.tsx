import { useMemo } from "react";
import {
  ACHIEVEMENTS, isAchievementUnlocked, computeAchievementCoins,
} from "@/game/achievements";
import type { Achievement, AchievementCategory, AchievementContext } from "@/game/achievements";

interface Props {
  onBack: () => void;
  ctx: AchievementContext;
  claimed: string[];
  onClaim: (id: string) => void;
}

const CATEGORY_META: Record<AchievementCategory, { label: string; color: string; glow: string; bg: string }> = {
  completion: { label: "Level Completion", color: "#4ade80", glow: "rgba(74,222,128,0.18)", bg: "rgba(74,222,128,0.06)" },
  coins:      { label: "Coin Collection",  color: "#fbbf24", glow: "rgba(251,191,36,0.18)", bg: "rgba(251,191,36,0.06)" },
  speed:      { label: "Speed Runs",       color: "#38bdf8", glow: "rgba(56,189,248,0.18)", bg: "rgba(56,189,248,0.06)" },
  secret:     { label: "Secrets",          color: "#cc00ff", glow: "rgba(204,0,255,0.22)",  bg: "rgba(180,0,255,0.07)"  },
};

const CATEGORY_ORDER: AchievementCategory[] = ["completion", "coins", "speed", "secret"];

function AchCard({
  ach, unlocked, claimed, onClaim,
}: {
  ach: Achievement; unlocked: boolean; claimed: boolean; onClaim: () => void;
}) {
  const meta = CATEGORY_META[ach.category];
  const state = claimed ? "claimed" : unlocked ? "unlocked" : "locked";

  return (
    <div
      className="rounded-2xl p-4 flex items-center gap-4 transition-all duration-200"
      style={{
        background: state === "claimed"
          ? `linear-gradient(120deg, ${meta.bg}, rgba(0,0,0,0.4))`
          : state === "unlocked"
          ? `linear-gradient(120deg, ${meta.glow}, rgba(0,0,0,0.45))`
          : "rgba(0,0,0,0.3)",
        border: `1.5px solid ${
          state === "claimed" ? meta.color + "40" :
          state === "unlocked" ? meta.color + "70" :
          "rgba(255,255,255,0.06)"
        }`,
        opacity: state === "locked" ? 0.55 : 1,
        boxShadow: state === "unlocked" ? `0 0 20px ${meta.color}22` : "none",
      }}
    >
      {/* Icon */}
      <div
        className="flex items-center justify-center shrink-0 rounded-xl text-2xl"
        style={{
          width: 52, height: 52,
          background: state === "locked" ? "rgba(255,255,255,0.04)" : meta.bg,
          border: `1px solid ${state === "locked" ? "rgba(255,255,255,0.08)" : meta.color + "33"}`,
          filter: state === "locked" ? "grayscale(1)" : "none",
        }}
      >
        {state === "locked" ? "🔒" : ach.icon}
      </div>

      {/* Text */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className="font-bold text-sm"
            style={{ color: state === "locked" ? "#4b5563" : "#f1f5f9" }}
          >
            {ach.name}
          </span>
          {state === "claimed" && (
            <span
              className="text-[10px] font-black px-1.5 py-0.5 rounded-full"
              style={{ background: meta.color + "22", color: meta.color, border: `1px solid ${meta.color}44` }}
            >
              ✓ CLAIMED
            </span>
          )}
        </div>
        <p className="text-xs mt-0.5" style={{ color: state === "locked" ? "#374151" : "#64748b" }}>
          {ach.description}
        </p>
      </div>

      {/* Reward + action */}
      <div className="shrink-0 flex flex-col items-end gap-2">
        <div
          className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-black"
          style={{
            background: state === "locked" ? "rgba(0,0,0,0.2)" : "rgba(251,191,36,0.1)",
            color: state === "locked" ? "#374151" : "#fbbf24",
            border: `1px solid ${state === "locked" ? "rgba(255,255,255,0.04)" : "rgba(251,191,36,0.25)"}`,
          }}
        >
          🪙 {ach.reward}
        </div>

        {state === "unlocked" && (
          <button
            onClick={onClaim}
            className="px-3 py-1.5 rounded-xl text-xs font-black transition-all hover:scale-105 active:scale-95"
            style={{
              background: `linear-gradient(120deg, ${meta.color}33, ${meta.color}18)`,
              color: meta.color,
              border: `1px solid ${meta.color}55`,
              boxShadow: `0 0 12px ${meta.color}22`,
            }}
          >
            Claim!
          </button>
        )}
        {state === "claimed" && (
          <span className="text-[10px] text-slate-600">collected</span>
        )}
        {state === "locked" && (
          <span className="text-[10px] text-slate-700">locked</span>
        )}
      </div>
    </div>
  );
}

export default function Achievements({ onBack, ctx, claimed, onClaim }: Props) {
  const claimedSet = new Set(claimed);
  const totalReward = ACHIEVEMENTS.reduce((s, a) => s + a.reward, 0);
  const earnedCoins = computeAchievementCoins(claimed);
  const unclaimedUnlocked = ACHIEVEMENTS.filter(
    (a) => isAchievementUnlocked(a.id, ctx) && !claimedSet.has(a.id)
  );

  const byCategory = useMemo(() => {
    const map: Record<AchievementCategory, Achievement[]> = {
      completion: [], coins: [], speed: [], secret: [],
    };
    for (const a of ACHIEVEMENTS) map[a.category].push(a);
    return map;
  }, []);

  return (
    <div
      className="min-h-screen flex flex-col items-center py-10"
      style={{ background: "linear-gradient(160deg, #0f0e17 0%, #1a1a2e 100%)" }}
    >
      <div className="w-full max-w-2xl px-6 mb-8">
        <button
          onClick={onBack}
          className="text-slate-400 hover:text-white text-sm transition-colors mb-5 flex items-center gap-1"
        >
          ← Back to Menu
        </button>

        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-white">🏆 Achievements</h1>
            <p className="text-slate-500 text-sm mt-1">Complete challenges to earn bonus coins</p>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <div
              className="flex items-center gap-2 px-4 py-2 rounded-xl"
              style={{ background: "rgba(251,191,36,0.08)", border: "1px solid rgba(251,191,36,0.2)" }}
            >
              <span>🪙</span>
              <span className="font-black text-amber-400">{earnedCoins}</span>
              <span className="text-amber-700 text-xs">/ {totalReward} earned</span>
            </div>
            <div className="text-xs text-slate-600">
              {claimed.length} / {ACHIEVEMENTS.length} claimed
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-4">
          <div className="h-2 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${(claimed.length / ACHIEVEMENTS.length) * 100}%`,
                background: "linear-gradient(90deg, #a855f7, #ec4899)",
              }}
            />
          </div>
        </div>

        {/* Ready-to-claim banner */}
        {unclaimedUnlocked.length > 0 && (
          <div
            className="mt-4 px-4 py-3 rounded-xl flex items-center gap-3"
            style={{ background: "rgba(251,191,36,0.08)", border: "1px solid rgba(251,191,36,0.3)" }}
          >
            <span className="text-xl">✨</span>
            <div>
              <div className="text-amber-400 font-bold text-sm">
                {unclaimedUnlocked.length} achievement{unclaimedUnlocked.length > 1 ? "s" : ""} ready to claim!
              </div>
              <div className="text-amber-700 text-xs">
                +{unclaimedUnlocked.reduce((s, a) => s + a.reward, 0)} coins waiting
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Categories */}
      <div className="w-full max-w-2xl px-6 flex flex-col gap-8">
        {CATEGORY_ORDER.map((cat) => {
          const meta = CATEGORY_META[cat];
          const achs = byCategory[cat];
          const catClaimed = achs.filter((a) => claimedSet.has(a.id)).length;

          return (
            <div key={cat}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-black text-base" style={{ color: meta.color }}>
                  {meta.label}
                </h2>
                <span className="text-xs" style={{ color: meta.color + "88" }}>
                  {catClaimed}/{achs.length}
                </span>
              </div>
              <div className="flex flex-col gap-2.5">
                {achs.map((a) => (
                  <AchCard
                    key={a.id}
                    ach={a}
                    unlocked={isAchievementUnlocked(a.id, ctx)}
                    claimed={claimedSet.has(a.id)}
                    onClaim={() => onClaim(a.id)}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-12 text-slate-700 text-xs select-none">
        Claimed coins are added to your wallet and can be spent in the store
      </p>
    </div>
  );
}
