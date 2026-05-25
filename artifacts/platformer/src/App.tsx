import { useState, useCallback, useMemo, useEffect, useRef } from "react";
import MainMenu from "@/pages/MainMenu";
import WhiteHoleTutorial from "@/pages/WhiteHoleTutorial";
import VoidTutorial from "@/pages/VoidTutorial";
import ChampionTutorial from "@/pages/ChampionTutorial";
import SpeedrunTutorial from "@/pages/SpeedrunTutorial";
import Game from "@/pages/Game";
import Store from "@/pages/Store";
import Credits from "@/pages/Credits";
import Achievements from "@/pages/Achievements";
import DifficultySelect from "@/pages/DifficultySelect";
import AbyssCutscene from "@/pages/AbyssCutscene";
import ThroneCutscene from "@/pages/ThroneCutscene";
import { MAIN_LEVEL_IDS, TUTORIAL_LEVEL_ID, ABYSS_LEVEL_ID, VOID_BOSS_LEVEL_ID } from "@/game/levels";
import { SKINS, loadSkinData, saveSkinData, SkinSave, resolveActiveSkin, CUSTOM_SKIN_ID } from "@/game/skins";
import type { CustomColors } from "@/game/skins";
import { loadAbility, saveAbility } from "@/game/abilities";
import type { AbilityId } from "@/game/abilities";
import {
  loadAchievementSave, saveAchievementSave, computeAchievementCoins,
  isAchievementUnlocked, ACHIEVEMENTS,
} from "@/game/achievements";
import { getActiveSlot, setActiveSlot, clearSlot, slotKey, loadPlayerName, savePlayerName } from "@/game/saveSlots";
import { startMenuMusic, stopMusic } from "@/game/music";
import NameEntry from "@/pages/NameEntry";
import { loadDifficulty, saveDifficulty } from "@/game/difficulty";
import type { Difficulty } from "@/game/difficulty";

type Screen = "menu" | "game" | "store" | "credits" | "achievements" | "name_entry" | "difficulty" | "abyss_cutscene" | "throne_cutscene";

interface LevelProgress {
  collected: number;
  total: number;
  completed: boolean;
  bestTime?: number;
}

const SAVE_KEY = "platformer_save_v1";

function loadProgress(): Record<number, LevelProgress> {
  try {
    const raw = localStorage.getItem(slotKey(SAVE_KEY, getActiveSlot()));
    if (!raw) return {};
    return JSON.parse(raw) as Record<number, LevelProgress>;
  } catch { return {}; }
}

