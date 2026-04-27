import { useState, useCallback } from "react";
import MainMenu from "@/pages/MainMenu";
import Game from "@/pages/Game";

type Screen = "menu" | "game";

interface LevelProgress {
  collected: number;
  total: number;
  completed: boolean;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("menu");
  const [currentLevel, setCurrentLevel] = useState(1);
  const [progress, setProgress] = useState<Record<number, LevelProgress>>({});

  const handleSelectLevel = useCallback((levelId: number) => {
    setCurrentLevel(levelId);
    setScreen("game");
  }, []);

  const handleBack = useCallback(() => {
    setScreen("menu");
  }, []);

  const handleComplete = useCallback((levelId: number, collected: number, total: number) => {
    setProgress((prev) => ({
      ...prev,
      [levelId]: { collected, total, completed: true },
    }));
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
    />
  );
}
