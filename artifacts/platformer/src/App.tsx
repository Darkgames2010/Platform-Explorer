import { useState, useCallback } from "react";
import MainMenu from "@/pages/MainMenu";
import Game from "@/pages/Game";
import { MAIN_LEVEL_IDS } from "@/game/levels";

type Screen = "menu" | "game";

interface LevelProgress {
  collected: number;
  total: number;
  completed: boolean;
}

const SAVE_KEY = "platformer_save_v1";

function loadProgress(): Record<number, LevelProgress> {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<number, LevelProgress>;
  } catch {
    return {};
  }
}

function saveProgress(progress: Record<number, LevelProgress>) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
  } catch {}
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("menu");
  const [currentLevel, setCurrentLevel] = useState(1);
  const [progress, setProgress] = useState<Record<number, LevelProgress>>(loadProgress);

  const handleSelectLevel = useCallback((levelId: number) => {
    setCurrentLevel(levelId);
    setScreen("game");
  }, []);

  const handleBack = useCallback(() => {
    setScreen("menu");
  }, []);

  const handleComplete = useCallback((levelId: number, collected: number, total: number) => {
    setProgress((prev) => {
      const existing = prev[levelId];
      const updated: Record<number, LevelProgress> = {
        ...prev,
        [levelId]: {
          collected: Math.max(collected, existing?.collected ?? 0),
          total,
          completed: true,
        },
      };
      saveProgress(updated);
      return updated;
    });
    setScreen("menu");
  }, []);

  const completedLevels = new Set(
    Object.entries(progress)
      .filter(([, v]) => v.completed)
      .map(([k]) => Number(k))
  );

  const coinsByLevel: Record<number, { collected: number; total: number }> = {};
  for (const [k, v] of Object.entries(progress)) {
    coinsByLevel[Number(k)] = { collected: v.collected, total: v.total };
  }

  const secretUnlocked = MAIN_LEVEL_IDS.every((id) => {
    const p = progress[id];
    return p && p.total > 0 && p.collected >= p.total;
  });

  if (screen === "game") {
    return (
      <Game
        levelId={currentLevel}
        onBack={handleBack}
        onComplete={handleComplete}
      />
    );
  }

  return (
    <MainMenu
      onSelectLevel={handleSelectLevel}
      completedLevels={completedLevels}
      coinsByLevel={coinsByLevel}
      secretUnlocked={secretUnlocked}
    />
  );
}
