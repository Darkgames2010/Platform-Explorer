import { Platform, Coin, Enemy } from "./types";

export interface LevelDef {
  id: number;
  name: string;
  subtitle: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  theme: LevelTheme;
  worldWidth: number;
  buildPlatforms: (ch: number) => Platform[];
  buildCoins: (ch: number) => Omit<Coin, "collected">[];
  buildEnemies: (ch: number) => Enemy[];
}

export interface LevelTheme {
  skyTop: string;
  skyBottom: string;
  groundColor: string;
  groundAccent: string;
  platColor: string;
  cardColor: string;
  cardAccent: string;
}

export const THEMES: Record<number, LevelTheme> = {
  1: {
    skyTop: "#0f0e17", skyBottom: "#1a1a2e",
    groundColor: "#3b4d6b", groundAccent: "#4ade80",
    platColor: "#4ade80", cardColor: "#14532d", cardAccent: "#4ade80",
  },
  2: {
    skyTop: "#0c1a3a", skyBottom: "#0d3060",
    groundColor: "#1e3a5f", groundAccent: "#38bdf8",
    platColor: "#38bdf8", cardColor: "#0c2d48", cardAccent: "#38bdf8",
  },
  3: {
    skyTop: "#1a0a2e", skyBottom: "#2e1065",
    groundColor: "#3b1f6b", groundAccent: "#a78bfa",
    platColor: "#a78bfa", cardColor: "#2e1065", cardAccent: "#a78bfa",
  },
  4: {
    skyTop: "#1a0000", skyBottom: "#3b0000",
    groundColor: "#4a1010", groundAccent: "#f87171",
    platColor: "#f87171", cardColor: "#450a0a", cardAccent: "#f87171",
  },
  5: {
    skyTop: "#1a1200", skyBottom: "#2d1f00",
    groundColor: "#3d2a00", groundAccent: "#fbbf24",
    platColor: "#fbbf24", cardColor: "#2d1f00", cardAccent: "#fbbf24",
  },
  6: {
    skyTop: "#000000", skyBottom: "#06001a",
    groundColor: "#0d0020", groundAccent: "#e879f9",
    platColor: "#e879f9", cardColor: "#120025", cardAccent: "#e879f9",
  },
};

function coin(id: number, x: number, y: number): Omit<Coin, "collected"> {
  return { id, x, y, radius: 10 };
}

function enemy(
  id: number, x: number, minX: number, maxX: number, speed: number, y: number
): Enemy {
  return { id, x, y, width: 34, height: 32, velX: speed, speed, minX, maxX, facingRight: true };
}