function saveProgress(progress: Record<number, LevelProgress>) {
  try { localStorage.setItem(slotKey(SAVE_KEY, getActiveSlot()), JSON.stringify(progress)); } catch {}
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("menu");
  const [currentLevel, setCurrentLevel] = useState(1);
  const [progress, setProgress] = useState<Record<number, LevelProgress>>(loadProgress);
  const [skinSave, setSkinSave] = useState<SkinSave>(loadSkinData);
  const [activeAbility, setActiveAbility] = useState<AbilityId>(loadAbility);
  const [achievementSave, setAchievementSave] = useState(loadAchievementSave);
  const [playerName, setPlayerName] = useState<string>(loadPlayerName);
  const [difficulty, setDifficulty] = useState<Difficulty>(() => loadDifficulty() ?? "normal");
  const [showWhiteHoleReveal, setShowWhiteHoleReveal] = useState(false);
  const [showVoidReveal, setShowVoidReveal] = useState(false);
  const [showChampionReveal, setShowChampionReveal] = useState(false);
  const [showSpeedrunReveal, setShowSpeedrunReveal] = useState(false);
  const [creditsFlavor, setCreditsFlavor] = useState<"hidden" | "void">("hidden");
  // Persistent flags — once a tutorial has been shown it is never shown again
  const tutorialSeen = {
    white_hole: () => !!localStorage.getItem("platformer_tutorial_white_hole_seen"),
    void:       () => !!localStorage.getItem("platformer_tutorial_void_seen"),
    crown:      () => !!localStorage.getItem("platformer_tutorial_crown_seen"),
    speedrun:   () => !!localStorage.getItem("platformer_tutorial_speedrun_seen"),
  };
  const markTutorialSeen = (key: keyof typeof tutorialSeen) =>
    localStorage.setItem(`platformer_tutorial_${key}_seen`, "1");

  const totalCoinsCollected = Object.values(progress).reduce((sum, p) => sum + p.collected, 0);
  const achievementCoins = computeAchievementCoins(achievementSave.claimed);
  const wallet = totalCoinsCollected + achievementCoins - skinSave.totalSpent;

  const activeSkin = useMemo(() => resolveActiveSkin(skinSave), [skinSave]);

  const handleSelectLevel = useCallback((levelId: number) => {
    setCurrentLevel(levelId);
    setScreen("game");
  }, []);

  const handleBack = useCallback(() => setScreen("menu"), []);

  const handleComplete = useCallback((
    levelId: number, collected: number, total: number, time: number
  ) => {
    setProgress((prev) => {
      const existing = prev[levelId];
      const prevBest = existing?.bestTime;
      const updated: Record<number, LevelProgress> = {
        ...prev,
        [levelId]: {
          collected: Math.max(collected, existing?.collected ?? 0),
          total,
          completed: true,
          bestTime: prevBest !== undefined ? Math.min(prevBest, time) : time,
        },
      };
      saveProgress(updated);
      return updated;
    });
    // After tutorial: name entry first, then difficulty if not yet chosen
    if (levelId === TUTORIAL_LEVEL_ID) {
      if (playerName === "") {
        setScreen("name_entry");
      } else if (loadDifficulty() === null) {
        setScreen("difficulty");
      } else {
        setScreen("menu");
      }
    } else if (levelId === 6) {
      // Secret level complete → drop into the Abyss
      setCurrentLevel(ABYSS_LEVEL_ID);
      setScreen("game");
    } else if (levelId === ABYSS_LEVEL_ID) {
      // Abyss complete → cinematic descent into the Void Castle
      stopMusic();
      setScreen("abyss_cutscene");
    } else if (levelId === VOID_BOSS_LEVEL_ID) {
      // Void Reaper "defeated" (reached the throne) → cinematic finale
      stopMusic();
      setScreen("throne_cutscene");
    } else {
      setScreen("menu");
    }
  }, [playerName]);

  const handleBuy = useCallback((skinId: string) => {
    const skin = SKINS.find((s) => s.id === skinId);
    if (!skin || wallet < skin.price || skinSave.owned.includes(skinId)) return;
    const newSave: SkinSave = {
      ...skinSave,
      owned: [...skinSave.owned, skinId],
      totalSpent: skinSave.totalSpent + skin.price,
    };
    setSkinSave(newSave);
    saveSkinData(newSave);
  }, [wallet, skinSave]);

  const handleEquip = useCallback((skinId: string) => {
    if (skinId !== CUSTOM_SKIN_ID && !skinSave.owned.includes(skinId)) return;
    const newSave: SkinSave = { ...skinSave, active: skinId };
    setSkinSave(newSave);
    saveSkinData(newSave);
  }, [skinSave]);

  const handleCustomize = useCallback((colors: CustomColors) => {
    const newSave: SkinSave = {
      ...skinSave,
      active: CUSTOM_SKIN_ID,
      customColors: colors,
    };
    setSkinSave(newSave);
    saveSkinData(newSave);
  }, [skinSave]);

  const handleChangeAbility = useCallback((id: AbilityId) => {
    setActiveAbility(id);
    saveAbility(id);
  }, []);

  const handleSwitchSlot = useCallback((slot: number) => {
    setActiveSlot(slot);
    const newProgress = loadProgress();
    setProgress(newProgress);
    setSkinSave(loadSkinData());
    setActiveAbility(loadAbility());
    setAchievementSave(loadAchievementSave());
    setPlayerName(loadPlayerName());
    // If the new slot is empty (brand-new file), start from the tutorial
    if (Object.keys(newProgress).length === 0) {
      setCurrentLevel(TUTORIAL_LEVEL_ID);
      setScreen("game");
    } else {
      setScreen("menu");
    }
  }, []);

  const handleResetSlot = useCallback((slot: number) => {
    clearSlot(slot);
    // If the active slot was reset, reload all state from the now-empty localStorage
    if (slot === getActiveSlot()) {
      setProgress(loadProgress());
      setSkinSave(loadSkinData());
      setActiveAbility(loadAbility());
      setAchievementSave(loadAchievementSave());
      setPlayerName(loadPlayerName());
    }
  }, []);

  const handleSaveName = useCallback((name: string) => {
    savePlayerName(name);
    setPlayerName(name);
    setScreen(loadDifficulty() === null ? "difficulty" : "menu");
  }, []);

  const handleChangeDifficulty = useCallback((d: Difficulty) => {
    saveDifficulty(d);
    setDifficulty(d);
  }, []);

  const handleDifficultyChosen = useCallback((d: Difficulty) => {
    saveDifficulty(d);
    setDifficulty(d);
    setScreen("menu");
  }, []);

  // Coin totals per level (must match buildCoins in levels.ts)
  const LEVEL_COIN_TOTALS: Record<number, number> = {
    [-2]: 0, [-1]: 38, 0: 17, 1: 40, 2: 45, 3: 38, 4: 40, 5: 40, 6: 31,
  };

  const handleUnlockAll = useCallback(() => {
    // Mark every level complete with 100% coins and a fast best time
    const fullProgress: Record<number, LevelProgress> = {};
    for (const [idStr, total] of Object.entries(LEVEL_COIN_TOTALS)) {
      fullProgress[Number(idStr)] = { collected: total, total, completed: true, bestTime: 1.0 };
    }
    setProgress(fullProgress);
    saveProgress(fullProgress);

    // Claim every achievement
    const newAchSave = { claimed: ACHIEVEMENTS.map((a) => a.id) };
    setAchievementSave(newAchSave);
    saveAchievementSave(newAchSave);

    // Grant every skin (including white_hole) — triggers the reveal popup via the detection useEffect
    const allSkinIds = SKINS.filter((s) => s.id !== CUSTOM_SKIN_ID).map((s) => s.id);
    setSkinSave((prev) => {
      const next = { ...prev, owned: allSkinIds };
      saveSkinData(next);
      return next;
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // One-time startup unlock — runs once, saves flag so it never repeats
  useEffect(() => {
    const FLAG = "platformer_unlockall_done_v1";
    if (!localStorage.getItem(FLAG)) {
      handleUnlockAll();
      localStorage.setItem(FLAG, "1");
    }
  }, [handleUnlockAll]);

  // Migration (synchronous — runs before any effects so tutorial flags are set
  // before the detection effects fire on the very first load with this code).
  useState(() => {
    const MIG = "platformer_tutorial_migration_v1";
    if (!localStorage.getItem(MIG)) {
      const owned = loadSkinData().owned;
      if (owned.includes("white_hole")) markTutorialSeen("white_hole");
      if (owned.includes("void"))       markTutorialSeen("void");
      if (owned.includes("crown"))      markTutorialSeen("crown");
      if (owned.includes("speedrun"))   markTutorialSeen("speedrun");
      localStorage.setItem(MIG, "1");
    }
    return 0;
  });

  // expose active slot for the picker badge
  const [, forceSlotRedraw] = useState(getActiveSlot);

  const completedLevels = new Set(
    Object.entries(progress).filter(([, v]) => v.completed).map(([k]) => Number(k))
  );

  const coinsByLevel: Record<number, { collected: number; total: number }> = {};
  const bestTimesByLevel: Record<number, number> = {};
  for (const [k, v] of Object.entries(progress)) {
    coinsByLevel[Number(k)] = { collected: v.collected, total: v.total };
    if (v.bestTime !== undefined) bestTimesByLevel[Number(k)] = v.bestTime;
  }

  // Secret level unlocks when every coin in all 5 main levels is collected
  const secretUnlocked = MAIN_LEVEL_IDS.every((id) => {
    const p = progress[id];
    return p && p.total > 0 && p.collected >= p.total;
  });

  const achCtx = useMemo(() => ({ progress, secretUnlocked }), [progress, secretUnlocked]);

  const handleClaim = useCallback((id: string) => {
    setAchievementSave((prev) => {
      if (prev.claimed.includes(id)) return prev;
      const ach = ACHIEVEMENTS.find((a) => a.id === id);
      if (!ach || !isAchievementUnlocked(id, { progress, secretUnlocked })) return prev;
      const next = { claimed: [...prev.claimed, id] };
      saveAchievementSave(next);
      return next;
    });
  }, [progress, secretUnlocked]);

  const allAchievementsClaimed = ACHIEVEMENTS.every((a) => achievementSave.claimed.includes(a.id));
  const allLevelsCompleted     = MAIN_LEVEL_IDS.every((id) => progress[id]?.completed === true);

  // Speedrun skin unlocks when every main level is completed with a best time ≤ 60 s
  const speedrunUnlocked = MAIN_LEVEL_IDS.every((id) => {
    const p = progress[id];
    return p?.completed === true && p.bestTime !== undefined && p.bestTime <= 60;
  });

  // White Hole unlocks when every other non-custom skin is owned
  const allOtherSkinsOwned = SKINS
    .filter((s) => s.id !== "white_hole" && s.id !== CUSTOM_SKIN_ID)
    .every((s) => skinSave.owned.includes(s.id));

  // Auto-unlock crown skin when every achievement is claimed
  useEffect(() => {
    if (!allAchievementsClaimed) return;
    setSkinSave((prev) => {
      if (prev.owned.includes("crown")) return prev;
      const next = { ...prev, owned: [...prev.owned, "crown"] };
      saveSkinData(next);
      return next;
    });
  }, [allAchievementsClaimed]);

  // Auto-unlock white_hole when every other skin is owned
  useEffect(() => {
    if (!allOtherSkinsOwned) return;
    setSkinSave((prev) => {
      if (prev.owned.includes("white_hole")) return prev;
      const next = { ...prev, owned: [...prev.owned, "white_hole"] };
      saveSkinData(next);
      return next;
    });
  }, [allOtherSkinsOwned]);

  // Show the unlock tutorial the first time white_hole appears in owned list
  useEffect(() => {
    if (skinSave.owned.includes("white_hole") && !tutorialSeen.white_hole()) {
      markTutorialSeen("white_hole");
      setShowWhiteHoleReveal(true);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skinSave.owned]);

  // Show void tutorial the first time void skin is unlocked
  useEffect(() => {
    if (skinSave.owned.includes("void") && !tutorialSeen.void()) {
      markTutorialSeen("void");
      setShowVoidReveal(true);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skinSave.owned]);

  // Show champion tutorial the first time crown skin is unlocked
  useEffect(() => {
    if (skinSave.owned.includes("crown") && !tutorialSeen.crown()) {
      markTutorialSeen("crown");
      setShowChampionReveal(true);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skinSave.owned]);

  // Auto-unlock speedrun skin when every main level is beaten in under 60 s
  useEffect(() => {
    if (!speedrunUnlocked) return;
    setSkinSave((prev) => {
      if (prev.owned.includes("speedrun")) return prev;
      const next = { ...prev, owned: [...prev.owned, "speedrun"] };
      saveSkinData(next);
      return next;
    });
  }, [speedrunUnlocked]);

  // Show speedrun tutorial the first time speedrun skin is unlocked
  useEffect(() => {
    if (skinSave.owned.includes("speedrun") && !tutorialSeen.speedrun()) {
      markTutorialSeen("speedrun");
      setShowSpeedrunReveal(true);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skinSave.owned]);

  // Auto-unlock void skin when all main levels are 100% coins
  useEffect(() => {
    if (!secretUnlocked) return;
    setSkinSave((prev) => {
      if (prev.owned.includes("void")) return prev;
      const next = { ...prev, owned: [...prev.owned, "void"] };
      saveSkinData(next);
      return next;
    });
  }, [secretUnlocked]);

  // Music: play chill menu track on menu/store/achievements/credits, stop in-game
  const musicActiveRef = useRef(false);
  // Cheat shortcut: press ` (backtick) on any menu screen to unlock everything
  useEffect(() => {
    if (screen === "game") return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "`") handleUnlockAll();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [screen, handleUnlockAll]);

  useEffect(() => {
    const isMenuScreen = screen === "menu" || screen === "store" || screen === "achievements" || screen === "credits" || screen === "difficulty" || screen === "name_entry";
    if (isMenuScreen) {
      if (!musicActiveRef.current) {
        musicActiveRef.current = true;
        startMenuMusic();
      }
    } else {
      if (musicActiveRef.current) {
        musicActiveRef.current = false;
        stopMusic();
      }
    }
  }, [screen]);

  if (screen === "name_entry") {
    return <NameEntry onSave={handleSaveName} />;
  }

  if (screen === "difficulty") {
    return <DifficultySelect current={difficulty} onChoose={handleDifficultyChosen} />;
  }

  if (screen === "credits") {
    return <Credits onBack={() => setScreen("menu")} flavor={creditsFlavor} />;
  }

  if (screen === "achievements") {
    return (
      <Achievements
        onBack={() => setScreen("menu")}
        ctx={achCtx}
        claimed={achievementSave.claimed}
        onClaim={handleClaim}
      />
    );
  }

  if (screen === "abyss_cutscene") {
    return (
      <AbyssCutscene
        onFinish={() => {
          setCurrentLevel(VOID_BOSS_LEVEL_ID);
          setScreen("game");
        }}
      />
    );
  }

  if (screen === "throne_cutscene") {
    return (
      <ThroneCutscene
        onFinish={() => {
          setCreditsFlavor("void");
          setScreen("credits");
        }}
      />
    );
  }

  if (screen === "game") {
    return (
      <Game
        levelId={currentLevel}
        bestTime={progress[currentLevel]?.bestTime}
        activeSkin={activeSkin}
        activeAbility={activeAbility}
        difficulty={difficulty}
        onBack={handleBack}
        onComplete={handleComplete}
        onCredits={() => setScreen("credits")}
      />
    );
  }

  if (screen === "store") {
    return (
      <>
        {showWhiteHoleReveal && <WhiteHoleTutorial onDismiss={() => setShowWhiteHoleReveal(false)} />}
        {showVoidReveal && <VoidTutorial onDismiss={() => setShowVoidReveal(false)} />}
        {showChampionReveal && <ChampionTutorial onDismiss={() => setShowChampionReveal(false)} />}
        {showSpeedrunReveal && <SpeedrunTutorial onDismiss={() => setShowSpeedrunReveal(false)} />}
        <Store
          onBack={() => setScreen("menu")}
          wallet={wallet}
          ownedSkins={skinSave.owned}
          activeSkin={skinSave.active}
          onBuy={handleBuy}
          onEquip={handleEquip}
        />
      </>
    );
  }

  return (
    <>
    {showWhiteHoleReveal && <WhiteHoleTutorial onDismiss={() => setShowWhiteHoleReveal(false)} />}
    {showVoidReveal && <VoidTutorial onDismiss={() => setShowVoidReveal(false)} />}
    {showChampionReveal && <ChampionTutorial onDismiss={() => setShowChampionReveal(false)} />}
    {showSpeedrunReveal && <SpeedrunTutorial onDismiss={() => setShowSpeedrunReveal(false)} />}
    <MainMenu
      onSelectLevel={handleSelectLevel}
      onOpenStore={() => setScreen("store")}
      onOpenAchievements={() => setScreen("achievements")}
      completedLevels={completedLevels}
      coinsByLevel={coinsByLevel}
      bestTimesByLevel={bestTimesByLevel}
      secretUnlocked={secretUnlocked}
      wallet={wallet}
      activeSkinId={skinSave.active}
      customColors={skinSave.customColors}
      onChangeColors={handleCustomize}
      activeSkin={activeSkin}
      activeAbility={activeAbility}
      onChangeAbility={handleChangeAbility}
      activeSlot={getActiveSlot()}
      onSwitchSlot={(slot) => { handleSwitchSlot(slot); forceSlotRedraw(slot); }}
      onResetSlot={(slot) => { handleResetSlot(slot); forceSlotRedraw(getActiveSlot()); }}
      playerName={playerName}
      onUnlockAll={handleUnlockAll}
      difficulty={difficulty}
      onChangeDifficulty={handleChangeDifficulty}
    />
    </>
  );
}
