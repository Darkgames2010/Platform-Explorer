export interface Skin {
  id: string;
  name: string;
  description: string;
  price: number;
  bodyColor: string;
  eyeColor: string;
  pupilColor: string;
}

export const SKINS: Skin[] = [
  { id: "default",  name: "Classic",  description: "The original look",       price:  0, bodyColor: "#f97316", eyeColor: "#ffffff", pupilColor: "#1e293b" },
  { id: "ice",      name: "Ice",      description: "Chill vibes",              price: 10, bodyColor: "#60a5fa", eyeColor: "#ffffff", pupilColor: "#1e3a5f" },
  { id: "forest",   name: "Forest",   description: "One with nature",          price: 12, bodyColor: "#4ade80", eyeColor: "#ffffff", pupilColor: "#14532d" },
  { id: "lava",     name: "Lava",     description: "Born from fire",           price: 15, bodyColor: "#ef4444", eyeColor: "#ffffff", pupilColor: "#450a0a" },
  { id: "void",     name: "Void",     description: "From the secret level",    price: 18, bodyColor: "#a855f7", eyeColor: "#ffffff", pupilColor: "#3b0764" },
  { id: "gold",     name: "Gold",     description: "For the true collector",   price: 22, bodyColor: "#fbbf24", eyeColor: "#ffffff", pupilColor: "#451a03" },
  { id: "shadow",   name: "Shadow",   description: "Dark and mysterious",      price: 28, bodyColor: "#4b5563", eyeColor: "#e5e7eb", pupilColor: "#111827" },
  { id: "cosmic",   name: "Cosmic",   description: "Out of this world",        price: 35, bodyColor: "#7c3aed", eyeColor: "#fef3c7", pupilColor: "#2e1065" },
  { id: "diamond",  name: "Diamond",  description: "The rarest of all",        price: 45, bodyColor: "#67e8f9", eyeColor: "#ffffff", pupilColor: "#0c4a6e" },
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

const SKIN_SAVE_KEY = "platformer_skins_v1";

export function loadSkinData(): SkinSave {
  try {
    const raw = localStorage.getItem(SKIN_SAVE_KEY);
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
  try {
    localStorage.setItem(SKIN_SAVE_KEY, JSON.stringify(save));
  } catch {}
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
