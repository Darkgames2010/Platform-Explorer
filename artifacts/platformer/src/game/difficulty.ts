export type Difficulty = "normal" | "hardcore" | "slow";

const DIFFICULTY_KEY = "platformer_difficulty";

export function loadDifficulty(): Difficulty | null {
  try {
    const raw = localStorage.getItem(DIFFICULTY_KEY);
    if (raw === "normal" || raw === "hardcore" || raw === "slow") return raw;
    return null;
  } catch { return null; }
}

export function saveDifficulty(d: Difficulty): void {
  try { localStorage.setItem(DIFFICULTY_KEY, d); } catch {}
}
