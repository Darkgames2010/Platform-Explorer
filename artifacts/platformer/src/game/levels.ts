import { Platform, Coin, Enemy, Checkpoint, LavaVent, IceVent } from "./types";

export interface TutorialHint {
  x: number;
  text: string;
  subtext?: string;
}

export interface LevelDef {
  id: number;
  name: string;
  subtitle: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  theme: LevelTheme;
  worldWidth: number;
  /** Only set for vertical (bottom-to-top) levels; omit for standard horizontal levels */
  worldHeight?: number;
  /** Y coordinate of the goal portal's base; defaults to canvasHeight-60 */
  goalY?: number;
  buildPlatforms: (ch: number) => Platform[];
  buildCoins: (ch: number) => Omit<Coin, "collected">[];
  buildEnemies: (ch: number) => Enemy[];
  buildCheckpoints: (ch: number) => Checkpoint[];
  buildLavaVents?: (ch: number) => LavaVent[];
  buildIceVents?: (ch: number) => IceVent[];
  tutorialHints?: TutorialHint[];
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
  [-2]: {
    skyTop: "#000000", skyBottom: "#0a0014",
    groundColor: "#0b001a", groundAccent: "#6b21a8",
    platColor: "#581c87", cardColor: "#02000a", cardAccent: "#a78bfa",
  },
  [-1]: {
    skyTop: "#000000", skyBottom: "#05000f",
    groundColor: "#0a0015", groundAccent: "#7c3aed",
    platColor: "#5b21b6", cardColor: "#03000a", cardAccent: "#7c3aed",
  },
  0: {
    skyTop: "#071a0e", skyBottom: "#0d2e1a",
    groundColor: "#1e5c2e", groundAccent: "#4ade80",
    platColor: "#5eff5e", cardColor: "#0b2212", cardAccent: "#4ade80",
  },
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
    skyTop: "#071a07", skyBottom: "#0f2e0f",
    groundColor: "#1a3d1a", groundAccent: "#4ade80",
    platColor: "#4ade80", cardColor: "#0a1f0a", cardAccent: "#4ade80",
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

/** Lava vent: shoots a fireball every `interval` seconds, staggered by `offset` */
function vent(id: number, x: number, offset: number, interval = 2.0): LavaVent {
  return { id, x, timer: offset, interval };
}

/** Ice vent: shoots a horizontal ice ball every `interval` seconds */
function iceVent(id: number, x: number, y: number, velX: number, offset: number, interval = 3.0): IceVent {
  return { id, x, y, velX, timer: offset, interval };
}

/** Spike strip sitting on top of the ground surface (y = ch-76, height = 16) */
function spike(id: number, x: number, ch: number, width = 52): Platform {
  return { id, x, y: ch - 76, width, height: 16, spikes: true };
}

/** Flying enemy: hovers in the air and shoots at the player */
function flyingEnemy(
  id: number, x: number, y: number, minX: number, maxX: number,
  speed: number, shootInterval: number, shootOffset: number
): Enemy {
  return {
    id, x, y, width: 36, height: 36,
    velX: speed, speed, minX, maxX, facingRight: true,
    flying: true, shootTimer: shootOffset, shootInterval,
  };
}

/** Chasing enemy: like flyingEnemy but actively tracks the player horizontally */
function chasingEnemy(
  id: number, x: number, y: number, minX: number, maxX: number,
  speed: number, shootInterval: number, shootOffset: number
): Enemy {
  return { ...flyingEnemy(id, x, y, minX, maxX, speed, shootInterval, shootOffset), chasing: true };
}

/** Bombing enemy: like flyingEnemy but drops projectiles straight down */
function bomberEnemy(
  id: number, x: number, y: number, minX: number, maxX: number,
  speed: number, shootInterval: number, shootOffset: number
): Enemy {
  return { ...flyingEnemy(id, x, y, minX, maxX, speed, shootInterval, shootOffset), bombing: true };
}

export const LEVELS: LevelDef[] = [
  // ── ABYSS (level -1) — vertical bottom-to-top climb ─────────────────────────
  // worldHeight 5400 — all y-values are world-space (0 = top, 5400 = bottom).
  // Zone layout (top→bottom): Goal(80) → Z6(270–1880) → Z5(2020–3040) →
  //   Z4(3190–3790) → Z3(3940–4400) → Z2(4550–4850) → Z1(5000–5170) → Floor(5340)
  {
    id: -1,
    name: "Abyss",
    subtitle: "Darkness swallows everything",
    difficulty: 5,
    theme: THEMES[-1],
    worldWidth: 800,
    worldHeight: 5400,
    goalY: 50,
    buildPlatforms: (_ch) => [
      // ── Starting floor ────────────────────────────────────────────────────────
      { id: 0,  x: 0,   y: 5340, width: 800, height: 60 },   // bottom floor
      // ── Zone 1 (Easy, y 5000–5340) — wide platforms, H-gap ≈ 140 px ──────────
      { id: 1,  x: 470, y: 5170, width: 220, height: 20 },   // R
      { id: 2,  x: 110, y: 5000, width: 220, height: 20 },   // L
      // ── Zone 2 (Easy–Medium, y 4550–5000) — H-gap ≈ 115–125 px ───────────────
      { id: 3,  x: 455, y: 4850, width: 200, height: 20 },   // R
      { id: 4,  x: 125, y: 4700, width: 200, height: 20 },   // L
      { id: 5,  x: 440, y: 4550, width: 190, height: 20 },   // R [checkpoint 1]
      // ── Zone 3 (Medium, y 3940–4550) — H-gap ≈ 125–130 px ───────────────────
      { id: 6,  x: 140, y: 4400, width: 180, height: 20 },   // L
      { id: 7,  x: 445, y: 4250, width: 170, height: 20 },   // R
      { id: 8,  x: 155, y: 4100, width: 160, height: 20 },   // L
      { id: 9,  x: 445, y: 3940, width: 160, height: 20 },   // R [checkpoint 2]
      // ── Zone 4 (Hard, y 3190–3940) — H-gap ≈ 130–140 px ─────────────────────
      { id: 10, x: 160, y: 3790, width: 150, height: 20 },   // L
      { id: 11, x: 440, y: 3640, width: 140, height: 20 },   // R
      { id: 12, x: 175, y: 3490, width: 130, height: 20 },   // L
      { id: 13, x: 440, y: 3340, width: 130, height: 20 },   // R
      { id: 14, x: 180, y: 3190, width: 120, height: 20 },   // L
      // ── Zone 5 (Very Hard, y 2020–3190) — H-gap ≈ 95–130 px ─────────────────
      { id: 15, x: 430, y: 3040, width: 110, height: 20 },   // R
      { id: 16, x: 190, y: 2890, width: 110, height: 20 },   // L
      { id: 17, x: 425, y: 2740, width: 100, height: 20 },   // R
      { id: 18, x: 195, y: 2590, width: 100, height: 20 },   // L
      { id: 19, x: 415, y: 2440, width: 100, height: 20 },   // R
      { id: 20, x: 200, y: 2290, width: 100, height: 20 },   // L
      { id: 21, x: 410, y: 2140, width: 100, height: 20 },   // R
      { id: 22, x: 205, y: 2020, width: 110, height: 20 },   // L [checkpoint 3]
      // ── Zone 6 (Extreme, y 270–2020) — H-gap ≈ 75–100 px ────────────────────
      { id: 24, x: 400, y: 1880, width: 90,  height: 20 },   // R
      { id: 25, x: 215, y: 1740, width: 85,  height: 20 },   // L
      { id: 26, x: 395, y: 1600, width: 80,  height: 20 },   // R
      { id: 27, x: 220, y: 1470, width: 80,  height: 20 },   // L
      { id: 28, x: 390, y: 1340, width: 80,  height: 20 },   // R
      { id: 29, x: 225, y: 1210, width: 75,  height: 20 },   // L
      { id: 30, x: 390, y: 1080, width: 75,  height: 20 },   // R
      { id: 31, x: 228, y: 960,  width: 75,  height: 20 },   // L
      { id: 32, x: 385, y: 840,  width: 70,  height: 20 },   // R
      { id: 33, x: 235, y: 720,  width: 70,  height: 20 },   // L
      { id: 34, x: 380, y: 600,  width: 70,  height: 20 },   // R
      { id: 35, x: 238, y: 490,  width: 65,  height: 20 },   // L
      { id: 36, x: 380, y: 380,  width: 65,  height: 20 },   // R
      { id: 37, x: 242, y: 270,  width: 65,  height: 20 },   // L
      // ── Approach steps to goal (top) ─────────────────────────────────────────
      { id: 39, x: 350, y: 160,  width: 90,  height: 20 },   // R bridge to goal
      { id: 40, x: 580, y: 50,   width: 220, height: 20 },   // portal landing
    ],
    buildCoins: (_ch) => [
      // One coin per stepping platform, centred at platformCentreX and platformY−25
      // Zone 1
      coin(0,  580, 5145), coin(1,  220, 4975),
      // Zone 2
      coin(2,  555, 4825), coin(3,  225, 4675), coin(4,  535, 4525),
      // Zone 3
      coin(5,  230, 4375), coin(6,  530, 4225), coin(7,  235, 4075), coin(8,  525, 3915),
      // Zone 4
      coin(9,  235, 3765), coin(10, 510, 3615), coin(11, 240, 3465),
      coin(12, 505, 3315), coin(13, 240, 3165),
      // Zone 5
      coin(14, 485, 3015), coin(15, 245, 2865), coin(16, 475, 2715),
      coin(17, 245, 2565), coin(18, 465, 2415), coin(19, 250, 2265),
      coin(20, 460, 2115), coin(21, 260, 1995),
      // Zone 6
      coin(22, 445, 1855), coin(23, 257, 1715), coin(24, 435, 1575),
      coin(25, 260, 1445), coin(26, 430, 1315), coin(27, 262, 1185),
      coin(28, 427, 1055), coin(29, 265, 935),  coin(30, 420, 815),
      coin(31, 270, 695),  coin(32, 415, 575),  coin(33, 270, 465),
      coin(34, 412, 355),  coin(35, 274, 245),
      coin(36, 395, 135), coin(37, 690,  25),  // approach + portal platform
    ],
    buildEnemies: (_ch) => [
      // ── Standard flying enemies (patrol full width, shoot at player) ───────────
      flyingEnemy(0, 400, 4900, 80, 700, 70, 3.0, 0.0),   // Zone 1
      flyingEnemy(1, 200, 4480, 80, 700, 75, 2.8, 0.8),   // Zone 2
      flyingEnemy(2, 600, 4020, 80, 700, 80, 2.6, 1.4),   // Zone 3
      flyingEnemy(3, 300, 3560, 80, 700, 85, 2.5, 0.4),   // Zone 4
      flyingEnemy(4, 550, 2860, 80, 700, 88, 2.4, 1.2),   // Zone 5
      flyingEnemy(5, 200, 2350, 80, 700, 92, 2.2, 0.6),   // Zone 5 top
      flyingEnemy(6, 350, 1700, 80, 700, 96, 2.0, 0.3),   // Zone 6 lower
      flyingEnemy(7, 600, 1000, 80, 700,100, 1.8, 0.8),   // Zone 6 mid
      flyingEnemy(8, 200,  400, 80, 700,104, 1.6, 0.3),   // Zone 6 top
      // ── Chasing enemies (track player X, still shoot) ─────────────────────────
      chasingEnemy(21, 370, 3860, 150, 620, 110, 2.5, 0.5),  // Zone 3/4 border
      chasingEnemy(22, 340, 2380, 150, 620, 118, 2.2, 1.2),  // Zone 5
      // ── Bomber enemies (hover and drop projectiles downward) ──────────────────
      bomberEnemy(23, 290, 1490, 150, 560,  90, 2.8, 0.4),   // Zone 6 lower
      bomberEnemy(24, 400,  740, 150, 560,  96, 2.5, 1.1),   // Zone 6 upper
      // ── Ground enemies (patrol on their platform) ─────────────────────────────
      enemy(9,  540, 470, 690,  44, 5138),  // Zone 1 R — p1
      enemy(10, 120, 110, 330,  40, 4968),  // Zone 1 L — p2
      enemy(11, 510, 455, 655,  48, 4818),  // Zone 2 R — p3
      enemy(12, 135, 125, 325,  42, 4668),  // Zone 2 L — p4
      enemy(13, 500, 445, 615,  50, 4218),  // Zone 3 R — p7
      enemy(14, 170, 155, 315,  46, 4068),  // Zone 3 L — p8
      enemy(15, 500, 440, 580,  52, 3608),  // Zone 4 R — p11
      enemy(16, 500, 440, 570,  48, 3308),  // Zone 4 R — p13
      enemy(17, 410, 400, 490,  55, 1848),  // Zone 6 — p24
      enemy(18, 225, 215, 300,  52, 1708),  // Zone 6 — p25
      enemy(19, 405, 395, 475,  58, 1568),  // Zone 6 — p26
      enemy(20, 230, 220, 300,  55, 1438),  // Zone 6 — p27
    ],
    buildCheckpoints: (_ch) => [
      { id: 0, x: 535, y: 4550, activated: false },   // p5 centre (x:440 w:190)
      { id: 1, x: 525, y: 3940, activated: false },   // p9 centre (x:445 w:160)
      { id: 2, x: 260, y: 2020, activated: false },   // p22 centre (x:205 w:110)
    ],
  },

  // ── TUTORIAL LEVEL ───────────────────────────────────────────────────────────
  //
  //  4 separate passages, each teaching one mechanic.
  //  Each sign board is placed right next to the thing it describes.
  //
  //  ┌─ PASSAGE 1 ─┐ gap ┌─ PASSAGE 2 ─┐ gap ┌─ PASSAGE 3 ─┐ gap ┌─ PASSAGE 4 ──────────────────────┐
  //  │ Move & Jump │     │   Enemy      │     │   Spikes     │     │ Wall Jump (left pillar→spike pit  │
  //  │ (small gap) │     │ (stomp plat) │     │ (3 strips)   │     │  →right pillar, exit to goal)     │
  //  └─────────────┘     └─────────────┘     └──────────────┘     └───────────────────────────────────┘
  {
    id: 0,
    name: "Tutorial Zone",
    subtitle: "Learn the basics",
    difficulty: 1,
    theme: THEMES[0],
    worldWidth: 3360,
    tutorialHints: [
      // sign sits right before the first gap — teaches jumping
      { x: 210,  text: "Move & Jump",  subtext: "← → to move  ·  Space / ↑ to jump" },
      // sign hovers directly above the enemy's patrol path
      { x: 1210, text: "Enemy!",       subtext: "Stomp from above to defeat it!" },
      // sign is right beside the first spike strip
      { x: 1826, text: "Spikes!",      subtext: "Jump over them — they are deadly!" },
      // sign is at the entry of the wall-jump corridor, next to the left pillar
      { x: 2630, text: "Wall Jump!",   subtext: "Slide a wall, then press jump!" },
    ],
    buildPlatforms: (ch) => [
      // ── PASSAGE 1 : Move & Jump ───────────────────────────────────────────────
      //   Flat intro ground, then a 110 px gap forces the first jump.
      { id: 0,  x: 0,    y: ch - 60,  width: 360,  height: 60 },           // run-up
      { id: 1,  x: 470,  y: ch - 60,  width: 260,  height: 60 },           // landing (gap = 110 px)
      //   Elevated shelf with coins — invites the player to explore height
      { id: 10, x: 80,   y: ch - 190, width: 150,  height: 20, color: "#4ade80" },

      // ── PASSAGE 2 : Enemy ─────────────────────────────────────────────────────
      //   150 px gap separates this passage from the previous one.
      { id: 2,  x: 880,  y: ch - 60,  width: 680,  height: 60 },           // enemy ground
      //   Stomp platform directly above the enemy's patrol zone
      { id: 11, x: 1090, y: ch - 210, width: 190,  height: 20, color: "#4ade80" },

      // ── PASSAGE 3 : Spikes ────────────────────────────────────────────────────
      { id: 3,  x: 1710, y: ch - 60,  width: 640,  height: 60 },           // spike ground
      //   Three jump platforms — one above each spike strip
      { id: 12, x: 1788, y: ch - 175, width: 110,  height: 20, color: "#4ade80" },
      { id: 13, x: 1958, y: ch - 175, width: 110,  height: 20, color: "#4ade80" },
      { id: 14, x: 2128, y: ch - 175, width: 110,  height: 20, color: "#4ade80" },
      //   Three spike strips on the ground surface
      spike(200, 1800, ch),
      spike(201, 1970, ch),
      spike(202, 2140, ch),

      // ── PASSAGE 4 : Wall Jump ─────────────────────────────────────────────────
      //   Small entry platform leads right up to the left pillar.
      { id: 4,  x: 2500, y: ch - 60,  width: 230,  height: 60 },           // entry ground
      //   LEFT PILLAR — player slides its right (inner) face at x = 2752
      { id: 15, x: 2730, y: ch - 280, width: 22,   height: 220, color: "#4ade80" },
      //   Spike pit fills the entire floor between the two pillars — must wall-jump!
      { id: 220, x: 2752, y: ch - 76, width: 126,  height: 16,  spikes: true },
      //   RIGHT PILLAR — player clears this or slides its left (inner) face at x = 2878
      { id: 16, x: 2878, y: ch - 280, width: 22,   height: 220, color: "#4ade80" },
      //   Exit ground — accessible after clearing the right pillar
      { id: 5,  x: 2900, y: ch - 60,  width: 460,  height: 60 },           // exit / goal area
    ],
    buildCoins: (ch) => [
      // Passage 1 — trail leading toward the gap, two on the elevated shelf
      coin(0,  130, ch - 100), coin(1,  220, ch - 100), coin(2,  320, ch - 100),
      coin(3,  120, ch - 235), coin(4,  195, ch - 235),
      // Passage 2 — three coins on the stomp platform (reward for jumping up)
      coin(5,  1120, ch - 255), coin(6,  1185, ch - 255), coin(7,  1250, ch - 255),
      // Passage 3 — one coin above each jump platform
      coin(8,  1843, ch - 215),
      coin(9,  2013, ch - 215),
      coin(10, 2183, ch - 215),
      // Passage 4 — coins on pillar tops + one mid-air in the spike-pit crossing
      coin(11, 2741, ch - 300),   // top of left pillar
      coin(12, 2815, ch - 190),   // mid-air (reachable only during the wall-jump arc)
      coin(13, 2889, ch - 300),   // top of right pillar
      // Exit ground — loose coins leading to the goal
      coin(14, 2960, ch - 100), coin(15, 3040, ch - 100), coin(16, 3120, ch - 100),
    ],
    buildEnemies: (_ch) => [
      // Single ground enemy patrols between x = 960 and x = 1500
      enemy(0, 1060, 960, 1500, 60, _ch - 92),
    ],
    buildCheckpoints: (ch) => [
      // Single checkpoint on top of the stomp platform — player reaches it by
      // jumping up to the elevated platform in the enemy passage.
      { id: 0, x: 1185, y: ch - 210, activated: false },
    ],
  },

  // ── LEVEL 1 ─────────────────────────────────────────────────────────────────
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
      // Spike strips — placed away from all coins and checkpoints
      spike(200,  395, ch), spike(201,  960, ch), spike(202, 1600, ch),
      spike(203, 2100, ch), spike(204, 2870, ch), spike(205, 3230, ch),
    ],
    buildCoins: (ch) => [
      coin(0, 110,  ch - 100), coin(1, 150, ch - 100), coin(2, 190, ch - 100),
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
      coin(50, 650,  ch-150), coin(51, 1250, ch-150), coin(52, 1850, ch-150),
      coin(53, 2450, ch-150), coin(54, 3150, ch-150),
      coin(55, 360,  ch-400), coin(56, 580,  ch-430),
      coin(57, 1680, ch-410), coin(58, 2270, ch-440), coin(59, 2860, ch-430),
    ],
    buildEnemies: (ch) => [
      enemy(0,  750, 710, 1160, 60,  ch - 92),
      enemy(1, 1960, 1910, 2370, 65, ch - 92),
      enemy(2, 2650, 2510, 3060, 60, ch - 92),
    ],
    buildCheckpoints: (ch) => [
      { id: 0, x: 1450, y: ch - 60, activated: false },
      { id: 1, x: 2750, y: ch - 60, activated: false },
    ],
  },

  // ── LEVEL 2 ─────────────────────────────────────────────────────────────────
  {
    id: 2,
    name: "Frozen Peaks",
    subtitle: "Frozen world",
    difficulty: 2,
    theme: THEMES[2],
    worldWidth: 3800,
    buildPlatforms: (ch) => [
      { id: 0,  x: 0,    y: ch - 60,  width: 400,  height: 60, isIcy: true },
      { id: 1,  x: 500,  y: ch - 60,  width: 300,  height: 60, isIcy: true },
      { id: 2,  x: 900,  y: ch - 60,  width: 280,  height: 60, isIcy: true },
      { id: 3,  x: 1300, y: ch - 60,  width: 300,  height: 60, isIcy: true },
      { id: 4,  x: 1750, y: ch - 60,  width: 280,  height: 60, isIcy: true },
      { id: 5,  x: 2150, y: ch - 60,  width: 350,  height: 60, isIcy: true },
      { id: 6,  x: 2650, y: ch - 60,  width: 300,  height: 60, isIcy: true },
      { id: 7,  x: 3100, y: ch - 60,  width: 700,  height: 60, isIcy: true },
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
      // Spike strips
      spike(200,  290, ch), spike(201,  640, ch), spike(202, 1030, ch),
      spike(203, 1360, ch), spike(204, 1870, ch), spike(205, 2340, ch),
      spike(206, 2700, ch), spike(207, 3190, ch),
    ],
    buildCoins: (ch) => [
      coin(0,  110, ch-100), coin(1,  150, ch-100),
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
      coin(50, 450,  ch-150), coin(51, 850,  ch-150), coin(52, 1240, ch-150),
      coin(53, 1675, ch-150), coin(54, 2090, ch-150), coin(55, 2575, ch-150),
      coin(56, 3025, ch-150),
      coin(57, 620,  ch-430), coin(58, 1250, ch-460), coin(59, 2460, ch-460),
    ],
    buildEnemies: (ch) => [
      enemy(0,  520, 510, 756,  75, ch - 92),
      enemy(1, 1310, 1305, 1556, 80, ch - 92),
      enemy(2, 2170, 2155, 2456, 80, ch - 92),
      enemy(3, 3200, 3105, 3756, 85, ch - 92),
    ],
    buildCheckpoints: (ch) => [
      { id: 0, x: 1450, y: ch - 60, activated: false },
      { id: 1, x: 2800, y: ch - 60, activated: false },
    ],
    buildIceVents: (ch) => [
      // Shoots right across first section (above gap at x=400)
      iceVent(0,  420,  ch - 270, 230,  0.0, 3.0),
      // Shoots left through middle-left section
      iceVent(1, 1280,  ch - 300, -230, 1.0, 3.2),
      // Shoots right past checkpoint 1 area
      iceVent(2, 1440,  ch - 260,  230, 0.5, 2.8),
      // Shoots left through the wide gap before platform 5
      iceVent(3, 2140,  ch - 290, -230, 1.8, 3.0),
      // Shoots right through the gap after platform 5
      iceVent(4, 2460,  ch - 280,  230, 0.9, 2.6),
      // Shoots left near the end section
      iceVent(5, 3090,  ch - 300, -230, 0.3, 3.4),
    ],
  },

  // ── LEVEL 3 ─────────────────────────────────────────────────────────────────
  // Fixed: moved static platforms so movers never share x-range with them.
  // Section 1: id1 shifted left to x=340, id2→x=760, id3→x=900, id4→x=1060, id5→x=1200.
  //   Mover 100: range 460–760 (right edge) — clear of id1(340-440) and id2(760+).
  // Section 2: id10→x=2400, id11→x=2540.
  //   Mover 101: range 2160–2400 (right edge) — clear of id9(2060-2160) and id10(2400+).
  // Enemy 3 position updated to match moved platform id4.
  {
    id: 3,
    name: "Mystic Spires",
    subtitle: "Don't look down",
    difficulty: 3,
    theme: THEMES[3],
    worldWidth: 4000,
    buildPlatforms: (ch) => [
      { id: 0,  x: 0,    y: ch - 60,  width: 300,  height: 60 },
      { id: 1,  x: 340,  y: ch - 160, width: 100,  height: 20, color: "#a78bfa" },
      { id: 2,  x: 760,  y: ch - 260, width: 100,  height: 20, color: "#a78bfa" },
      { id: 3,  x: 900,  y: ch - 180, width: 100,  height: 20, color: "#a78bfa" },
      { id: 4,  x: 1060, y: ch - 320, width: 100,  height: 20, color: "#a78bfa" },
      { id: 5,  x: 1200, y: ch - 220, width: 100,  height: 20, color: "#a78bfa" },
      { id: 6,  x: 1300, y: ch - 60,  width: 300,  height: 60 },
      { id: 7,  x: 1700, y: ch - 60,  width: 100,  height: 60 },
      { id: 8,  x: 1880, y: ch - 200, width: 100,  height: 20, color: "#a78bfa" },
      { id: 9,  x: 2060, y: ch - 330, width: 100,  height: 20, color: "#a78bfa" },
      { id: 10, x: 2400, y: ch - 200, width: 100,  height: 20, color: "#a78bfa" },
      { id: 11, x: 2540, y: ch - 350, width: 100,  height: 20, color: "#a78bfa" },
      { id: 12, x: 2600, y: ch - 60,  width: 200,  height: 60 },
      { id: 13, x: 2880, y: ch - 140, width: 100,  height: 20, color: "#a78bfa" },
      { id: 14, x: 3060, y: ch - 280, width: 100,  height: 20, color: "#a78bfa" },
      { id: 15, x: 3240, y: ch - 170, width: 100,  height: 20, color: "#a78bfa" },
      { id: 16, x: 3420, y: ch - 320, width: 100,  height: 20, color: "#a78bfa" },
      { id: 17, x: 3600, y: ch - 200, width: 100,  height: 20, color: "#a78bfa" },
      { id: 18, x: 3780, y: ch - 60,  width: 220,  height: 60 },
      // Mover 100: left edge oscillates 460→680, right edge 540→760. id1 ends 440, id2 starts 760.
      { id: 100, x: 570, y: ch - 300, width: 80, height: 20, color: "#a78bfa", moveVelX: 70, moveMinX: 460, moveMaxX: 760 },
      // Mover 101: left edge oscillates 2160→2320, right edge 2240→2400. id9 ends 2160, id10 starts 2400.
      { id: 101, x: 2240, y: ch - 270, width: 80, height: 20, color: "#a78bfa", moveVelX: 85, moveMinX: 2160, moveMaxX: 2400 },
      // Spike strips
      spike(200,  240, ch), spike(201, 1520, ch),
      spike(202, 2730, ch), spike(203, 3950, ch),
    ],
    buildCoins: (ch) => [
      coin(0,  120, ch-100), coin(1, 160,  ch-100), coin(2,  200, ch-100),
      coin(3,  375, ch-200), coin(4,  800, ch-300), coin(5,  940, ch-220),
      coin(6, 1095, ch-360), coin(7, 1140, ch-360), coin(8, 1240, ch-260),
      coin(9, 1350, ch-100), coin(10,1390, ch-100),
      coin(11,1735, ch-100),
      coin(12,1915, ch-240), coin(13,2095, ch-370), coin(14,2430, ch-240),
      coin(15,2565, ch-390), coin(16,2605, ch-390),
      coin(17,2635, ch-100), coin(18,2675, ch-100),
      coin(19,2915, ch-180), coin(20,3095, ch-320),
      coin(21,3275, ch-210), coin(22,3455, ch-360),
      coin(23,3635, ch-240), coin(24,3675, ch-240),
      coin(25,3810, ch-100), coin(26,3860, ch-100), coin(27,3900, ch-100),
      coin(50, 570,  ch-400), coin(51, 620,  ch-400),
      coin(52, 2240, ch-370), coin(53, 2280, ch-370),
      coin(54, 1735, ch-150), coin(55, 1775, ch-150),
      coin(56, 3460, ch-420), coin(57, 3640, ch-330),
      coin(58, 700,  ch-200), coin(59, 2950, ch-230),
    ],
    buildEnemies: (ch) => [
      // Flying wraiths — patrol above the jumping platforms in each open section
      // Section 1 (x 310–1290): tallest platform ch-320 → safe at ch-400
      flyingEnemy(0,  620,  ch - 490,  310, 1290, 80, 3.0, 0.0),
      // Section 2 (x 1710–2590): tallest platform ch-350 (id11) → safe at ch-420
      flyingEnemy(1, 2100,  ch - 500, 1710, 2590, 85, 2.8, 1.3),
      // Section 3 (x 2810–3770): tallest platform ch-320 (id16) → safe at ch-400
      flyingEnemy(2, 3100,  ch - 490, 2810, 3770, 88, 3.2, 0.7),
    ],
    buildCheckpoints: (ch) => [
      { id: 0, x: 1450, y: ch - 60, activated: false },
      { id: 1, x: 2680, y: ch - 60, activated: false },
    ],
  },

  // ── LEVEL 4 ─────────────────────────────────────────────────────────────────
  // Fixed: Enemy 0 moved to far end of starting pad (away from player spawn at x=60).
  // Fixed: id8→x=1500, id9→x=1800, id10→x=1900 so mover 100 (range 1580–1800 right edge)
  //        never overlaps any static platform.
  // Fixed: Vertical mover 101 moveMinY raised to ch-300 so it never reaches static id16 (ch-350).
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
      // id8 shifted left — mover 100 sits between id8 and id9 with no overlap
      { id: 8,  x: 1500, y: ch - 180, width: 80,   height: 20, color: "#f87171" },
      { id: 9,  x: 1800, y: ch - 310, width: 80,   height: 20, color: "#f87171" },
      { id: 10, x: 1900, y: ch - 180, width: 80,   height: 20, color: "#f87171" },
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
      // Mover 100: left edge 1580→1720, right edge 1660→1800. id8 ends 1580, id9 starts 1800.
      { id: 100, x: 1640, y: ch - 250, width: 80, height: 20, color: "#f87171", moveVelX: 95, moveMinX: 1580, moveMaxX: 1800 },
      // Mover 101 (vertical): moveMinY raised to ch-300 so it never reaches id16 (ch-350).
      { id: 101, x: 2870, y: ch - 270, width: 80, height: 20, color: "#f87171", moveVelY: -75, moveMinY: ch - 300, moveMaxY: ch - 160 },
      // Spike strips (placed away from lava vents, coins, and checkpoints)
      spike(200,  210, ch), spike(201, 1430, ch),
      spike(202, 2305, ch), spike(203, 3175, ch), spike(204, 4130, ch),
    ],
    buildCoins: (ch) => [
      coin(0,  120, ch-100), coin(1,  160, ch-100),
      coin(2,  390, ch-160), coin(3,  555, ch-260),
      coin(4,  715, ch-180), coin(5,  875, ch-300),
      coin(6, 1035, ch-200), coin(7, 1195, ch-340),
      coin(8, 1370, ch-100), coin(9, 1410, ch-100),
      // Adjusted to match shifted id8 and id9
      coin(10,1535, ch-220), coin(11,1835, ch-350),
      coin(12,1935, ch-220), coin(13,2075, ch-370),
      coin(14,2240, ch-100), coin(15,2280, ch-100),
      coin(16,2475, ch-240), coin(17,2635, ch-380),
      coin(18,2795, ch-240), coin(19,2955, ch-390),
      coin(20,3115, ch-100), coin(21,3155, ch-100),
      coin(22,3355, ch-220), coin(23,3515, ch-360),
      coin(24,3675, ch-230), coin(25,3835, ch-390),
      coin(26,3990, ch-100), coin(27,4040, ch-100), coin(28,4080, ch-100), coin(29,4120, ch-100),
      coin(50, 395,  ch-200), coin(51, 555,  ch-310),
      coin(52, 715,  ch-230), coin(53, 875,  ch-350),
      coin(54, 1670, ch-340), coin(55, 2915, ch-450),
      coin(56, 3360, ch-280), coin(57, 3680, ch-290),
      coin(58, 3840, ch-460), coin(59, 4050, ch-180),
    ],
    buildEnemies: (ch) => [
      // Fire bats — patrol the open-air gaps above the lava field
      // Gap 1 (x 290–1310): tallest platform ch-300 (id6) → safe at ch-380
      flyingEnemy(0,  700, ch - 470,  290, 1310, 90, 2.5, 0.0),
      // Gap 2 (x 1490–2190): tallest platform ch-330 (id11) → safe at ch-400
      flyingEnemy(1, 1760, ch - 490, 1490, 2190, 88, 3.0, 1.0),
      // Gap 3 (x 2370–3070): tallest platform ch-350 (id16) → safe at ch-420
      // Vertical mover 101 peaks at ch-300, so ch-500 clears it comfortably
      flyingEnemy(2, 2700, ch - 500, 2370, 3070, 92, 2.8, 0.5),
      // Gap 4 (x 3250–3950): tallest platform ch-350 (id21) → safe at ch-420
      flyingEnemy(3, 3600, ch - 500, 3250, 3950, 95, 3.0, 1.6),
    ],
    buildCheckpoints: (ch) => [
      { id: 0, x: 1380, y: ch - 60, activated: false },
      { id: 1, x: 2260, y: ch - 60, activated: false },
      { id: 2, x: 3140, y: ch - 60, activated: false },
    ],
    // Fireballs shoot from the lava floor between the ground pads.
    // Vents are placed in the gaps between platforms, staggered so they never
    // all fire at once. Offsets are spread across the 2-second cycle.
    buildLavaVents: (_ch) => [
      // Gap 1 (x 280–1320): between the hopping platforms
      vent(0,  470, 0.00), vent(1,  632, 0.33), vent(2,  792, 0.67),
      vent(3,  952, 1.00), vent(4, 1112, 1.33), vent(5, 1272, 1.67),
      // Gap 2 (x 1480–2200)
      vent(6, 1650, 0.80), vent(7, 2005, 0.20), vent(8, 2155, 1.40),
      // Gap 3 (x 2360–3080)
      vent(9,  2395, 0.50), vent(10, 2554, 1.20),
      vent(11, 2714, 0.10), vent(12, 3035, 1.80),
      // Gap 4 (x 3240–3960)
      vent(13, 3275, 0.60), vent(14, 3434, 1.30),
      vent(15, 3594, 0.00), vent(16, 3754, 1.70), vent(17, 3914, 0.90),
    ],
  },

  // ── LEVEL 5 ─────────────────────────────────────────────────────────────────
  // Fixed: Enemy 0 moved to far end of starting pad (away from player spawn at x=60).
  // Fixed: id6→x=1060, id8→x=1480 so mover 100 (range 1140–1480 right edge) has clear space.
  // Fixed: Vertical mover 101 moveMinY raised to ch-330 so it never reaches id14 (ch-360).
  // Fixed: id22→x=3880 so mover 102 right edge (max 3870) never overlaps it.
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
      // id6 shifted left so mover 100 doesn't overlap it
      { id: 6,  x: 1060, y: ch - 200, width: 80,   height: 20, color: "#fbbf24" },
      { id: 7,  x: 1300, y: ch - 360, width: 80,   height: 20, color: "#fbbf24" },
      // id8 shifted right so mover 100 doesn't overlap it
      { id: 8,  x: 1480, y: ch - 220, width: 80,   height: 20, color: "#fbbf24" },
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
      // id22 shifted right so mover 102 right edge (3870) doesn't reach it
      { id: 22, x: 3880, y: ch - 360, width: 80,   height: 20, color: "#fbbf24" },
      { id: 23, x: 3980, y: ch - 200, width: 80,   height: 20, color: "#fbbf24" },
      { id: 24, x: 4140, y: ch - 400, width: 80,   height: 20, color: "#fbbf24" },
      { id: 25, x: 4260, y: ch - 60,  width: 240,  height: 60 },
      // Mover 100: left edge 1140→1400, right edge 1220→1480. id6 ends 1140, id8 starts 1480.
      { id: 100, x: 1200, y: ch - 300, width: 80, height: 20, color: "#fbbf24", moveVelX: 105, moveMinX: 1140, moveMaxX: 1480 },
      // Mover 101 (vertical): moveMinY raised to ch-330 so it stays below id14 (ch-360).
      { id: 101, x: 2480, y: ch - 250, width: 80, height: 20, color: "#fbbf24", moveVelY: -85, moveMinY: ch - 330, moveMaxY: ch - 185 },
      // Mover 102: right edge max 3870, id22 now starts at 3880 — no overlap.
      { id: 102, x: 3620, y: ch - 290, width: 80, height: 20, color: "#fbbf24", moveVelX: 115, moveMinX: 3560, moveMaxX: 3870 },
      // Spike strips
      spike(200, 175, ch), spike(201, 4465, ch),
    ],
    buildCoins: (ch) => [
      coin(0,  50,  ch-100), coin(1,  120, ch-100),
      coin(2,  355, ch-180), coin(3,  515, ch-300),
      coin(4,  675, ch-200), coin(5,  835, ch-360),
      coin(6,  995, ch-100),
      // Adjusted to match id6 (now x=1060-1140) and id8 (now x=1480-1560)
      coin(7, 1095, ch-240), coin(8, 1335, ch-400),
      coin(9, 1515, ch-260), coin(10,1655, ch-420),
      coin(11,1835, ch-100),
      coin(12,2015, ch-200), coin(13,2175, ch-350),
      coin(14,2335, ch-200), coin(15,2495, ch-400),
      coin(16,2675, ch-100),
      coin(17,2855, ch-240), coin(18,3015, ch-420),
      coin(19,3175, ch-260), coin(20,3335, ch-440),
      coin(21,3515, ch-100),
      coin(22,3695, ch-220),
      // Adjusted to match id22 (now x=3880-3960)
      coin(23,3915, ch-400),
      coin(24,4015, ch-240), coin(25,4175, ch-440),
      coin(26,4290, ch-100), coin(27,4340, ch-100), coin(28,4380, ch-100), coin(29,4420, ch-100),
      coin(50, 400,  ch-240), coin(51, 560,  ch-360),
      coin(52, 720,  ch-260), coin(53, 1255, ch-460),
      coin(54, 1670, ch-460), coin(55, 2535, ch-450),
      coin(56, 2990, ch-490), coin(57, 3725, ch-280),
      coin(58, 4110, ch-310), coin(59, 4320, ch-200),
    ],
    buildEnemies: (ch) => [
      // Flying enemies — patrol in the air between ground sections, shoot at player
      //   gap 1 (x 240–960):   x=550, y=ch-240
      flyingEnemy(10,  550, ch - 380,  400,  720, 80, 2.5, 0.0),
      //   gap 2 (x 1060–1800): x=1380, y=ch-430
      flyingEnemy(11, 1380, ch - 430, 1200, 1560, 90, 2.5, 1.0),
      //   gap 3 (x 1900–2640): x=2120, y=ch-400
      flyingEnemy(12, 2120, ch - 400, 1960, 2320, 85, 2.5, 0.5),
      //   gap 4 (x 2740–3480): x=2980, y=ch-420
      flyingEnemy(13, 2980, ch - 420, 2810, 3150, 95, 2.5, 1.7),
      //   gap 5 (x 3580–4260): x=3820, y=ch-400
      flyingEnemy(14, 3820, ch - 400, 3650, 3980, 90, 2.5, 0.8),
    ],
    buildCheckpoints: (ch) => [
      { id: 0, x: 1010, y: ch - 60, activated: false },
      { id: 1, x: 2690, y: ch - 60, activated: false },
    ],
  },

  // ── SECRET LEVEL ─────────────────────────────────────────────────────────────
  // Fixed: Enemy 0 moved to far end of starting pad (away from player spawn at x=60).
  // Fixed: Mover 102 moveMaxX reduced to 3530 so its right edge never overlaps id21 (x=3530).
  {
    id: 6,
    name: "Nothing Ever Seems As It Is",
    subtitle: "Just keep running",
    difficulty: 1,
    theme: THEMES[6],
    worldWidth: 8500,
    buildPlatforms: (ch) => [
      // ── START ────────────────────────────────────────────────────────────────
      { id: 0,  x: 0,    y: ch - 60,  width: 200,  height: 60 },

      // ── ZONE A: ABYSS FLAT RUN ───────────────────────────────────────────────
      { id: 1,  x: 200,  y: ch - 60,  width: 1200, height: 60, color: "#5b21b6" },

      // ── ZONE 1: GREEN HILLS (gaps + elevated platforms + spikes) ─────────────
      { id: 10, x: 1480, y: ch - 60,  width: 220,  height: 60 },
      { id: 11, x: 1800, y: ch - 60,  width: 200,  height: 60 },
      { id: 12, x: 2100, y: ch - 60,  width: 200,  height: 60 },
      { id: 13, x: 2400, y: ch - 60,  width: 220,  height: 60 },
      { id: 20, x: 1540, y: ch - 210, width: 140,  height: 20, color: "#4ade80" },
      { id: 21, x: 1855, y: ch - 190, width: 130,  height: 20, color: "#4ade80" },
      { id: 22, x: 2155, y: ch - 225, width: 130,  height: 20, color: "#4ade80" },
      { id: 23, x: 2455, y: ch - 195, width: 130,  height: 20, color: "#4ade80" },
      spike(200, 1590, ch, 52), spike(201, 1880, ch, 52), spike(202, 2180, ch, 52),

      // ── ZONE 2: FROZEN PEAKS (icy ground + elevated ice platforms) ────────────
      { id: 30, x: 2700, y: ch - 60,  width: 200,  height: 60, isIcy: true },
      { id: 31, x: 3000, y: ch - 60,  width: 180,  height: 60, isIcy: true },
      { id: 32, x: 3260, y: ch - 60,  width: 180,  height: 60, isIcy: true },
      { id: 33, x: 3540, y: ch - 60,  width: 220,  height: 60, isIcy: true },
      { id: 40, x: 2760, y: ch - 225, width: 120,  height: 20, color: "#38bdf8" },
      { id: 41, x: 3050, y: ch - 200, width: 110,  height: 20, color: "#38bdf8" },
      { id: 42, x: 3310, y: ch - 240, width: 110,  height: 20, color: "#38bdf8" },

      // ── ZONE 3: MYSTIC SPIRES (floating purple, no ground) ───────────────────
      { id: 50, x: 3840, y: ch - 150, width: 95,   height: 20, color: "#a78bfa" },
      { id: 51, x: 4015, y: ch - 275, width: 90,   height: 20, color: "#a78bfa" },
      { id: 52, x: 4180, y: ch - 165, width: 85,   height: 20, color: "#a78bfa" },
      { id: 53, x: 4350, y: ch - 310, width: 85,   height: 20, color: "#a78bfa" },
      { id: 54, x: 4515, y: ch - 190, width: 90,   height: 20, color: "#a78bfa" },
      { id: 55, x: 4680, y: ch - 60,  width: 220,  height: 60 },

      // ── ZONE 4: LAVA RUN (ground pads + lava vents + moving platform) ─────────
      { id: 60, x: 4980, y: ch - 60,  width: 200,  height: 60 },
      { id: 61, x: 5280, y: ch - 60,  width: 180,  height: 60 },
      { id: 62, x: 5540, y: ch - 60,  width: 180,  height: 60 },
      { id: 63, x: 5800, y: ch - 60,  width: 200,  height: 60 },
      { id: 64, x: 5040, y: ch - 210, width: 100,  height: 20, color: "#f87171" },
      { id: 65, x: 5335, y: ch - 190, width: 90,   height: 20, color: "#f87171" },
      { id: 66, x: 5595, y: ch - 225, width: 90,   height: 20, color: "#f87171" },
      { id: 100, x: 5145, y: ch - 300, width: 90,  height: 20, color: "#f87171",
        moveVelX: 80, moveMinX: 5015, moveMaxX: 5165 },
      spike(203, 5090, ch, 52), spike(204, 5310, ch, 52), spike(205, 5620, ch, 52),

      spike(206, 5900, ch, 52),

      // ── ZONE 5: VOID ECLIPSE (dark floaters + lava gaps + fast flyers) ─────────
      { id: 70, x: 6200, y: ch - 60,  width: 180, height: 60 },
      { id: 71, x: 6490, y: ch - 60,  width: 160, height: 60 },
      { id: 72, x: 6760, y: ch - 60,  width: 160, height: 60 },
      { id: 73, x: 7030, y: ch - 60,  width: 150, height: 60 },
      // Floating spires (no ground beneath)
      { id: 74, x: 7290, y: ch - 155, width: 110, height: 20, color: "#5b21b6" },
      { id: 75, x: 7475, y: ch - 280, width: 100, height: 20, color: "#5b21b6" },
      { id: 76, x: 7655, y: ch - 160, width: 100, height: 20, color: "#5b21b6" },
      // Return to ground + goal floor
      { id: 77, x: 7860, y: ch - 60,  width: 165, height: 60 },
      { id: 78, x: 8130, y: ch - 60,  width: 160, height: 60 },
      { id: 79, x: 8390, y: ch - 60,  width: 260, height: 60 },
      spike(207, 6260, ch, 52), spike(208, 6540, ch, 52),
      spike(209, 6820, ch, 52), spike(210, 7090, ch, 52),
      spike(211, 7920, ch, 52), spike(212, 8195, ch, 52),
    ],
    buildCoins: (ch) => [
      // Abyss flat run
      coin(0,  130,  ch - 100), coin(1,  450,  ch - 100),
      coin(2,  800,  ch - 100), coin(3,  1150, ch - 100), coin(4, 1350, ch - 100),
      // Zone 1 — Green Hills
      coin(5,  1615, ch - 260), coin(6,  1920, ch - 240),
      coin(7,  2220, ch - 275), coin(8,  2520, ch - 245),
      // Zone 2 — Frozen Peaks
      coin(9,  2820, ch - 275), coin(10, 3105, ch - 250), coin(11, 3365, ch - 290),
      // Zone 3 — Mystic Spires
      coin(12, 3885, ch - 200), coin(13, 4060, ch - 325),
      coin(14, 4225, ch - 215), coin(15, 4395, ch - 360), coin(16, 4560, ch - 240),
      // Zone 4 — Lava Run
      coin(17, 5090, ch - 240), coin(18, 5380, ch - 220),
      coin(19, 5190, ch - 340), coin(20, 5845, ch - 100),
      // Zone 5 — Void Eclipse
      coin(21, 6290, ch - 95),  coin(22, 6570, ch - 95),
      coin(23, 6845, ch - 95),  coin(24, 7110, ch - 95),
      coin(25, 7345, ch - 205), coin(26, 7525, ch - 330),
      coin(27, 7705, ch - 210), coin(28, 7942, ch - 95),
      coin(29, 8210, ch - 95),  coin(30, 8490, ch - 95),
    ],
    buildEnemies: (ch) => [
      // Zone 1: ground enemy on second platform
      enemy(0, 1900, 1800, 1995, 70, ch - 92),
      // Zone 3: flying enemy sweeping across spires
      flyingEnemy(0, 4200, ch - 460, 3820, 4680, 80, 3.0, 0.0),
      // Zone 4: two flying fire bats over the lava gaps
      flyingEnemy(1, 5380, ch - 430, 4980, 5460, 88, 2.8, 0.6),
      flyingEnemy(2, 5720, ch - 440, 5540, 5800, 85, 3.0, 1.4),
      // Zone 5: three fast void hunters
      flyingEnemy(3, 6650, ch - 440, 6200, 7200, 92, 2.5, 0.0),
      flyingEnemy(4, 7500, ch - 420, 7200, 7820, 95, 2.3, 1.0),
      flyingEnemy(5, 8300, ch - 460, 7950, 8500, 98, 2.1, 0.5),
    ],
    buildCheckpoints: (ch) => [
      { id: 0, x: 2440, y: ch - 60, activated: false },
      { id: 1, x: 3580, y: ch - 60, activated: false },
      { id: 2, x: 5840, y: ch - 60, activated: false },
      { id: 3, x: 7920, y: ch - 60, activated: false },
    ],
    buildLavaVents: (_ch) => [
      vent(0, 4920, 0.0), vent(1, 5230, 0.7),
      vent(2, 5490, 1.4), vent(3, 5750, 2.1),
      // Zone 5 — denser lava bursts across the gaps
      vent(4, 6110, 0.4), vent(5, 6400, 1.1),
      vent(6, 6670, 1.8), vent(7, 6950, 2.5),
      vent(8, 8070, 0.6), vent(9, 8320, 1.5),
    ],
    buildIceVents: (ch) => [
      iceVent(0, 2640, ch - 180,  220, 0.0, 3.0),
      iceVent(1, 3180, ch - 160, -220, 1.2, 3.0),
      iceVent(2, 3530, ch - 195, -220, 2.0, 3.5),
    ],
  },

  // ── VOID CASTLE (level -2) — Reaper's sanctum, boss arena ─────────────────
  // For now: just the boss model standing in his throne room. Attacks/damage
  // logic to be added in a later pass.
  {
    id: -2,
    name: "Void Castle",
    subtitle: "The Reaper awaits...",
    difficulty: 5,
    theme: THEMES[-2],
    worldWidth: 1500,
    buildPlatforms: (ch) => [
      // Throne-room floor — full arena ground
      { id: 0, x: 0,    y: ch - 60,  width: 1500, height: 60 },
      // Decorative balcony pillars — atmospheric, not required to traverse
      { id: 1, x: 260,  y: ch - 220, width: 95,  height: 18 },
      { id: 2, x: 480,  y: ch - 300, width: 110, height: 18 },
      { id: 3, x: 720,  y: ch - 220, width: 95,  height: 18 },
    ],
    buildCoins: () => [],
    buildEnemies: () => [],
    buildCheckpoints: () => [],
  },
];

export const TUTORIAL_LEVEL_ID = 0;
export const ABYSS_LEVEL_ID = -1;
export const VOID_BOSS_LEVEL_ID = -2;
export const MAIN_LEVEL_IDS = [1, 2, 3, 4, 5];
export const SECRET_LEVEL_ID = 6;
