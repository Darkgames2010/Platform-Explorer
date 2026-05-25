export type AchievementCategory = "completion" | "coins" | "speed" | "secret";
export type AchievementRarity   = "common" | "rare" | "epic" | "legendary" | "mythic";

export interface Achievement {
  id: string;
  name: string;
  description: string;
  reward: number;
  category: AchievementCategory;
  rarity: AchievementRarity;
  icon: string;
}

export interface AchievementContext {
  progress: Record<number, {
    collected: number;
    total: number;
    completed: boolean;
    bestTime?: number;
  }>;
  secretUnlocked: boolean;
}

// ── Rarity styling ─────────────────────────────────────────────────────────────

export const RARITY_META: Record<AchievementRarity, {
  label: string; color: string; glow: string; order: number;
}> = {
  common:    { label: "Common",    color: "#94a3b8", glow: "rgba(148,163,184,0.25)", order: 0 },
  rare:      { label: "Rare",      color: "#3b82f6", glow: "rgba(59,130,246,0.35)",  order: 1 },
  epic:      { label: "Epic",      color: "#a855f7", glow: "rgba(168,85,247,0.40)",  order: 2 },
  legendary: { label: "Legendary", color: "#f59e0b", glow: "rgba(245,158,11,0.45)",  order: 3 },
  mythic:    { label: "Mythic",    color: "#ec4899", glow: "rgba(236,72,153,0.55)",  order: 4 },
};

export const RARITY_ORDER: AchievementRarity[] = ["common", "rare", "epic", "legendary", "mythic"];

// ── Achievement definitions ────────────────────────────────────────────────────

export const ACHIEVEMENTS: Achievement[] = [
  // ─ Completion (common) ─
  { id: "level1_done", name: "First Steps",         description: "Complete Level 1",                       reward:  5, category: "completion", rarity: "common", icon: "🌿" },
  { id: "level2_done", name: "Forest Explorer",     description: "Complete Level 2",                       reward:  5, category: "completion", rarity: "common", icon: "🌲" },
  { id: "level3_done", name: "Summit Reached",      description: "Complete Level 3",                       reward:  5, category: "completion", rarity: "common", icon: "⛰️" },
  { id: "level4_done", name: "Too Hot",             description: "Complete Level 4",                       reward:  5, category: "completion", rarity: "common", icon: "🌋" },
  { id: "level5_done", name: "Ice Cold",            description: "Complete Level 5",                       reward:  5, category: "completion", rarity: "common", icon: "❄️" },

  // ─ Coins (rare / epic) ─
  { id: "coins1_100",  name: "Golden Meadow",       description: "Collect all coins in Level 1",           reward:  8, category: "coins", rarity: "rare", icon: "🌾" },
  { id: "coins2_100",  name: "Forest Fortune",      description: "Collect all coins in Level 2",           reward:  8, category: "coins", rarity: "rare", icon: "🍀" },
  { id: "coins3_100",  name: "Summit Stash",        description: "Collect all coins in Level 3",           reward: 10, category: "coins", rarity: "rare", icon: "💎" },
  { id: "coins4_100",  name: "Lava Loot",           description: "Collect all coins in Level 4",           reward: 10, category: "coins", rarity: "rare", icon: "🔥" },
  { id: "coins5_100",  name: "Frozen Treasure",     description: "Collect all coins in Level 5",           reward: 10, category: "coins", rarity: "rare", icon: "🧊" },

  // ─ Speed: normal (rare) ─
  { id: "speed1",      name: "Quick Start",         description: "Beat Level 1 in under 80 seconds",       reward: 12, category: "speed", rarity: "rare", icon: "⚡" },
  { id: "speed2",      name: "Forest Flash",        description: "Beat Level 2 in under 90 seconds",       reward: 12, category: "speed", rarity: "rare", icon: "💨" },
  { id: "speed3",      name: "Mountain Sprinter",   description: "Beat Level 3 in under 100 seconds",      reward: 12, category: "speed", rarity: "rare", icon: "🏔️" },
  { id: "speed4",      name: "Heat Runner",         description: "Beat Level 4 in under 100 seconds",      reward: 12, category: "speed", rarity: "rare", icon: "🏃" },
  { id: "speed5",      name: "Blizzard Blazer",     description: "Beat Level 5 in under 120 seconds",      reward: 12, category: "speed", rarity: "rare", icon: "🌀" },

  // ─ Speed: elite (epic) ─
  { id: "speed1_elite", name: "Green Flash",        description: "Beat Level 1 in under 35 seconds",       reward: 20, category: "speed", rarity: "epic", icon: "🌿" },
  { id: "speed2_elite", name: "Frost Blur",         description: "Beat Level 2 in under 45 seconds",       reward: 20, category: "speed", rarity: "epic", icon: "🌊" },
  { id: "speed3_elite", name: "Spire Streak",       description: "Beat Level 3 in under 55 seconds",       reward: 20, category: "speed", rarity: "epic", icon: "🗻" },
  { id: "speed4_elite", name: "Inferno Dash",       description: "Beat Level 4 in under 55 seconds",       reward: 25, category: "speed", rarity: "epic", icon: "🌪️" },
  { id: "speed5_elite", name: "Summit Storm",       description: "Beat Level 5 in under 65 seconds",       reward: 25, category: "speed", rarity: "epic", icon: "⛈️" },

  // ─ Secret levels ─
  { id: "secret_found",    name: "Through the Crack", description: "100% coins in Levels 1–5 to crack reality", reward: 20, category: "secret", rarity: "rare",      icon: "🕳️" },
  { id: "dimension_done",  name: "Void Walker",       description: "Escape the Hidden Dimension",            reward: 50, category: "secret", rarity: "epic",      icon: "🌌" },
  { id: "secret_coins",    name: "Crack Fortune",     description: "Collect all coins in the Hidden Dimension", reward: 30, category: "secret", rarity: "epic",      icon: "🔮" },
  { id: "abyss_done",      name: "Into the Nothing",  description: "Survive the Abyss",                      reward: 60, category: "secret", rarity: "legendary", icon: "⬛" },
  { id: "abyss_coins",     name: "Void Collector",    description: "Collect all coins in the Abyss",         reward: 60, category: "secret", rarity: "legendary", icon: "💀" },
  { id: "void_reaper",     name: "Reaper Slayer",     description: "Defeat the Void Reaper",                 reward: 100, category: "secret", rarity: "legendary", icon: "⚔️" },
  { id: "boss_trifecta",   name: "Boss Trifecta",     description: "Beat the Hidden Dimension, the Abyss, and the Reaper", reward: 80, category: "secret", rarity: "legendary", icon: "👹" },

  // ─ Mythic mega-goals ─
  { id: "speedrunner_supreme", name: "Speedrunner Supreme", description: "Earn every Elite speed run (Levels 1–5)", reward: 75, category: "speed", rarity: "mythic", icon: "🏁" },
  { id: "true_complete",       name: "Absolute Zero",       description: "100% coins on every level — including the Hidden Dimension and the Abyss", reward: 80, category: "coins", rarity: "mythic", icon: "🌟" },
];

