export type AbilityId = "dash" | "double_jump" | "shield" | "slam";

export interface AbilityDef {
  id: AbilityId;
  name: string;
  icon: string;
  description: string;
  keybind: string;
  color: string;
}

export const ABILITIES: AbilityDef[] = [
  {
    id: "dash",
    name: "Dash",
    icon: "⚡",
    description: "Burst forward at high speed.",
    keybind: "Shift / E",
    color: "#fbbf24",
  },
  {
    id: "double_jump",
    name: "Double Jump",
    icon: "🔵",
    description: "Jump a second time while in the air.",
    keybind: "Jump (in air)",
    color: "#38bdf8",
  },
  {
    id: "shield",
    name: "Shield",
    icon: "🛡️",
    description: "Absorbs one hit. Recharges in 5 seconds.",
    keybind: "Passive",
    color: "#a78bfa",
  },
  {
    id: "slam",
    name: "Ground Pound",
    icon: "💥",
    description: "Slam straight down, destroy nearby enemies on impact.",
    keybind: "Shift / E (in air)",
    color: "#f87171",
  },
];

import { slotKey, getActiveSlot } from "./saveSlots";

const ABILITY_SAVE_KEY = "platformer_ability_v1";

export function loadAbility(): AbilityId {
  try {
    const raw = localStorage.getItem(slotKey(ABILITY_SAVE_KEY, getActiveSlot()));
    if (raw && (["dash", "double_jump", "shield", "slam"] as string[]).includes(raw)) {
      return raw as AbilityId;
    }
  } catch {}
  return "dash";
}

export function saveAbility(id: AbilityId): void {
  try { localStorage.setItem(slotKey(ABILITY_SAVE_KEY, getActiveSlot()), id); } catch {}
}
