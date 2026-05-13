export interface Skin {
  id: string;
  name: string;
  description: string;
  price: number;
  bodyColor: string;  // used for dash glow + custom skin
  eyeColor: string;   // used for custom skin
  pupilColor: string; // used for custom skin
  unlockHint?: string; // achievement-locked skins: shown in store but not purchasable
}

export const SKINS: Skin[] = [
  { id: "default", name: "Classic",  description: "The original look",        price:  0, bodyColor: "#f97316", eyeColor: "#ffffff", pupilColor: "#1e293b" },
  { id: "vampire", name: "Vampire",  description: "From the night",           price: 10, bodyColor: "#7c3aed", eyeColor: "#ef4444", pupilColor: "#450a0a" },
  { id: "zombie",  name: "Zombie",   description: "Braiiins…",                price: 12, bodyColor: "#4a7a4e", eyeColor: "#fecaca", pupilColor: "#1e293b" },
  { id: "mummy",   name: "Mummy",    description: "Ancient and wrapped",      price: 15, bodyColor: "#fbbf24", eyeColor: "#fbbf24", pupilColor: "#78350f" },
  { id: "knight",  name: "Knight",   description: "Steel and glory",          price: 18, bodyColor: "#94a3b8", eyeColor: "#38bdf8", pupilColor: "#0c4a6e" },
  { id: "ghost",   name: "Ghost",    description: "Boo!",                     price: 22, bodyColor: "#c7d2fe", eyeColor: "#1e1b4b", pupilColor: "#1e1b4b" },
  { id: "ninja",   name: "Ninja",    description: "Silent and deadly",        price: 25, bodyColor: "#1e293b", eyeColor: "#f87171", pupilColor: "#7f1d1d" },
  { id: "pirate",  name: "Pirate",   description: "Ahoy matey!",              price: 30, bodyColor: "#c07a4c", eyeColor: "#ffffff", pupilColor: "#1e293b" },
  { id: "robot",   name: "Robot",    description: "Beep boop",                price: 38, bodyColor: "#22d3ee", eyeColor: "#22d3ee", pupilColor: "#0e7490" },
  {
    id: "void", name: "Void Entity", description: "Corrupted by the dimension",
    price: 0, bodyColor: "#cc00ff", eyeColor: "#ff00ff", pupilColor: "#0a0015",
    unlockHint: "100% every level",
  },
  {
    id: "crown", name: "Champion", description: "Claimed every achievement",
    price: 0, bodyColor: "#facc15", eyeColor: "#fef08a", pupilColor: "#78350f",
    unlockHint: "Claim all achievements",
  },
  {
    id: "speedrun", name: "Speedrunner", description: "Born to go fast",
    price: 0, bodyColor: "#f97316", eyeColor: "#ffffff", pupilColor: "#1e293b",
    unlockHint: "Beat every level in under 1 minute",
  },
  {
    id: "white_hole", name: "White Hole", description: "The weight of nothing",
    price: 0, bodyColor: "#e0f9ff", eyeColor: "#ffffff", pupilColor: "#000000",
    unlockHint: "Own every other skin in the game",
  },
];

export const CUSTOM_SKIN_ID = "custom";

export interface CustomColors {
  body: string;
  eye: string;
  pupil: string;
}

export const DEFAULT_CUSTOM_COLORS: CustomColors = {
  body: "#f97316",
  eye: "#ffffff",
  pupil: "#1e293b",
};

export interface SkinSave {
  owned: string[];
  active: string;
  totalSpent: number;
  customColors: CustomColors;
}

import { slotKey, getActiveSlot } from "./saveSlots";

const SKIN_SAVE_KEY = "platformer_skins_v1";

export function loadSkinData(): SkinSave {
  try {
    const raw = localStorage.getItem(slotKey(SKIN_SAVE_KEY, getActiveSlot()));
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SkinSave>;
      return {
        owned: parsed.owned ?? ["default"],
        active: parsed.active ?? "default",
        totalSpent: parsed.totalSpent ?? 0,
        customColors: parsed.customColors ?? { ...DEFAULT_CUSTOM_COLORS },
      };
    }
  } catch {}
  return { owned: ["default"], active: "default", totalSpent: 0, customColors: { ...DEFAULT_CUSTOM_COLORS } };
}

export function saveSkinData(save: SkinSave) {
  try { localStorage.setItem(slotKey(SKIN_SAVE_KEY, getActiveSlot()), JSON.stringify(save)); } catch {}
}

export function resolveActiveSkin(save: SkinSave): Skin {
  if (save.active === CUSTOM_SKIN_ID) {
    return {
      id: CUSTOM_SKIN_ID,
      name: "Custom",
      description: "Your own colors",
      price: 0,
      bodyColor: save.customColors.body,
      eyeColor: save.customColors.eye,
      pupilColor: save.customColors.pupil,
    };
  }
  return SKINS.find((s) => s.id === save.active) ?? SKINS[0];
}

export function getActiveSkin(): Skin {
  return resolveActiveSkin(loadSkinData());
}