export const LEVELS: LevelDef[] = [
  {
    id: 1,
    name: "Green Hills",
    subtitle: "A gentle start",
    difficulty: 1,
    theme: THEMES[1],
    worldWidth: 3600,
    buildPlatforms: (ch) => [
      { id: 0,  x: 0,    y: ch - 60,  width: 600,  height: 60 },
      { id: 1,  x: 700,  y: ch - 60,  width: 500,  height: 60 },
      { id: 2,  x: 1300, y: ch - 60,  width: 500,  height: 60 },
      { id: 3,  x: 1900, y: ch - 60,  width: 500,  height: 60 },
      { id: 4,  x: 2500, y: ch - 60,  width: 600,  height: 60 },
      { id: 5,  x: 3200, y: ch - 60,  width: 400,  height: 60 },
      { id: 6,  x: 200,  y: ch - 180, width: 160,  height: 20, color: "#4ade80" },
      { id: 7,  x: 450,  y: ch - 300, width: 140,  height: 20, color: "#4ade80" },
      { id: 8,  x: 800,  y: ch - 200, width: 160,  height: 20, color: "#4ade80" },
      { id: 9,  x: 1050, y: ch - 330, width: 140,  height: 20, color: "#4ade80" },
      { id: 10, x: 1380, y: ch - 180, width: 160,  height: 20, color: "#4ade80" },
      { id: 11, x: 1600, y: ch - 310, width: 150,  height: 20, color: "#4ade80" },
      { id: 12, x: 1980, y: ch - 200, width: 150,  height: 20, color: "#4ade80" },
      { id: 13, x: 2200, y: ch - 330, width: 140,  height: 20, color: "#4ade80" },
      { id: 14, x: 2560, y: ch - 180, width: 160,  height: 20, color: "#4ade80" },
      { id: 15, x: 2780, y: ch - 310, width: 150,  height: 20, color: "#4ade80" },
      { id: 16, x: 3240, y: ch - 200, width: 140,  height: 20, color: "#4ade80" },
    ],
    buildCoins: (ch) => [
      coin(0, 80,   ch - 100), coin(1, 120, ch - 100), coin(2, 160, ch - 100),
      coin(3, 260,  ch - 220), coin(4, 300, ch - 220),
      coin(5, 480,  ch - 340), coin(6, 520, ch - 340),
      coin(7, 850,  ch - 240), coin(8, 890, ch - 240),
      coin(9, 1080, ch - 370), coin(10,1120,ch - 370),
      coin(11,1400, ch - 220), coin(12,1440,ch - 220),
      coin(13,1630, ch - 350), coin(14,1670,ch - 350),
      coin(15,1800, ch - 100), coin(16,1840,ch - 100),
      coin(17,2010, ch - 240), coin(18,2050,ch - 240),
      coin(19,2230, ch - 370), coin(20,2270,ch - 370),
      coin(21,2590, ch - 220), coin(22,2630,ch - 220),
      coin(23,2810, ch - 350), coin(24,2850,ch - 350),
      coin(25,3260, ch - 240), coin(26,3300,ch - 240),
      coin(27,3350, ch - 100), coin(28,3390,ch - 100), coin(29,3430,ch - 100),
    ],
    // 3 slow enemies on wide ground platforms
    buildEnemies: (ch) => [
      enemy(0,  750, 710, 1160, 60,  ch - 92),
      enemy(1, 1960, 1910, 2370, 65, ch - 92),
      enemy(2, 2650, 2510, 3060, 60, ch - 92),
    ],
  },

  {
    id: 2,
    name: "Sky Docks",
    subtitle: "Take to the skies",
    difficulty: 2,
    theme: THEMES[2],
    worldWidth: 3800,
    buildPlatforms: (ch) => [
      { id: 0,  x: 0,    y: ch - 60,  width: 400,  height: 60 },
      { id: 1,  x: 500,  y: ch - 60,  width: 300,  height: 60 },
      { id: 2,  x: 900,  y: ch - 60,  width: 280,  height: 60 },
      { id: 3,  x: 1300, y: ch - 60,  width: 300,  height: 60 },
      { id: 4,  x: 1750, y: ch - 60,  width: 280,  height: 60 },
      { id: 5,  x: 2150, y: ch - 60,  width: 350,  height: 60 },
      { id: 6,  x: 2650, y: ch - 60,  width: 300,  height: 60 },
      { id: 7,  x: 3100, y: ch - 60,  width: 700,  height: 60 },
      { id: 8,  x: 150,  y: ch - 200, width: 130,  height: 20, color: "#38bdf8" },
      { id: 9,  x: 400,  y: ch - 320, width: 120,  height: 20, color: "#38bdf8" },
      { id: 10, x: 600,  y: ch - 200, width: 130,  height: 20, color: "#38bdf8" },
      { id: 11, x: 800,  y: ch - 350, width: 120,  height: 20, color: "#38bdf8" },
      { id: 12, x: 1000, y: ch - 220, width: 130,  height: 20, color: "#38bdf8" },
      { id: 13, x: 1180, y: ch - 380, width: 110,  height: 20, color: "#38bdf8" },
      { id: 14, x: 1380, y: ch - 220, width: 130,  height: 20, color: "#38bdf8" },
      { id: 15, x: 1570, y: ch - 360, width: 120,  height: 20, color: "#38bdf8" },
      { id: 16, x: 1830, y: ch - 210, width: 130,  height: 20, color: "#38bdf8" },
      { id: 17, x: 2020, y: ch - 360, width: 120,  height: 20, color: "#38bdf8" },
      { id: 18, x: 2220, y: ch - 220, width: 130,  height: 20, color: "#38bdf8" },
      { id: 19, x: 2420, y: ch - 370, width: 120,  height: 20, color: "#38bdf8" },
      { id: 20, x: 2700, y: ch - 200, width: 130,  height: 20, color: "#38bdf8" },
      { id: 21, x: 2880, y: ch - 360, width: 110,  height: 20, color: "#38bdf8" },
      { id: 22, x: 3150, y: ch - 230, width: 130,  height: 20, color: "#38bdf8" },
      { id: 23, x: 3400, y: ch - 370, width: 120,  height: 20, color: "#38bdf8" },
    ],
    buildCoins: (ch) => [
      coin(0,  80,  ch-100), coin(1,  120, ch-100),
      coin(2,  190, ch-240), coin(3,  230, ch-240),
      coin(4,  430, ch-360), coin(5,  470, ch-360),
      coin(6,  640, ch-240), coin(7,  680, ch-240),
      coin(8,  830, ch-390), coin(9,  870, ch-390),
      coin(10, 1040,ch-260), coin(11, 1080,ch-260),
      coin(12, 1210,ch-420), coin(13, 1250,ch-420),
      coin(14, 1410,ch-260), coin(15, 1450,ch-260),
      coin(16, 1600,ch-400), coin(17, 1640,ch-400),
      coin(18, 1860,ch-250), coin(19, 1900,ch-250),
      coin(20, 2050,ch-400), coin(21, 2090,ch-400),
      coin(22, 2250,ch-260), coin(23, 2290,ch-260),
      coin(24, 2450,ch-410), coin(25, 2490,ch-410),
      coin(26, 2730,ch-240), coin(27, 2770,ch-240),
      coin(28, 2910,ch-400), coin(29, 2950,ch-400),
      coin(30, 3180,ch-270), coin(31, 3430,ch-410),
      coin(32, 3500,ch-100), coin(33, 3550,ch-100), coin(34, 3600,ch-100),
    ],
    // 4 enemies — two on ground, two on wide floating platforms
    buildEnemies: (ch) => [
      enemy(0,  520, 510, 756,  75, ch - 92),
      enemy(1, 1310, 1305, 1556, 80, ch - 92),
      enemy(2, 2170, 2155, 2456, 80, ch - 92),
      enemy(3, 3200, 3105, 3756, 85, ch - 92),
    ],
  },

  {
    id: 3,
    name: "Mystic Spires",
    subtitle: "Don't look down",
    difficulty: 3,
    theme: THEMES[3],
    worldWidth: 4000,
    buildPlatforms: (ch) => [
      { id: 0,  x: 0,    y: ch - 60,  width: 300,  height: 60 },
      { id: 1,  x: 400,  y: ch - 150, width: 100,  height: 20, color: "#a78bfa" },
      { id: 2,  x: 580,  y: ch - 250, width: 100,  height: 20, color: "#a78bfa" },
      { id: 3,  x: 760,  y: ch - 180, width: 100,  height: 20, color: "#a78bfa" },
      { id: 4,  x: 940,  y: ch - 320, width: 100,  height: 20, color: "#a78bfa" },
      { id: 5,  x: 1120, y: ch - 220, width: 100,  height: 20, color: "#a78bfa" },
      { id: 6,  x: 1300, y: ch - 60,  width: 300,  height: 60 },
      { id: 7,  x: 1700, y: ch - 60,  width: 100,  height: 60 },
      { id: 8,  x: 1880, y: ch - 200, width: 100,  height: 20, color: "#a78bfa" },
      { id: 9,  x: 2060, y: ch - 330, width: 100,  height: 20, color: "#a78bfa" },
      { id: 10, x: 2240, y: ch - 200, width: 100,  height: 20, color: "#a78bfa" },
      { id: 11, x: 2420, y: ch - 350, width: 100,  height: 20, color: "#a78bfa" },
      { id: 12, x: 2600, y: ch - 60,  width: 200,  height: 60 },
      { id: 13, x: 2880, y: ch - 140, width: 100,  height: 20, color: "#a78bfa" },
      { id: 14, x: 3060, y: ch - 280, width: 100,  height: 20, color: "#a78bfa" },
      { id: 15, x: 3240, y: ch - 170, width: 100,  height: 20, color: "#a78bfa" },
      { id: 16, x: 3420, y: ch - 320, width: 100,  height: 20, color: "#a78bfa" },
      { id: 17, x: 3600, y: ch - 200, width: 100,  height: 20, color: "#a78bfa" },
      { id: 18, x: 3780, y: ch - 60,  width: 220,  height: 60 },
    ],
    buildCoins: (ch) => [
      coin(0,  60,  ch-100), coin(1, 100,  ch-100), coin(2,  140, ch-100),
      coin(3,  435, ch-190), coin(4,  620, ch-290), coin(5,  800, ch-220),
      coin(6,  975, ch-360), coin(7, 1020, ch-360), coin(8, 1155, ch-260),
      coin(9, 1350, ch-100), coin(10,1390, ch-100),
      coin(11,1735, ch-100),
      coin(12,1915, ch-240), coin(13,2095, ch-370), coin(14,2275, ch-240),
      coin(15,2455, ch-390), coin(16,2500, ch-390),
      coin(17,2635, ch-100), coin(18,2675, ch-100),
      coin(19,2915, ch-180), coin(20,3095, ch-320),
      coin(21,3275, ch-210), coin(22,3455, ch-360),
      coin(23,3635, ch-240), coin(24,3675, ch-240),
      coin(25,3810, ch-100), coin(26,3860, ch-100), coin(27,3900, ch-100),
    ],
    // 4 enemies — on the rest pads + one on a spire
    buildEnemies: (ch) => [
      enemy(0, 1340, 1305, 1560, 90,  ch - 92),
      enemy(1, 2620, 2605, 2760, 95,  ch - 92),
      enemy(2, 3800, 3785, 3962, 100, ch - 92),
      enemy(3,  940, 940, 1000,  80,  ch - 320 - 32),  // on floating platform id 4
    ],
  },

  {
    id: 4,
    name: "Lava Run",
    subtitle: "One wrong step...",
    difficulty: 4,
    theme: THEMES[4],
    worldWidth: 4200,
    buildPlatforms: (ch) => [
      { id: 0,  x: 0,    y: ch - 60,  width: 280,  height: 60 },
      { id: 1,  x: 360,  y: ch - 120, width: 80,   height: 20, color: "#f87171" },
      { id: 2,  x: 520,  y: ch - 220, width: 80,   height: 20, color: "#f87171" },
      { id: 3,  x: 680,  y: ch - 140, width: 80,   height: 20, color: "#f87171" },
      { id: 4,  x: 840,  y: ch - 260, width: 80,   height: 20, color: "#f87171" },
      { id: 5,  x: 1000, y: ch - 160, width: 80,   height: 20, color: "#f87171" },
      { id: 6,  x: 1160, y: ch - 300, width: 80,   height: 20, color: "#f87171" },
      { id: 7,  x: 1320, y: ch - 60,  width: 160,  height: 60 },
      { id: 8,  x: 1560, y: ch - 180, width: 80,   height: 20, color: "#f87171" },
      { id: 9,  x: 1720, y: ch - 310, width: 80,   height: 20, color: "#f87171" },
      { id: 10, x: 1880, y: ch - 180, width: 80,   height: 20, color: "#f87171" },
      { id: 11, x: 2040, y: ch - 330, width: 80,   height: 20, color: "#f87171" },
      { id: 12, x: 2200, y: ch - 60,  width: 160,  height: 60 },
      { id: 13, x: 2440, y: ch - 200, width: 80,   height: 20, color: "#f87171" },
      { id: 14, x: 2600, y: ch - 340, width: 80,   height: 20, color: "#f87171" },
      { id: 15, x: 2760, y: ch - 200, width: 80,   height: 20, color: "#f87171" },
      { id: 16, x: 2920, y: ch - 350, width: 80,   height: 20, color: "#f87171" },
      { id: 17, x: 3080, y: ch - 60,  width: 160,  height: 60 },
      { id: 18, x: 3320, y: ch - 180, width: 80,   height: 20, color: "#f87171" },
      { id: 19, x: 3480, y: ch - 320, width: 80,   height: 20, color: "#f87171" },
      { id: 20, x: 3640, y: ch - 190, width: 80,   height: 20, color: "#f87171" },
      { id: 21, x: 3800, y: ch - 350, width: 80,   height: 20, color: "#f87171" },
      { id: 22, x: 3960, y: ch - 60,  width: 240,  height: 60 },
    ],
    buildCoins: (ch) => [
      coin(0,  60,  ch-100), coin(1,  120, ch-100),
      coin(2,  390, ch-160), coin(3,  555, ch-260),
      coin(4,  715, ch-180), coin(5,  875, ch-300),
      coin(6,  1035,ch-200), coin(7,  1195,ch-340),
      coin(8,  1370,ch-100), coin(9,  1410,ch-100),
      coin(10, 1595,ch-220), coin(11, 1755,ch-350),
      coin(12, 1915,ch-220), coin(13, 2075,ch-370),
      coin(14, 2240,ch-100), coin(15, 2280,ch-100),
      coin(16, 2475,ch-240), coin(17, 2635,ch-380),
      coin(18, 2795,ch-240), coin(19, 2955,ch-390),
      coin(20, 3115,ch-100), coin(21, 3155,ch-100),
      coin(22, 3355,ch-220), coin(23, 3515,ch-360),
      coin(24, 3675,ch-230), coin(25, 3835,ch-390),
      coin(26, 3990,ch-100), coin(27, 4040,ch-100), coin(28,4080,ch-100),
    ],
    // 5 enemies — on the ground rest pads, speeding up
    buildEnemies: (ch) => [
      enemy(0,   20,   5, 240, 100, ch - 92),
      enemy(1, 1345, 1325, 1446, 110, ch - 92),
      enemy(2, 2220, 2205, 2326, 115, ch - 92),
      enemy(3, 3100, 3085, 3206, 120, ch - 92),
      enemy(4, 3990, 3965, 4166, 125, ch - 92),
    ],
  },

  {
    id: 5,
    name: "Golden Summit",
    subtitle: "The final challenge",
    difficulty: 5,
    theme: THEMES[5],
    worldWidth: 4500,
    buildPlatforms: (ch) => [
      { id: 0,  x: 0,    y: ch - 60,  width: 240,  height: 60 },
      { id: 1,  x: 320,  y: ch - 140, width: 80,   height: 20, color: "#fbbf24" },
      { id: 2,  x: 480,  y: ch - 260, width: 80,   height: 20, color: "#fbbf24" },
      { id: 3,  x: 640,  y: ch - 160, width: 80,   height: 20, color: "#fbbf24" },
      { id: 4,  x: 800,  y: ch - 320, width: 80,   height: 20, color: "#fbbf24" },
      { id: 5,  x: 960,  y: ch - 60,  width: 100,  height: 60 },
      { id: 6,  x: 1140, y: ch - 200, width: 80,   height: 20, color: "#fbbf24" },
      { id: 7,  x: 1300, y: ch - 360, width: 80,   height: 20, color: "#fbbf24" },
      { id: 8,  x: 1460, y: ch - 220, width: 80,   height: 20, color: "#fbbf24" },
      { id: 9,  x: 1620, y: ch - 380, width: 80,   height: 20, color: "#fbbf24" },
      { id: 10, x: 1800, y: ch - 60,  width: 100,  height: 60 },
      { id: 11, x: 1980, y: ch - 160, width: 80,   height: 20, color: "#fbbf24" },
      { id: 12, x: 2140, y: ch - 310, width: 80,   height: 20, color: "#fbbf24" },
      { id: 13, x: 2300, y: ch - 160, width: 80,   height: 20, color: "#fbbf24" },
      { id: 14, x: 2460, y: ch - 360, width: 80,   height: 20, color: "#fbbf24" },
      { id: 15, x: 2640, y: ch - 60,  width: 100,  height: 60 },
      { id: 16, x: 2820, y: ch - 200, width: 80,   height: 20, color: "#fbbf24" },
      { id: 17, x: 2980, y: ch - 380, width: 80,   height: 20, color: "#fbbf24" },
      { id: 18, x: 3140, y: ch - 220, width: 80,   height: 20, color: "#fbbf24" },
      { id: 19, x: 3300, y: ch - 400, width: 80,   height: 20, color: "#fbbf24" },
      { id: 20, x: 3480, y: ch - 60,  width: 100,  height: 60 },
      { id: 21, x: 3660, y: ch - 180, width: 80,   height: 20, color: "#fbbf24" },
      { id: 22, x: 3820, y: ch - 360, width: 80,   height: 20, color: "#fbbf24" },
      { id: 23, x: 3980, y: ch - 200, width: 80,   height: 20, color: "#fbbf24" },
      { id: 24, x: 4140, y: ch - 400, width: 80,   height: 20, color: "#fbbf24" },
      { id: 25, x: 4260, y: ch - 60,  width: 240,  height: 60 },
    ],
    buildCoins: (ch) => [
      coin(0,  50,  ch-100), coin(1,  90,  ch-100),
      coin(2,  355, ch-180), coin(3,  515, ch-300),
      coin(4,  675, ch-200), coin(5,  835, ch-360),
      coin(6,  995, ch-100),
      coin(7,  1175,ch-240), coin(8,  1335,ch-400),
      coin(9,  1495,ch-260), coin(10, 1655,ch-420),
      coin(11, 1835,ch-100),
      coin(12, 2015,ch-200), coin(13, 2175,ch-350),
      coin(14, 2335,ch-200), coin(15, 2495,ch-400),
      coin(16, 2675,ch-100),
      coin(17, 2855,ch-240), coin(18, 3015,ch-420),
      coin(19, 3175,ch-260), coin(20, 3335,ch-440),
      coin(21, 3515,ch-100),
      coin(22, 3695,ch-220), coin(23, 3855,ch-400),
      coin(24, 4015,ch-240), coin(25, 4175,ch-440),
      coin(26, 4290,ch-100), coin(27, 4340,ch-100), coin(28,4380,ch-100),
    ],
    // 6 enemies — on each rest pad, getting faster
    buildEnemies: (ch) => [
      enemy(0,   20,   5, 202, 110, ch - 92),
      enemy(1,  965, 962, 1022, 120, ch - 92),
      enemy(2, 1810, 1804, 1862, 125, ch - 92),
      enemy(3, 2650, 2644, 2702, 130, ch - 92),
      enemy(4, 3490, 3484, 3542, 135, ch - 92),
      enemy(5, 4360, 4264, 4466, 140, ch - 92),
    ],
  },

  // ── SECRET LEVEL ────────────────────────────────────────────────────────────
  {
    id: 6,
    name: "The Void",
    subtitle: "Beyond the stars",
    difficulty: 5,
    theme: THEMES[6],
    worldWidth: 5200,
    buildPlatforms: (ch) => [
      { id: 0,  x: 0,    y: ch - 60,  width: 220,  height: 60 },
      { id: 1,  x: 300,  y: ch - 120, width: 70,   height: 20, color: "#e879f9" },
      { id: 2,  x: 450,  y: ch - 200, width: 70,   height: 20, color: "#c026d3" },
      { id: 3,  x: 600,  y: ch - 300, width: 70,   height: 20, color: "#a855f7" },
      { id: 4,  x: 750,  y: ch - 220, width: 70,   height: 20, color: "#818cf8" },
      { id: 5,  x: 900,  y: ch - 350, width: 70,   height: 20, color: "#38bdf8" },
      { id: 6,  x: 1040, y: ch - 60,  width: 180,  height: 60 },
      { id: 7,  x: 1300, y: ch - 170, width: 65,   height: 20, color: "#e879f9" },
      { id: 8,  x: 1450, y: ch - 310, width: 65,   height: 20, color: "#c026d3" },
      { id: 9,  x: 1600, y: ch - 180, width: 65,   height: 20, color: "#a855f7" },
      { id: 10, x: 1750, y: ch - 360, width: 65,   height: 20, color: "#818cf8" },
      { id: 11, x: 1900, y: ch - 200, width: 65,   height: 20, color: "#38bdf8" },
      { id: 12, x: 2050, y: ch - 400, width: 65,   height: 20, color: "#e879f9" },
      { id: 13, x: 2190, y: ch - 60,  width: 160,  height: 60 },
      { id: 14, x: 2440, y: ch - 250, width: 60,   height: 20, color: "#c026d3" },
      { id: 15, x: 2580, y: ch - 160, width: 60,   height: 20, color: "#a855f7" },
      { id: 16, x: 2720, y: ch - 380, width: 60,   height: 20, color: "#818cf8" },
      { id: 17, x: 2860, y: ch - 240, width: 60,   height: 20, color: "#38bdf8" },
      { id: 18, x: 3000, y: ch - 420, width: 60,   height: 20, color: "#e879f9" },
      { id: 19, x: 3140, y: ch - 280, width: 60,   height: 20, color: "#c026d3" },
      { id: 20, x: 3280, y: ch - 60,  width: 160,  height: 60 },
      { id: 21, x: 3530, y: ch - 200, width: 55,   height: 20, color: "#e879f9" },
      { id: 22, x: 3670, y: ch - 380, width: 55,   height: 20, color: "#a855f7" },
      { id: 23, x: 3810, y: ch - 160, width: 55,   height: 20, color: "#818cf8" },
      { id: 24, x: 3950, y: ch - 420, width: 55,   height: 20, color: "#38bdf8" },
      { id: 25, x: 4090, y: ch - 240, width: 55,   height: 20, color: "#c026d3" },
      { id: 26, x: 4230, y: ch - 400, width: 55,   height: 20, color: "#e879f9" },
      { id: 27, x: 4370, y: ch - 180, width: 55,   height: 20, color: "#a855f7" },
      { id: 28, x: 4510, y: ch - 360, width: 55,   height: 20, color: "#818cf8" },
      { id: 29, x: 4700, y: ch - 60,  width: 500,  height: 60 },
    ],
    buildCoins: (ch) => [
      coin(0,  60,  ch-100), coin(1, 110, ch-100),
      coin(2,  330, ch-160), coin(3,  480, ch-240),
      coin(4,  630, ch-340), coin(5,  780, ch-260),
      coin(6,  930, ch-390), coin(7,  970, ch-390),
      coin(8, 1080, ch-100), coin(9, 1120, ch-100),
      coin(10,1330, ch-210), coin(11,1480, ch-350),
      coin(12,1630, ch-220), coin(13,1780, ch-400),
      coin(14,1930, ch-240), coin(15,2080, ch-440),
      coin(16,2230, ch-100), coin(17,2270, ch-100),
      coin(18,2470, ch-290), coin(19,2610, ch-200),
      coin(20,2750, ch-420), coin(21,2890, ch-280),
      coin(22,3030, ch-460), coin(23,3170, ch-320),
      coin(24,3320, ch-100), coin(25,3360, ch-100),
      coin(26,3560, ch-240), coin(27,3700, ch-420),
      coin(28,3840, ch-200), coin(29,3980, ch-460),
      coin(30,4120, ch-280), coin(31,4260, ch-440),
      coin(32,4400, ch-220), coin(33,4540, ch-400),
      coin(34,4740, ch-100), coin(35,4790, ch-100),
      coin(36,4840, ch-100), coin(37,4890, ch-100), coin(38,4940, ch-100),
    ],
    // 6 fast enemies across the rest pads
    buildEnemies: (ch) => [
      enemy(0,   20,   5, 182, 130, ch - 92),
      enemy(1, 1060, 1044, 1186, 140, ch - 92),
      enemy(2, 2210, 2194, 2316, 150, ch - 92),
      enemy(3, 3300, 3284, 3406, 155, ch - 92),
      enemy(4, 4780, 4704, 5150, 130, ch - 92),
      enemy(5, 4970, 4704, 5150, 148, ch - 92),
    ],
  },
];

export const MAIN_LEVEL_IDS = [1, 2, 3, 4, 5];
export const SECRET_LEVEL_ID = 6;