// ── Per-achievement unlock check ───────────────────────────────────────────────

const SPEED_LIMITS: Record<string, number> = {
  speed1: 80,  speed2: 90,  speed3: 100, speed4: 100, speed5: 120,
  speed1_elite: 35, speed2_elite: 45, speed3_elite: 55, speed4_elite: 55, speed5_elite: 65,
};
const LEVEL_FOR_SPEED: Record<string, number> = {
  speed1: 1, speed2: 2, speed3: 3, speed4: 4, speed5: 5,
  speed1_elite: 1, speed2_elite: 2, speed3_elite: 3, speed4_elite: 4, speed5_elite: 5,
};
const LEVEL_FOR_ID: Record<string, number> = {
  level1_done: 1, level2_done: 2, level3_done: 3, level4_done: 4, level5_done: 5,
  coins1_100: 1, coins2_100: 2, coins3_100: 3, coins4_100: 4, coins5_100: 5,
};
const ELITE_SPEED_IDS = ["speed1_elite", "speed2_elite", "speed3_elite", "speed4_elite", "speed5_elite"];

export function isAchievementUnlocked(id: string, ctx: AchievementContext): boolean {
  const { progress, secretUnlocked } = ctx;
  const p = (lvl: number) => progress[lvl];
  const allCoins = (lvl: number) => {
    const lp = p(lvl);
    return !!lp && lp.total > 0 && lp.collected >= lp.total;
  };
  const speedClear = (sid: string) => {
    const lp = p(LEVEL_FOR_SPEED[sid]);
    return !!lp?.completed && lp.bestTime !== undefined && lp.bestTime <= SPEED_LIMITS[sid];
  };

  if (id in LEVEL_FOR_ID) {
    const lvl = LEVEL_FOR_ID[id];
    if (id.startsWith("level")) return p(lvl)?.completed === true;
    if (id.startsWith("coins")) return allCoins(lvl);
  }
  if (id in LEVEL_FOR_SPEED) return speedClear(id);
  if (id === "secret_found")        return secretUnlocked;
  if (id === "dimension_done")      return p(6)?.completed === true;
  if (id === "secret_coins")        return allCoins(6);
  if (id === "abyss_done")          return p(-1)?.completed === true;
  if (id === "abyss_coins")         return allCoins(-1);
  if (id === "void_reaper")         return p(-2)?.completed === true;
  if (id === "boss_trifecta")       return p(6)?.completed === true && p(-1)?.completed === true && p(-2)?.completed === true;
  if (id === "speedrunner_supreme") return ELITE_SPEED_IDS.every(speedClear);
  if (id === "true_complete")       return [1,2,3,4,5,6,-1].every((lvl) => allCoins(lvl));
  return false;
}

// ── Save / load ────────────────────────────────────────────────────────────────

import { slotKey, getActiveSlot } from "./saveSlots";

const ACH_KEY = "platformer_achievements_v1";

export interface AchievementSave {
  claimed: string[];
}

export function loadAchievementSave(): AchievementSave {
  try {
    const raw = localStorage.getItem(slotKey(ACH_KEY, getActiveSlot()));
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AchievementSave>;
      return { claimed: parsed.claimed ?? [] };
    }
  } catch {}
  return { claimed: [] };
}

export function saveAchievementSave(save: AchievementSave) {
  try { localStorage.setItem(slotKey(ACH_KEY, getActiveSlot()), JSON.stringify(save)); } catch {}
}

export function computeAchievementCoins(claimed: string[]): number {
  const claimedSet = new Set(claimed);
  return ACHIEVEMENTS.filter((a) => claimedSet.has(a.id)).reduce((sum, a) => sum + a.reward, 0);
}
