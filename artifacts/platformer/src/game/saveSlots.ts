export const NUM_SLOTS = 3;

const ACTIVE_SLOT_KEY = "platformer_active_slot";

export function getActiveSlot(): number {
  try {
    const v = Number(localStorage.getItem(ACTIVE_SLOT_KEY) ?? "0");
    return isNaN(v) || v < 0 || v >= NUM_SLOTS ? 0 : v;
  } catch { return 0; }
}

export function setActiveSlot(slot: number): void {
  try { localStorage.setItem(ACTIVE_SLOT_KEY, String(slot)); } catch {}
}

/** Slot 0 uses the original bare key (migration-safe). Slots 1+ get a suffix. */
export function slotKey(base: string, slot: number): string {
  return slot === 0 ? base : `${base}_s${slot}`;
}

const PLAYER_NAME_KEY = "platformer_player_name";

export function loadPlayerName(): string {
  try { return localStorage.getItem(slotKey(PLAYER_NAME_KEY, getActiveSlot())) ?? ""; }
  catch { return ""; }
}

export function savePlayerName(name: string): void {
  try { localStorage.setItem(slotKey(PLAYER_NAME_KEY, getActiveSlot()), name.trim()); } catch {}
}

export function clearSlot(slot: number): void {
  const bases = [
    "platformer_save_v1",
    "platformer_skins_v1",
    "platformer_achievements_v1",
    "platformer_ability_v1",
    "platformer_player_name",
  ];
  try {
    for (const base of bases) {
      localStorage.removeItem(slotKey(base, slot));
    }
  } catch {}
}

export interface SlotSummary {
  levelsCompleted: number;
  totalCoins: number;
  isEmpty: boolean;
}

export function getSlotSummary(slot: number): SlotSummary {
  try {
    const raw = localStorage.getItem(slotKey("platformer_save_v1", slot));
    if (!raw) return { levelsCompleted: 0, totalCoins: 0, isEmpty: true };
    const p = JSON.parse(raw) as Record<string, { collected: number; completed: boolean }>;
    const keys = Object.keys(p);
    if (keys.length === 0) return { levelsCompleted: 0, totalCoins: 0, isEmpty: true };
    return {
      levelsCompleted: Object.values(p).filter((v) => v.completed).length,
      totalCoins: Object.values(p).reduce((s, v) => s + v.collected, 0),
      isEmpty: false,
    };
  } catch { return { levelsCompleted: 0, totalCoins: 0, isEmpty: true }; }
}
