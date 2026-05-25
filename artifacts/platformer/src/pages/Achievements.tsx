import { useMemo } from "react";
import {
  ACHIEVEMENTS, isAchievementUnlocked, computeAchievementCoins,
  RARITY_META, RARITY_ORDER,
} from "@/game/achievements";
import type {
  Achievement, AchievementCategory, AchievementContext, AchievementRarity,
} from "@/game/achievements";

interface Props {
  onBack: () => void;
  ctx: AchievementContext;
  claimed: string[];
  onClaim: (id: string) => void;
}

const CATEGORY_META: Record<AchievementCategory, { label: string; color: string }> = {
  completion: { label: "Level Completion", color: "#4ade80" },
  coins:      { label: "Coin Collection",  color: "#fbbf24" },
  speed:      { label: "Speed Runs",       color: "#38bdf8" },
  secret:     { label: "Secrets & Bosses", color: "#cc00ff" },
};

const CATEGORY_ORDER: AchievementCategory[] = ["completion", "coins", "speed", "secret"];

function AchCard({
  ach, unlocked, claimed, onClaim,
}: {
  ach: Achievement; unlocked: boolean; claimed: boolean; onClaim: () => void;
}) {
  const rarity = RARITY_META[ach.rarity];
  const state = claimed ? "claimed" : unlocked ? "unlocked" : "locked";

  // Card border + glow are driven by rarity now, so legendary/mythic feel like a prize
  const borderColor =
    state === "locked"   ? "rgba(255,255,255,0.06)" :
    state === "claimed"  ? rarity.color + "55" :
    /* unlocked */         rarity.color;
  const shadow =
    state === "unlocked" ? `0 0 24px ${rarity.glow}, 0 0 2px ${rarity.color}` :
    state === "claimed"  ? `0 0 10px ${rarity.glow}` :
    "none";
  const bg =
    state === "locked"
      ? "rgba(0,0,0,0.35)"
      : `linear-gradient(120deg, ${rarity.color}10 0%, rgba(0,0,0,0.45) 100%)`;

  return (
    <div
      className="rounded-2xl p-4 flex items-center gap-4 transition-all duration-200 relative overflow-hidden"
      style={{
        background: bg,
        border: `1.5px solid ${borderColor}`,
        opacity: state === "locked" ? 0.55 : 1,
        boxShadow: shadow,
      }}
    >
      {/* Subtle rarity sheen for unlocked legendary/mythic */}
      {state === "unlocked" && (ach.rarity === "legendary" || ach.rarity === "mythic") && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(circle at 0% 50%, ${rarity.color}22, transparent 60%)`,
          }}
        />
      )}

      {/* Icon */}
      <div
        className="flex items-center justify-center shrink-0 rounded-xl text-2xl relative z-10"
        style={{
          width: 52, height: 52,
          background: state === "locked" ? "rgba(255,255,255,0.04)" : `${rarity.color}1a`,
          border: `1px solid ${state === "locked" ? "rgba(255,255,255,0.08)" : rarity.color + "55"}`,
          filter: state === "locked" ? "grayscale(1)" : "none",
        }}
      >
        {state === "locked" ? "🔒" : ach.icon}
      </div>

      {/* Text */}
      <div className="flex-1 min-w-0 relative z-10">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className="font-bold text-sm"
            style={{ color: state === "locked" ? "#4b5563" : "#f1f5f9" }}
          >
            {ach.name}
          </span>
          {/* Rarity pill — always visible */}
          <span
            className="text-[9px] font-black px-1.5 py-0.5 rounded-full tracking-wider"
            style={{
              background: state === "locked" ? "rgba(255,255,255,0.04)" : rarity.color + "22",
              color: state === "locked" ? "#4b5563" : rarity.color,
              border: `1px solid ${state === "locked" ? "rgba(255,255,255,0.06)" : rarity.color + "55"}`,
              textTransform: "uppercase",
            }}
          >
            {rarity.label}
          </span>
          {state === "claimed" && (
            <span
              className="text-[10px] font-black px-1.5 py-0.5 rounded-full"
              style={{ background: rarity.color + "22", color: rarity.color, border: `1px solid ${rarity.color}55` }}
            >
              ✓ CLAIMED
            </span>
          )}
        </div>
        <p className="text-xs mt-0.5" style={{ color: state === "locked" ? "#374151" : "#94a3b8" }}>
          {ach.description}
        </p>
      </div>

      {/* Reward + action */}
      <div className="shrink-0 flex flex-col items-end gap-2 relative z-10">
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
              background: `linear-gradient(120deg, ${rarity.color}44, ${rarity.color}22)`,
              color: "#fff",
              border: `1px solid ${rarity.color}88`,
              boxShadow: `0 0 14px ${rarity.glow}`,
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

  // Rarity tally — how many of each tier the player has claimed
  const rarityCounts = useMemo(() => {
    const counts: Record<AchievementRarity, { total: number; got: number }> =
      { common: {total:0,got:0}, rare: {total:0,got:0}, epic: {total:0,got:0}, legendary: {total:0,got:0}, mythic: {total:0,got:0} };
    for (const a of ACHIEVEMENTS) {
      counts[a.rarity].total++;
      if (claimedSet.has(a.id)) counts[a.rarity].got++;
    }
    return counts;
  }, [claimed]);

  // Group by category, but sort each group by rarity ascending so the rare prizes
  // sit at the bottom of each section as a visual reward.
  const byCategory = useMemo(() => {
    const map: Record<AchievementCategory, Achievement[]> = {
      completion: [], coins: [], speed: [], secret: [],
    };
    for (const a of ACHIEVEMENTS) map[a.category].push(a);
    for (const cat of CATEGORY_ORDER) {
      map[cat].sort((a, b) => RARITY_META[a.rarity].order - RARITY_META[b.rarity].order);
    }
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
                background: "linear-gradient(90deg, #94a3b8, #3b82f6, #a855f7, #f59e0b, #ec4899)",
              }}
            />
          </div>
        </div>

        {/* Rarity tier summary */}
        <div className="mt-4 flex flex-wrap gap-2">
          {RARITY_ORDER.map((r) => {
            const meta = RARITY_META[r];
            const { got, total } = rarityCounts[r];
            const complete = got === total && total > 0;
            return (
              <div
                key={r}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold"
                style={{
                  background: complete ? meta.color + "22" : "rgba(255,255,255,0.03)",
                  border: `1px solid ${complete ? meta.color + "66" : meta.color + "22"}`,
                  color: complete ? meta.color : meta.color + "cc",
                  boxShadow: complete ? `0 0 10px ${meta.glow}` : "none",
                }}
              >
                <span
                  className="inline-block w-1.5 h-1.5 rounded-full"
                  style={{ background: meta.color, boxShadow: `0 0 6px ${meta.color}` }}
                />
                {meta.label} {got}/{total}
              </div>
            );
          })}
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
