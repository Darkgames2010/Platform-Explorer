import { LEVELS, THEMES } from "./levels";
import type { Vec2, Rect, Platform, Coin, Enemy, Player, Checkpoint, GameState, LavaVent, IceVent, Fireball, Projectile, VoidOrb, BossState } from "./types";
import type { AbilityId } from "./abilities";

export type { Vec2, Rect, Platform, Coin, Enemy, Player, Checkpoint, GameState, LavaVent, IceVent, Fireball, Projectile };

// Hidden dimension level — a grand tour combining all 5 levels
function buildDimensionData(ch: number) {
  const worldWidth = 5800;

  const platforms: Platform[] = [
    // ── ZONE 1: Green Hills EXTREME ──────────────────────────────────────────
    { id: 0,   x: 0,    y: ch - 60,  width: 180, height: 60, color: "#14532d" },
    { id: 1,   x: 250,  y: ch - 190, width: 68,  height: 20, color: "#4ade80" },
    { id: 2,   x: 400,  y: ch - 100, width: 68,  height: 20, color: "#4ade80" },
    { id: 3,   x: 550,  y: ch - 285, width: 68,  height: 20, color: "#4ade80" },
    { id: 4,   x: 710,  y: ch - 140, width: 68,  height: 20, color: "#4ade80" },
    { id: 5,   x: 860,  y: ch - 60,  width: 180, height: 60, color: "#14532d" },
    // fast horizontal mover (requires timing)
    { id: 100, x: 630,  y: ch - 345, width: 68,  height: 20, color: "#4ade80",
      moveVelX: 115, moveMinX: 568, moveMaxX: 822 },
    // spike strips in the floor gaps
    { id: 201, x: 192,  y: ch - 76,  width: 50,  height: 16, spikes: true },
    { id: 202, x: 800,  y: ch - 76,  width: 44,  height: 16, spikes: true },

    // ── ZONE 2: Frozen Peaks EXTREME ─────────────────────────────────────────
    { id: 6,   x: 1120, y: ch - 215, width: 68,  height: 20, color: "#38bdf8" },
    { id: 7,   x: 1290, y: ch - 375, width: 68,  height: 20, color: "#38bdf8" },
    { id: 8,   x: 1450, y: ch - 195, width: 68,  height: 20, color: "#38bdf8" },
    { id: 9,   x: 1622, y: ch - 380, width: 68,  height: 20, color: "#38bdf8" },
    { id: 10,  x: 1790, y: ch - 205, width: 68,  height: 20, color: "#38bdf8" },
    { id: 11,  x: 1960, y: ch - 60,  width: 200, height: 60, color: "#0c2d48" },
    // fast moving platform in the ice gauntlet
    { id: 101, x: 1380, y: ch - 305, width: 68,  height: 20, color: "#38bdf8",
      moveVelX: -120, moveMinX: 1280, moveMaxX: 1490 },

    // ── ZONE 3: Mystic Spires EXTREME ────────────────────────────────────────
    { id: 12,  x: 2240, y: ch - 235, width: 65,  height: 20, color: "#a78bfa" },
    { id: 13,  x: 2410, y: ch - 375, width: 65,  height: 20, color: "#a78bfa" },
    { id: 14,  x: 2580, y: ch - 235, width: 65,  height: 20, color: "#a78bfa" },
    { id: 15,  x: 2762, y: ch - 375, width: 65,  height: 20, color: "#a78bfa" },
    { id: 16,  x: 2940, y: ch - 245, width: 65,  height: 20, color: "#a78bfa" },
    { id: 17,  x: 3120, y: ch - 60,  width: 200, height: 60, color: "#2e1065" },
    // quick purple mover
    { id: 102, x: 2500, y: ch - 325, width: 65,  height: 20, color: "#c084fc",
      moveVelX: 108, moveMinX: 2450, moveMaxX: 2660 },
    // spike before safe pad
    { id: 203, x: 3068, y: ch - 76,  width: 55,  height: 16, spikes: true },

    // ── ZONE 4: Lava Run EXTREME ──────────────────────────────────────────────
    { id: 18,  x: 3400, y: ch - 205, width: 68,  height: 20, color: "#f87171" },
    { id: 19,  x: 3562, y: ch - 368, width: 68,  height: 20, color: "#f87171" },
    { id: 20,  x: 3732, y: ch - 200, width: 68,  height: 20, color: "#f87171" },
    { id: 21,  x: 3892, y: ch - 378, width: 68,  height: 20, color: "#f87171" },
    { id: 22,  x: 4060, y: ch - 215, width: 68,  height: 20, color: "#f87171" },
    { id: 23,  x: 4240, y: ch - 60,  width: 200, height: 60, color: "#450a0a" },
    // vertical lava mover (rhythm challenge)
    { id: 103, x: 3640, y: ch - 290, width: 68,  height: 20, color: "#f87171",
      moveVelY: -95, moveMinY: ch - 375, moveMaxY: ch - 155 },
    // horizontal lava mover
    { id: 104, x: 3902, y: ch - 305, width: 68,  height: 20, color: "#f87171",
      moveVelX: 118, moveMinX: 3840, moveMaxX: 4052 },

    // ── ZONE 5: Golden Summit EXTREME ────────────────────────────────────────
    { id: 24,  x: 4520, y: ch - 240, width: 68,  height: 20, color: "#fbbf24" },
    { id: 25,  x: 4690, y: ch - 395, width: 68,  height: 20, color: "#fbbf24" },
    { id: 26,  x: 4860, y: ch - 240, width: 68,  height: 20, color: "#fbbf24" },
    { id: 27,  x: 5032, y: ch - 385, width: 68,  height: 20, color: "#fbbf24" },
    { id: 28,  x: 5210, y: ch - 60,  width: 200, height: 60, color: "#2d1f00" },
    { id: 29,  x: 5470, y: ch - 60,  width: 330, height: 60, color: "#2d1f00" },
    // fast gold mover
    { id: 105, x: 4780, y: ch - 335, width: 68,  height: 20, color: "#fbbf24",
      moveVelX: 128, moveMinX: 4720, moveMaxX: 4934 },
    // double spike gauntlet on approach
    { id: 204, x: 5082, y: ch - 76,  width: 55,  height: 16, spikes: true },
    { id: 205, x: 5388, y: ch - 76,  width: 44,  height: 16, spikes: true },
  ];

  const coins: Omit<Coin, "collected">[] = [
    // Zone 1
    { id: 0,  x: 85,   y: ch - 105, radius: 10 },
    { id: 1,  x: 284,  y: ch - 235, radius: 10 },
    { id: 2,  x: 434,  y: ch - 145, radius: 10 },
    { id: 3,  x: 584,  y: ch - 330, radius: 10 },
    { id: 4,  x: 744,  y: ch - 185, radius: 10 },
    { id: 5,  x: 664,  y: ch - 390, radius: 10 }, // on the mover — risky
    // Zone 2
    { id: 6,  x: 1154, y: ch - 260, radius: 10 },
    { id: 7,  x: 1324, y: ch - 420, radius: 10 },
    { id: 8,  x: 1484, y: ch - 240, radius: 10 },
    { id: 9,  x: 1656, y: ch - 425, radius: 10 },
    { id: 10, x: 1824, y: ch - 250, radius: 10 },
    { id: 11, x: 2010, y: ch - 110, radius: 10 },
    // Zone 3
    { id: 12, x: 2272, y: ch - 280, radius: 10 },
    { id: 13, x: 2442, y: ch - 420, radius: 10 },
    { id: 14, x: 2612, y: ch - 280, radius: 10 },
    { id: 15, x: 2794, y: ch - 420, radius: 10 },
    { id: 16, x: 2972, y: ch - 290, radius: 10 },
    { id: 17, x: 2533, y: ch - 370, radius: 10 }, // on the purple mover
    // Zone 4
    { id: 18, x: 3434, y: ch - 250, radius: 10 },
    { id: 19, x: 3596, y: ch - 413, radius: 10 },
    { id: 20, x: 3766, y: ch - 245, radius: 10 },
    { id: 21, x: 3926, y: ch - 423, radius: 10 },
    { id: 22, x: 4094, y: ch - 260, radius: 10 },
    { id: 23, x: 4290, y: ch - 110, radius: 10 },
    // Zone 5
    { id: 24, x: 4554, y: ch - 285, radius: 10 },
    { id: 25, x: 4724, y: ch - 440, radius: 10 },
    { id: 26, x: 4894, y: ch - 285, radius: 10 },
    { id: 27, x: 5066, y: ch - 430, radius: 10 },
    { id: 28, x: 5260, y: ch - 110, radius: 10 },
    { id: 29, x: 5530, y: ch - 110, radius: 10 },
    { id: 30, x: 5650, y: ch - 110, radius: 10 },
  ];

  const enemies: Enemy[] = [
    // Zone 1 — fast ground glitch on mid-pad
    { id: 0,  x: 880,  y: ch - 92,  width: 34, height: 32, velX: 102, speed: 102,
      minX: 864, maxX: 1006, facingRight: true },
    // Zone 2 — flying wraith covering entire zone
    { id: 4,  x: 1500, y: ch - 455, width: 36, height: 36, velX: 88,  speed: 88,
      minX: 1130, maxX: 1950, facingRight: true,
      flying: true, shootTimer: 0.5, shootInterval: 2.6 },
    // Zone 3 — two flying wraiths, staggered timers
    { id: 5,  x: 2310, y: ch - 455, width: 36, height: 36, velX: 92,  speed: 92,
      minX: 2250, maxX: 2640, facingRight: true,
      flying: true, shootTimer: 0.2, shootInterval: 2.4 },
    { id: 6,  x: 2800, y: ch - 455, width: 36, height: 36, velX: 86,  speed: 86,
      minX: 2590, maxX: 3110, facingRight: true,
      flying: true, shootTimer: 1.6, shootInterval: 2.7 },
    // Zone 4 — fire bat sweeping the lava section + fast ground imp on safe pad
    { id: 1,  x: 3700, y: ch - 455, width: 36, height: 36, velX: 97,  speed: 97,
      minX: 3410, maxX: 4230, facingRight: true,
      flying: true, shootTimer: 0.9, shootInterval: 2.3 },
    { id: 2,  x: 4260, y: ch - 92,  width: 34, height: 32, velX: 105, speed: 105,
      minX: 4244, maxX: 4406, facingRight: true },
    // Zone 5 — two storm eagles + fast ground glitch on mid-pad
    { id: 7,  x: 4680, y: ch - 460, width: 36, height: 36, velX: 93,  speed: 93,
      minX: 4530, maxX: 4870, facingRight: true,
      flying: true, shootTimer: 0.3, shootInterval: 2.2 },
    { id: 8,  x: 5050, y: ch - 460, width: 36, height: 36, velX: 96,  speed: 96,
      minX: 4870, maxX: 5200, facingRight: true,
      flying: true, shootTimer: 1.4, shootInterval: 2.5 },
    { id: 3,  x: 5280, y: ch - 92,  width: 34, height: 32, velX: 112, speed: 112,
      minX: 5214, maxX: 5376, facingRight: true },
  ];

  // Only 2 checkpoints — no mercy after Zone 1
  const checkpoints: Checkpoint[] = [
    { id: 0, x: 2040, y: ch - 60, activated: false }, // end of Zone 2
    { id: 1, x: 4320, y: ch - 60, activated: false }, // end of Zone 4
  ];

  // 9 dense lava vents in Zone 4 gaps — short 1.4 s intervals, staggered
  const lavaVents: LavaVent[] = [
    { id: 0,  x: 3310, timer: 0.00, interval: 1.4 },
    { id: 1,  x: 3450, timer: 0.46, interval: 1.4 },
    { id: 2,  x: 3548, timer: 0.93, interval: 1.4 },
    { id: 3,  x: 3658, timer: 0.24, interval: 1.4 },
    { id: 4,  x: 3758, timer: 0.70, interval: 1.4 },
    { id: 5,  x: 3864, timer: 0.15, interval: 1.4 },
    { id: 6,  x: 3978, timer: 0.62, interval: 1.4 },
    { id: 7,  x: 4088, timer: 0.38, interval: 1.4 },
    { id: 8,  x: 4182, timer: 0.84, interval: 1.4 },
  ];

  // 4 ice vents across Zone 2 gaps — alternating directions, forced dodges
  const iceVents: IceVent[] = [
    { id: 0, x: 1238, y: ch - 272, velX:  220, timer: 0.0, interval: 2.8 },
    { id: 1, x: 1406, y: ch - 282, velX: -220, timer: 1.0, interval: 2.9 },
    { id: 2, x: 1564, y: ch - 268, velX:  220, timer: 0.5, interval: 2.7 },
    { id: 3, x: 1730, y: ch - 278, velX: -220, timer: 1.8, interval: 3.0 },
  ];

  return { worldWidth, platforms, coins, enemies, checkpoints, lavaVents, iceVents };
}

export const GRAVITY = 1800;
export const PLAYER_SPEED = 260;
export const JUMP_FORCE = -840;
export const MAX_FALL_SPEED = 900;
export const MAX_JUMP_COUNT = 1;
export const PLAYER_WIDTH = 39;
export const PLAYER_HEIGHT = 42;
export const COIN_COLLECT_DIST = 22;
export const COMPLETION_DURATION = 2.6;

export const DASH_SPEED = 560;
export const DASH_DURATION = 0.26;
export const DASH_COOLDOWN = 2.0;
export const SLAM_COOLDOWN = 10.0;
export const ENEMY_RESPAWN_TIME = 5.0;   // seconds before a killed enemy reappears
export const VANISH_COOLDOWN    = 8.0;   // seconds between white-hole Z-vanishes
export const BLINK_RANGE        = 280;   // px teleported by void blink
export const BLINK_COOLDOWN     = 6.0;   // seconds between void blinks
export const GOD_MODE_DURATION  = 10.0;  // seconds of champion invincibility
export const GOD_MODE_COOLDOWN  = 25.0;  // seconds between god-mode activations

// Smooth gameplay constants
export const COYOTE_TIME = 0.10;       // seconds you can jump after walking off a ledge
export const JUMP_BUFFER_TIME = 0.12;  // seconds a jump input is remembered before landing
export const GROUND_DECEL = 2400;      // deceleration when releasing keys on ground (px/s²)
export const ICE_DECEL   = 160;        // deceleration on icy ground (very slippery)
export const AIR_DECEL = 280;          // gentle air resistance when no key held (px/s²)
export const CAM_LERP = 7;             // camera smoothing factor (higher = snappier)

// Wall jump config per level
const WALL_JUMP_CFG: Record<number, { forceX: number; forceY: number; maxSlideSpeed: number }> = {
  [-1]: { forceX: 350, forceY: -850, maxSlideSpeed: 80 },
  0: { forceX: 340, forceY: -820, maxSlideSpeed: 110 },
  1: { forceX: 340, forceY: -820, maxSlideSpeed: 110 },
  2: { forceX: 310, forceY: -820, maxSlideSpeed: 160 },
  3: { forceX: 280, forceY: -800, maxSlideSpeed: 220 },
  4: { forceX: 250, forceY: -790, maxSlideSpeed: 290 },
  5: { forceX: 215, forceY: -780, maxSlideSpeed: 360 },
  6: { forceX: 185, forceY: -760, maxSlideSpeed: 430 },
};

export function goalX(worldWidth: number) {
  return worldWidth - 100;
}

function freshPlayer(x: number, y: number): Player {
  return {
    x, y,
    width: PLAYER_WIDTH, height: PLAYER_HEIGHT,
    velX: 0, velY: 0,
    onGround: false, facingRight: true, jumpCount: 0,
    wallSliding: false, wallDir: 0,
    dashCooldown: 0, dashTimer: 0, isDashing: false,
    coyoteTimer: 0, jumpBuffer: 0,
    shieldActive: true, shieldCooldown: 0, slamming: false, slamCooldown: 0, vanishCooldown: 0,
    blinkCooldown: 0, godModeDuration: 0, godModeCooldown: 0,
    stunTimer: 0,
    needsGroundAfterWallJump: false,
  };
}

export function createLevelState(levelId: number, canvasWidth: number, canvasHeight: number): GameState {
  const def = LEVELS.find((l) => l.id === levelId) ?? LEVELS[0];
  const levelWorldHeight = def.worldHeight ?? canvasHeight;
  const platforms = def.buildPlatforms(canvasHeight);
  const rawCoins  = def.buildCoins(canvasHeight);
  const coins: Coin[] = rawCoins.map((c) => ({ ...c, collected: false }));
  const enemies: Enemy[] = def.buildEnemies(canvasHeight);
  const checkpoints: Checkpoint[] = def.buildCheckpoints(canvasHeight);

  const isVertical = levelWorldHeight > canvasHeight;
  const spawnX = isVertical ? 50 : 60;
  const spawnY = isVertical
    ? levelWorldHeight - 60 - PLAYER_HEIGHT
    : canvasHeight - 60 - PLAYER_HEIGHT;

  const lavaVents = def.buildLavaVents ? def.buildLavaVents(canvasHeight) : [];
  const iceVents  = def.buildIceVents  ? def.buildIceVents(canvasHeight)  : [];

  return {
    levelId, platforms, coins, enemies, checkpoints,
    player: freshPlayer(spawnX, spawnY),
    collectedCoins: 0, totalCoins: coins.length,
    checkpointCoins: coins.map((c) => ({ ...c })), checkpointCollectedCoins: 0,
    cameraX: 0, cameraY: 0, worldWidth: def.worldWidth,
    worldHeight: levelWorldHeight, canvasWidth, canvasHeight,
    goalY: def.goalY ?? canvasHeight - 60,
    completed: false, completionTimer: 0, hitFlash: 0, glitchTimer: 0, glitchPhase: 0, crackProgress: 0,
    respawnX: spawnX, respawnY: spawnY,
    checkpointFlash: 0,
    lavaVents, fireballs: [], nextFireballId: 0,
    iceVents,  iceBalls:  [], nextIceBallId: 0,
    projectiles: [], nextProjectileId: 0,
    slamLanded: false, slamImpactX: 0, slamImpactY: 0,
    voiceLineTimer: 0, vanishedEnemies: [],
    voidVoiceTimer: 0, godVoiceTimer: 0, blinkOrigin: null,
    bossPhase: "idle", bossDialogueIndex: 0,
    boss: {
      hp: 1,
      x: VOID_REAPER_WORLD_X, targetX: VOID_REAPER_WORLD_X, retargetTimer: 2.0,
      attackTimer: 1.2, attackIndex: 0,
      beamState: "off", beamTimer: 0, beamY: 0,
      beamOriginX: VOID_REAPER_WORLD_X, beamDir: -1,
      hitFlash: 0, defeated: false,
      phase: 1, midDialogueIndex: -1, vanishTimer: 0, vanished: false,
    },
    voidOrbs: [], nextVoidOrbId: 0,
    voidMistX: 0, voidChaseReachedThrone: false,
    voidDenyTauntTimer: 0, voidDenyTauntKind: null,
  };
}

// ── Void Chase sequence constants ─────────────────────────────────────────
/** World width of the expanded chase arena. The castle "expands" massively
 *  once the Reaper vanishes. */
const VOID_CHASE_WORLD_WIDTH = 12000;
/** Mist creeps right at this speed (px/s). Slower than player run speed so
 *  it's outrunnable — but punishing if you hesitate or miss a jump. */
const VOID_CHASE_MIST_SPEED = 265;
/** Initial mist X (off-screen left of the chase start). */
const VOID_CHASE_MIST_START_X = -260;
/** X of the chase-start platform (where the player is snapped). */
const VOID_CHASE_PLAYER_START_X = 300;
/** X where the throne room begins. */
const VOID_CHASE_THRONE_X = 11380;

/** Build the long parkour course of the void chase: a starting platform, a
 *  staggered chain of small platforms across the expanded arena, and the
 *  throne-room landing pad on the far right. Deterministic (sin-based) so
 *  the layout is stable across respawns and replays. */
function buildVoidChasePlatforms(ch: number): Platform[] {
  const plats: Platform[] = [];
  // Starting platform — wide and safe so the player can orient.
  plats.push({ id: 9000, x: 220, y: ch - 200, width: 260, height: 20, color: "#1e1b4b" });
  // Long chain of small platforms heading right. Heights vary smoothly.
  let x = 540;
  let pid = 9001;
  while (x < VOID_CHASE_THRONE_X - 200) {
    const dy = Math.sin(x * 0.0085) * 95 + Math.sin(x * 0.024) * 45;
    const y = ch - 240 + dy;
    const w = 78 + Math.floor(Math.abs(Math.sin(x * 0.011)) * 24);
    const gap = 130 + Math.floor(Math.abs(Math.cos(x * 0.013)) * 55);
    plats.push({ id: pid++, x, y, width: w, height: 18, color: "#312e81" });
    x += w + gap;
  }
  // Throne room — large flat landing platform at the far right.
  plats.push({
    id: 9500, x: VOID_CHASE_THRONE_X, y: ch - 60,
    width: VOID_CHASE_WORLD_WIDTH - VOID_CHASE_THRONE_X, height: 60,
    color: "#1e1b4b",
  });
  return plats;
}

/** One-shot transition from the boss fight (boss vanished) into the void
 *  chase: expands the world, blows away the floor, builds the parkour
 *  course, snaps the player to the start, and arms the mist. Called from
 *  updateGame the moment `boss.vanished` is true while bossPhase === "fight". */
function startVoidChase(state: GameState): GameState {
  const ch = state.canvasHeight;
  const platforms = buildVoidChasePlatforms(ch);
  const startX = VOID_CHASE_PLAYER_START_X;
  const startY = ch - 200 - PLAYER_HEIGHT;
  const fresh = freshPlayer(startX, startY);
  // Preserve the player's cooldowns so abilities aren't reset mid-encounter.
  const p = state.player;
  const player: Player = {
    ...fresh,
    dashCooldown: p.dashCooldown,
    blinkCooldown: p.blinkCooldown,
    godModeCooldown: p.godModeCooldown,
    slamCooldown: p.slamCooldown,
    vanishCooldown: p.vanishCooldown,
    shieldCooldown: p.shieldCooldown,
    shieldActive: p.shieldActive,
  };
  return {
    ...state,
    bossPhase: "voidChase",
    worldWidth: VOID_CHASE_WORLD_WIDTH,
    platforms,
    coins: [], totalCoins: 0, collectedCoins: 0,
    checkpointCoins: [], checkpointCollectedCoins: 0,
    enemies: [], checkpoints: [],
    lavaVents: [], iceVents: [],
    fireballs: [], iceBalls: [], projectiles: [],
    voidOrbs: [],
    player,
    respawnX: startX, respawnY: startY,
    voidMistX: VOID_CHASE_MIST_START_X,
    voidChaseReachedThrone: false,
    voidDenyTauntTimer: 0, voidDenyTauntKind: null,
    // Boss bar shows "VOID'S TRUE FORM" with full unchanging HP during chase.
    boss: { ...state.boss, hp: 1, beamState: "off", beamTimer: 0, hitFlash: 0 },
    cameraX: 0,
    hitFlash: 0.8, // dramatic flash on cut to chase
  };
}

/** World-space hitbox of the Void Reaper — used by orb collision logic. */
export const VOID_REAPER_HITBOX = { halfWidth: 55, height: 220 } as const;

/** How far the Reaper can roam horizontally during the fight. */
export const VOID_REAPER_MIN_X = 720;
export const VOID_REAPER_MAX_X = 1680;
/** Boss horizontal movement speed (px/s). */
const VOID_REAPER_SPEED = 140;

/**
 * Where a void orb is spawned — boss's outstretched hand on the side facing
 * the player. MUST be outside the boss hitbox so newly spawned orbs don't
 * immediately self-collide with him.
 */
function voidReaperOrbOrigin(bossX: number, playerCenterX: number, canvasHeight: number) {
  const sideOffset = playerCenterX < bossX ? -90 : 90;
  return { x: bossX + sideOffset, y: canvasHeight - 60 - 140 };
}

/** Void Reaper dialogue lines (level -2). Shown one at a time on proximity. */
export const BOSS_DIALOGUE_LINES: string[] = [
  "Someone as pathetic as you managed to escape the abyss... interesting.",
  "Show me that you're not as useless as you look.",
];

/** Mid-fight cutscene dialogue — triggers once boss HP drops to 50%. */
export const MID_FIGHT_DIALOGUE_LINES: string[] = [
  "Looks like you're stronger than I thought.",
  "Well, now I'm gonna make sure you die here. All alone. Helpless.",
];

/** Duration of the post-dialogue brighten→vanish animation, in seconds.
 *  First half = glow brighter, second half = fade to nothing. */
export const VOID_REAPER_VANISH_DURATION = 1.6;

/** Advance the mid-fight dialogue cursor. Once past the last line, kicks off
 *  the brighten/vanish animation. Called from the React layer on click. */
export function advanceBossMidDialogue(state: GameState): GameState {
  const b = state.boss;
  if (b.midDialogueIndex < 0) return state;
  const next = b.midDialogueIndex + 1;
  if (next >= MID_FIGHT_DIALOGUE_LINES.length) {
    return {
      ...state,
      boss: { ...b, midDialogueIndex: -1, vanishTimer: VOID_REAPER_VANISH_DURATION },
    };
  }
  return { ...state, boss: { ...b, midDialogueIndex: next } };
}

/** World-space X at which the Reaper is drawn — used for proximity trigger. */
export const VOID_REAPER_WORLD_X = 1100;

/** Advance the dialogue cursor; once past the last line, move into the intro phase. */
export function advanceBossDialogue(state: GameState): GameState {
  if (state.bossPhase !== "dialogue") return state;
  const next = state.bossDialogueIndex + 1;
  if (next >= BOSS_DIALOGUE_LINES.length) {
    return { ...state, bossPhase: "intro", bossDialogueIndex: next };
  }
  return { ...state, bossDialogueIndex: next };
}

/** Called by the React layer once the intro cutscene finishes — starts the fight. */
export function startBossFight(state: GameState): GameState {
  if (state.bossPhase !== "intro") return state;
  return { ...state, bossPhase: "fight" };
}

function rectsOverlap(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x &&
         a.y < b.y + b.height && a.y + a.height > b.y;
}

/** Scan platforms at a candidate X to find the nearest solid surface below the player's feet.
 *  Returns the platform top Y if found within maxDrop pixels, otherwise null. */
function findBlinkLandingY(
  candidateX: number, playerY: number, playerW: number, playerH: number,
  platforms: Platform[], maxDrop: number
): number | null {
  const playerRight = candidateX + playerW;
  const feetY = playerY + playerH;
  let bestPlatTop: number | null = null;
  for (const plat of platforms) {
    if (plat.spikes) continue; // never land on spikes
    // Must overlap player width
    if (plat.x + plat.width <= candidateX || plat.x >= playerRight) continue;
    // Must be at or below feet, within maxDrop
    if (plat.y < feetY - 4) continue;        // platform top is above feet (would clip through)
    if (plat.y > feetY + maxDrop) continue;  // too far below
    if (bestPlatTop === null || plat.y < bestPlatTop) {
      bestPlatTop = plat.y;
    }
  }
  return bestPlatTop;
}

function respawnPlayer(state: GameState): Player {
  return {
    ...freshPlayer(state.respawnX, state.respawnY),
    dashCooldown: state.player.dashCooldown,
  };
}

function movePlatforms(platforms: Platform[], dt: number): Platform[] {
  return platforms.map((plat) => {
    if (plat.moveVelX === undefined && plat.moveVelY === undefined) return plat;
    let { x, y } = plat;
    let moveVelX = plat.moveVelX ?? 0;
    let moveVelY = plat.moveVelY ?? 0;

    x += moveVelX * dt;
    y += moveVelY * dt;

    if (plat.moveMinX !== undefined && x <= plat.moveMinX) {
      x = plat.moveMinX;
      moveVelX = Math.abs(moveVelX);
    }
    if (plat.moveMaxX !== undefined && x + plat.width >= plat.moveMaxX) {
      x = plat.moveMaxX - plat.width;
      moveVelX = -Math.abs(moveVelX);
    }
    if (plat.moveMinY !== undefined && y <= plat.moveMinY) {
      y = plat.moveMinY;
      moveVelY = Math.abs(moveVelY);
    }
    if (plat.moveMaxY !== undefined && y + plat.height >= plat.moveMaxY) {
      y = plat.moveMaxY - plat.height;
      moveVelY = -Math.abs(moveVelY);
    }

    return { ...plat, x, y, moveVelX, moveVelY };
  });
}

export function updateGame(state: GameState, keys: Set<string>, rawDt: number, ability: AbilityId = "dash", skinId = "default"): GameState {
  const dt = Math.min(rawDt, 1 / 30); // cap physics step

  // ── Boss → Void Chase transition ────────────────────────────────────────
  // The frame after `boss.vanished` latches true during the fight, blow up
  // the arena and switch into the chase sequence.
  if (state.bossPhase === "fight" && state.boss.vanished) {
    return startVoidChase(state);
  }

  // Void Reaper encounter: freeze player input while dialogue, intro, or the
  // defeat sequence is playing. Also freeze once the player reaches the
  // throne (awaiting the next cutscene). Player still gets gravity/collisions
  // but no horizontal or jump input.
  if (
    state.bossPhase === "dialogue" ||
    state.bossPhase === "intro" ||
    state.bossPhase === "defeated" ||
    (state.bossPhase === "voidChase" && state.voidChaseReachedThrone)
  ) {
    keys = new Set<string>();
  }

  if (state.completed) {
    const completionTimer = state.completionTimer + dt;
    const p = { ...state.player };

    if (state.levelId === 6) {
      // Teleport interrupted: brief float, then fall into void
      const FALL_START = 0.35;
      if (completionTimer < FALL_START) {
        p.velX = 0; p.velY = -90;
        p.y += p.velY * dt;
      } else {
        p.velY = Math.min((p.velY > 0 ? p.velY : 50) + 1100 * dt, 1100);
        p.y += p.velY * dt;
      }
      const darkness = Math.min(1, Math.max(0, (completionTimer - FALL_START) / 1.4));
      return {
        ...state,
        player: p,
        completionTimer,
        platforms: completionTimer > FALL_START ? [] : state.platforms,
        crackProgress: darkness,
      };
    }

    if (state.completionTimer < 0.9) {
      p.velX = 0; p.velY = -60;
      p.y += p.velY * dt;
    }
    // Keep vertical camera tracking during completion animation
    let cameraY = state.cameraY ?? 0;
    if (state.levelId === -1) {
      const targetCamY = Math.max(0, Math.min(
        p.y - state.canvasHeight / 2 + p.height / 2,
        state.worldHeight - state.canvasHeight
      ));
      cameraY = cameraY + (targetCamY - cameraY) * Math.min(1, CAM_LERP * dt);
    }
    return { ...state, player: p, completionTimer, cameraY };
  }

  const hitFlash = Math.max(0, state.hitFlash - dt);
  let hitFlashOut = hitFlash; // may be raised by shield absorption
  const checkpointFlashTick = Math.max(0, state.checkpointFlash - dt);

  // 1. Move platforms
  let platforms = movePlatforms(state.platforms, dt);

  // 2. Tick timers
  const p = { ...state.player };
  p.dashCooldown = Math.max(0, p.dashCooldown - dt);
  p.jumpBuffer   = Math.max(0, p.jumpBuffer   - dt);
  if (p.isDashing) {
    p.dashTimer = Math.max(0, p.dashTimer - dt);
    if (p.dashTimer <= 0) p.isDashing = false;
  }
  // Shield recharge
  if (ability === "shield" && !p.shieldActive && p.shieldCooldown > 0) {
    p.shieldCooldown = Math.max(0, p.shieldCooldown - dt);
    if (p.shieldCooldown <= 0) p.shieldActive = true;
  }
  // Slam cooldown tick
  if (ability === "slam" && p.slamCooldown > 0) {
    p.slamCooldown = Math.max(0, p.slamCooldown - dt);
  }
  // White-hole vanish cooldown tick
  if (p.vanishCooldown > 0) {
    p.vanishCooldown = Math.max(0, p.vanishCooldown - dt);
  }
  // Void blink cooldown tick
  if (p.blinkCooldown > 0) {
    p.blinkCooldown = Math.max(0, p.blinkCooldown - dt);
  }
  // Champion god mode tick
  if (p.godModeDuration > 0) {
    p.godModeDuration = Math.max(0, p.godModeDuration - dt);
    if (p.godModeDuration <= 0) {
      p.godModeCooldown = GOD_MODE_COOLDOWN;
    }
  }
  if (p.godModeCooldown > 0 && p.godModeDuration <= 0) {
    p.godModeCooldown = Math.max(0, p.godModeCooldown - dt);
  }

  // 3. Horizontal input and physics
  const left  = keys.has("ArrowLeft")  || keys.has("a") || keys.has("A");
  const right = keys.has("ArrowRight") || keys.has("d") || keys.has("D");
  const jumpHeld = keys.has("ArrowUp") || keys.has("w") || keys.has("W") || keys.has(" ");

  const activeSpeed = skinId === "speedrun" ? PLAYER_SPEED * 2 : PLAYER_SPEED;

  // Tick stun. While stunned the player can't steer or trigger abilities — we
  // just let physics (gravity + existing knockback velocity) play out.
  if (p.stunTimer > 0) p.stunTimer = Math.max(0, p.stunTimer - dt);
  const stunned = p.stunTimer > 0;

  if (p.isDashing) {
    p.velX = p.facingRight ? DASH_SPEED : -DASH_SPEED;
  } else if (stunned) {
    // Apply mild air drag so the knockback slows naturally
    const decel = AIR_DECEL * 0.5 * dt;
    if (Math.abs(p.velX) <= decel) p.velX = 0;
    else p.velX -= Math.sign(p.velX) * decel;
    p.velY = Math.min(p.velY + GRAVITY * dt, MAX_FALL_SPEED);
  } else {
    if (left)       { p.velX = -activeSpeed; p.facingRight = false; }
    else if (right) { p.velX =  activeSpeed; p.facingRight = true;  }
    else {
      // Smooth stop: fast decel on ground (or very slow on ice), gentle air resistance
      const standingOnIcy = p.onGround && platforms.some(
        (plat) => plat.isIcy &&
          p.y + p.height >= plat.y - 2 && p.y + p.height <= plat.y + 8 &&
          p.x + p.width > plat.x && p.x < plat.x + plat.width
      );
      const decel = p.onGround ? (standingOnIcy ? ICE_DECEL * dt : GROUND_DECEL * dt) : AIR_DECEL * dt;
      if (Math.abs(p.velX) <= decel) p.velX = 0;
      else p.velX -= Math.sign(p.velX) * decel;
    }

    // Variable jump height: extra gravity cuts jump short when key released early
    if (!jumpHeld && p.velY < -320) {
      p.velY = Math.min(p.velY + GRAVITY * 1.8 * dt, -320);
    }

    p.velY = Math.min(p.velY + GRAVITY * dt, MAX_FALL_SPEED);
  }

  // Slam: lock horizontal, keep falling fast
  if (p.slamming) {
    p.velX = 0;
    p.velY = Math.max(p.velY, 820);
  }

  p.x += p.velX * dt;
  p.x  = Math.max(0, Math.min(p.x, state.worldWidth - p.width));
  p.y += p.velY * dt;
  p.onGround = false;

  // 4. Platform collision + wall detection
  let ridingVelX = 0;
  let wallDir = 0;

  let hitSpike = false;
  for (const plat of platforms) {
    if (!rectsOverlap(p, plat)) continue;
    if (plat.spikes) { hitSpike = true; continue; } // spike — don't resolve, just flag
    const oL = p.x + p.width  - plat.x;
    const oR = plat.x + plat.width  - p.x;
    const oT = p.y + p.height - plat.y;
    const oB = plat.y + plat.height - p.y;
    const m = Math.min(oL, oR, oT, oB);

    if (m === oT && p.velY >= 0) {
      p.y = plat.y - p.height; p.velY = 0; p.onGround = true; p.jumpCount = 0;
      p.needsGroundAfterWallJump = false;   // landed — boundary wall slide available again
      ridingVelX = plat.moveVelX ?? 0;
    } else if (m === oB && p.velY < 0) {
      p.y = plat.y + plat.height; p.velY = 0;
    } else if (m === oL) {
      p.x = plat.x - p.width;
      if (!p.onGround) wallDir = 1;
    } else if (m === oR) {
      p.x = plat.x + plat.width;
      if (!p.onGround) wallDir = -1;
    }
  }

  // World-edge wall slides: Abyss only, and only once per ground contact (no infinite edge climbing)
  if (state.levelId === -1 && !p.onGround && wallDir === 0 && !p.needsGroundAfterWallJump) {
    if (p.x <= 0)                                wallDir = -1;  // left world edge
    else if (p.x >= state.worldWidth - p.width)  wallDir =  1;  // right world edge
  }

  // Spike kill (uses hitFlash invincibility window)
  if (hitSpike && hitFlash <= 0) {
    if (p.godModeDuration > 0) {
      // invincible — spikes deal no damage
    } else if (ability === "shield" && p.shieldActive) {
      p.shieldActive = false; p.shieldCooldown = 5.0; hitFlashOut = 0.35;
    } else {
      return { ...state, platforms, player: respawnPlayer(state), hitFlash: 0.6, checkpointFlash: checkpointFlashTick,
        coins: state.checkpointCoins.map((c) => ({ ...c })), collectedCoins: state.checkpointCollectedCoins };
    }
  }

  // 5. Coyote time: track how long since player was on ground
  if (p.onGround) {
    p.coyoteTimer = COYOTE_TIME;
  } else {
    p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
  }

  // 6. Jump buffer auto-fire: player just landed with a recent jump input
  const activeJumpForce = skinId === "speedrun" ? JUMP_FORCE * 2 : JUMP_FORCE;
  if (p.onGround && p.jumpBuffer > 0) {
    p.velY = activeJumpForce;
    p.onGround = false;
    p.jumpCount = 1;
    p.coyoteTimer = 0;
    p.jumpBuffer = 0;
  }

  // 7. Wall slide
  const cfg = WALL_JUMP_CFG[state.levelId] ?? WALL_JUMP_CFG[1];
  const pressingTowardWall = (wallDir === 1 && right) || (wallDir === -1 && left);
  const wallSliding = wallDir !== 0 && !p.onGround && pressingTowardWall;

  if (wallSliding && p.velY > cfg.maxSlideSpeed) {
    p.velY = cfg.maxSlideSpeed;
  }
  p.wallSliding = wallSliding;
  p.wallDir = wallDir;

  // 8. Carry player on moving platform
  if (p.onGround && ridingVelX !== 0) {
    p.x += ridingVelX * dt;
    p.x = Math.max(0, Math.min(p.x, state.worldWidth - p.width));
  }

  // 9. Prevent free air jump — only after coyote window closes
  if (!p.onGround && !p.wallSliding && p.jumpCount === 0 && p.coyoteTimer <= 0) {
    p.jumpCount = MAX_JUMP_COUNT;
  }

  // 10. Fell into void → respawn (god mode bounces back up instead)
  if (p.y > state.worldHeight + 100) {
    if (p.godModeDuration > 0) {
      p.y = state.worldHeight + 95;
      p.velY = -600;
    } else {
      return {
        ...state, platforms,
        player: respawnPlayer(state),
        hitFlash: 0.5,
        checkpointFlash: checkpointFlashTick,
        coins: state.checkpointCoins.map((c) => ({ ...c })),
        collectedCoins: state.checkpointCollectedCoins,
        // During the void chase, falling resets the mist too — fair restart.
        voidMistX: state.bossPhase === "voidChase" ? VOID_CHASE_MIST_START_X : state.voidMistX,
      };
    }
  }

  // 11. Update enemies (ground patrol + flying shoot)
  let nextProjectileId = state.nextProjectileId;
  const newProjectiles: Projectile[] = [];
  let enemies = state.enemies.map((e) => {
    // Dead enemy: tick the respawn countdown, revive when it expires
    if (e.dead) {
      if (e.permanent) return e;  // vanished forever — never revive
      const respawnTimer = (e.respawnTimer ?? 0) - dt;
      if (respawnTimer <= 0) {
        // Revive at the left edge of the patrol zone
        return { ...e, dead: false, respawnTimer: 0, x: e.minX, velX: e.speed, facingRight: true };
      }
      return { ...e, respawnTimer };
    }

    let { x, velX, facingRight } = e;
    if (e.chasing) {
      // Track player X — still bounded by minX/maxX patrol range
      const targetX = p.x + p.width / 2 - e.width / 2;
      velX = targetX > x ? e.speed : -e.speed;
      facingRight = velX > 0;
      x = Math.max(e.minX, Math.min(e.maxX - e.width, x + velX * dt));
    } else {
      x += velX * dt;
      if (x <= e.minX)            { x = e.minX; velX =  e.speed; facingRight = true; }
      if (x + e.width >= e.maxX) { x = e.maxX - e.width; velX = -e.speed; facingRight = false; }
    }

    if (e.flying && e.shootInterval != null) {
      const shootTimer = (e.shootTimer ?? 0) - dt;
      if (shootTimer <= 0) {
        // Only fire if the enemy is currently visible on screen (both axes)
        const camY = state.cameraY ?? 0;
        const onScreen =
          x + e.width > state.cameraX && x < state.cameraX + state.canvasWidth &&
          e.y + e.height > camY && e.y < camY + state.canvasHeight;
        if (onScreen) {
          const ex = x + e.width / 2, ey = e.y + e.height / 2;
          const tx = p.x + p.width / 2,  ty = p.y + p.height / 2;
          const spd = 310;
          const projColor = THEMES[state.levelId]?.platColor;
          if (e.bombing) {
            // Drop projectile straight down
            newProjectiles.push({ id: nextProjectileId++, x: ex, y: ey,
              velX: 0, velY: spd, radius: 10, color: projColor });
          } else {
            const dx = tx - ex, dy = ty - ey;
            const len = Math.sqrt(dx * dx + dy * dy) || 1;
            newProjectiles.push({ id: nextProjectileId++, x: ex, y: ey,
              velX: dx / len * spd, velY: dy / len * spd, radius: 8,
              color: projColor });
          }
        }
        // Always reset the timer whether or not a shot was fired
        return { ...e, x, velX, facingRight, shootTimer: e.shootInterval + shootTimer };
      }
      return { ...e, x, velX, facingRight, shootTimer };
    }

    return { ...e, x, velX, facingRight };
  });

  // Slam landing: kill enemies in radius when slamming player hits ground
  let slamLanded = false;
  let slamImpactX = state.slamImpactX;
  let slamImpactY = state.slamImpactY;
  if (ability === "slam" && p.slamming && p.onGround) {
    p.slamming = false;
    const slamCx = p.x + p.width / 2, slamCy = p.y + p.height;
    const slamR = 90;
    enemies = enemies.map((e) => {
      const ecx = e.x + e.width / 2, ecy = e.y + e.height / 2;
      const dx = ecx - slamCx, dy = ecy - slamCy;
      if (dx * dx + dy * dy < slamR * slamR) {
        return { ...e, dead: true, respawnTimer: ENEMY_RESPAWN_TIME };
      }
      return e;
    });
    slamLanded = true;
    slamImpactX = slamCx;
    slamImpactY = slamCy;
    p.slamCooldown = SLAM_COOLDOWN;
  }

  // White-hole Z-vanish: silences all on-screen enemies permanently
  let voiceLineTimer = Math.max(0, (state.voiceLineTimer ?? 0) - dt);
  let vanishedEnemies: { x: number; y: number; width: number; height: number }[] = [];
  if (skinId === "white_hole" && (keys.has("z") || keys.has("Z")) && p.vanishCooldown <= 0) {
    enemies = enemies.map((e) => {
      if (e.dead) return e;
      const onScreen = e.x + e.width > state.cameraX && e.x < state.cameraX + state.canvasWidth;
      if (onScreen) {
        vanishedEnemies.push({ x: e.x, y: e.y, width: e.width, height: e.height });
        return { ...e, dead: true, permanent: true, respawnTimer: 0 };
      }
      return e;
    });
    voiceLineTimer = 3.0;
    p.vanishCooldown = VANISH_COOLDOWN;
  }

  // Void Entity Z-blink: short-range teleport forward, always landing on a platform.
  // EXCEPT during the void chase — the Void's true form cancels the blink
  // ("you think you can outrun me in my own domain, foolish. go die.").
  let voidVoiceTimer = Math.max(0, (state.voidVoiceTimer ?? 0) - dt);
  let blinkOrigin: { x: number; y: number } | null = null;
  let voidDenyTauntTimer = Math.max(0, (state.voidDenyTauntTimer ?? 0) - dt);
  let voidDenyTauntKind = voidDenyTauntTimer > 0 ? state.voidDenyTauntKind : null;
  if (skinId === "void" && (keys.has("z") || keys.has("Z")) && state.bossPhase === "voidChase") {
    // Deny activation entirely; play the blink-deny taunt (no spam refresh).
    if (voidDenyTauntTimer <= 0) {
      voidDenyTauntTimer = 4.0;
      voidDenyTauntKind = "blink";
    }
  } else if (skinId === "void" && (keys.has("z") || keys.has("Z")) && p.blinkCooldown <= 0) {
    const dir = p.facingRight ? 1 : -1;
    const rawTarget = Math.max(0, Math.min(state.worldWidth - p.width, p.x + dir * BLINK_RANGE));
    const MAX_BLINK_DROP = 500; // px — how far below feet we'll accept a platform
    const STEP = 32;            // px — how far we walk back per retry
    const totalDist = Math.abs(rawTarget - p.x);
    const steps = Math.ceil(totalDist / STEP);

    let chosenX: number | null = null;
    let chosenLandY: number | null = null;

    // Try full range first, then step back toward player until a safe landing is found
    for (let i = 0; i <= steps; i++) {
      const candidateX = Math.max(0, Math.min(state.worldWidth - p.width,
        rawTarget - dir * STEP * i));
      const landY = findBlinkLandingY(candidateX, p.y, p.width, p.height, platforms, MAX_BLINK_DROP);
      if (landY !== null) {
        chosenX = candidateX;
        chosenLandY = landY;
        break;
      }
    }

    if (chosenX !== null && chosenLandY !== null) {
      blinkOrigin = { x: p.x + p.width / 2, y: p.y + p.height / 2 };
      p.x = chosenX;
      p.y = chosenLandY - p.height; // snap feet to platform top
      p.velX = 0;
      p.velY = 0;
      p.onGround = true;
      p.jumpCount = 0;
      p.coyoteTimer = 0;
      p.blinkCooldown = BLINK_COOLDOWN;
      voidVoiceTimer = 2.5;
    }
    // If no safe landing found anywhere — silently block the blink
  }

  // Champion Z-god mode: full invincibility for GOD_MODE_DURATION seconds.
  // EXCEPT during the void chase — the Void's true form denies the ability
  // and plays the "you think you're invincible…" taunt instead.
  let godVoiceTimer = Math.max(0, (state.godVoiceTimer ?? 0) - dt);
  const wantsChampion = skinId === "crown" && (keys.has("z") || keys.has("Z"));
  if (wantsChampion) {
    if (state.bossPhase === "voidChase") {
      // Deny activation; re-arm the taunt only when it's not already showing
      // so the player can't spam Z to keep refreshing the text.
      if (voidDenyTauntTimer <= 0) {
        voidDenyTauntTimer = 4.0;
        voidDenyTauntKind = "champion";
      }
    } else if (p.godModeCooldown <= 0 && p.godModeDuration <= 0) {
      p.godModeDuration = GOD_MODE_DURATION;
      p.godModeCooldown = GOD_MODE_COOLDOWN;
      godVoiceTimer = 3.0;
    }
  }

  // 12. Enemy collision → stomp (passive) or respawn
  if (hitFlash <= 0) {
    for (const e of enemies) {
      if (e.dead) continue;   // dead enemies don't collide
      if (rectsOverlap(p, e)) {
        // Passive stomp: player falls onto the top portion of an enemy → kill it + bounce
        const playerBottom = p.y + p.height;
        const stompZone = e.y + e.height * 0.38;
        if (p.velY > 30 && playerBottom <= stompZone) {
          enemies = enemies.map((en) =>
            en.id === e.id ? { ...en, dead: true, respawnTimer: ENEMY_RESPAWN_TIME } : en
          );
          p.velY = -480;   // small bounce so the player feels the impact
          break;
        }
        // Normal collision — god mode / shield absorbs or player respawns
        if (p.godModeDuration > 0) {
          // invincible — enemy contact does nothing
        } else if (ability === "shield" && p.shieldActive) {
          p.shieldActive = false; p.shieldCooldown = 5.0; hitFlashOut = 0.35;
        } else {
          return { ...state, platforms, player: respawnPlayer(state), enemies, hitFlash: 0.6, checkpointFlash: checkpointFlashTick,
            coins: state.checkpointCoins.map((c) => ({ ...c })), collectedCoins: state.checkpointCollectedCoins };
        }
        break;
      }
    }
  }

  // 12b. Projectile movement + player collision
  const projectiles: Projectile[] = [
    ...state.projectiles
      .map((proj) => ({ ...proj, x: proj.x + proj.velX * dt, y: proj.y + proj.velY * dt }))
      .filter((proj) =>
        proj.x > -30 && proj.x < state.worldWidth + 30 &&
        proj.y > -30 && proj.y < state.worldHeight + 30
      ),
    ...newProjectiles,
  ];

  if (hitFlash <= 0) {
    for (const proj of projectiles) {
      const nearX = Math.max(p.x, Math.min(p.x + p.width, proj.x));
      const nearY = Math.max(p.y, Math.min(p.y + p.height, proj.y));
      const dx = proj.x - nearX, dy = proj.y - nearY;
      if (dx * dx + dy * dy < proj.radius * proj.radius) {
        if (p.godModeDuration > 0) {
          // invincible — projectile passes through
        } else if (ability === "shield" && p.shieldActive) {
          p.shieldActive = false; p.shieldCooldown = 5.0; hitFlashOut = 0.35;
        } else {
          return { ...state, platforms, player: respawnPlayer(state), enemies, projectiles: [], nextProjectileId, hitFlash: 0.6, checkpointFlash: checkpointFlashTick,
            coins: state.checkpointCoins.map((c) => ({ ...c })), collectedCoins: state.checkpointCollectedCoins };
        }
        break;
      }
    }
  }

  // 12c. Lava vent tick + fireball movement + collision
  const FIREBALL_SPEED = 380; // px/s upward
  const FIREBALL_RADIUS = 14;

  // Tick vent timers down
  const ventsTicked = state.lavaVents.map((v) => ({ ...v, timer: v.timer - dt }));

  // Spawn fireballs from vents whose timer expired, then reset timer
  let nextFireballId = state.nextFireballId;
  const spawnedFireballs: Fireball[] = [];
  const lavaVents = ventsTicked.map((v) => {
    if (v.timer <= 0) {
      spawnedFireballs.push({ id: nextFireballId++, x: v.x, y: state.canvasHeight + FIREBALL_RADIUS, radius: FIREBALL_RADIUS });
      return { ...v, timer: v.interval + v.timer }; // carry over overshoot
    }
    return v;
  });

  // Move existing fireballs upward (no gravity — lava magic)
  const fireballs: Fireball[] = [
    ...state.fireballs.map((fb) => ({ ...fb, y: fb.y - FIREBALL_SPEED * dt })).filter((fb) => fb.y > -FIREBALL_RADIUS * 2),
    ...spawnedFireballs,
  ];

  // Fireball ↔ player collision (use same invincibility window)
  if (hitFlash <= 0) {
    for (const fb of fireballs) {
      const nearX = Math.max(p.x, Math.min(p.x + p.width, fb.x));
      const nearY = Math.max(p.y, Math.min(p.y + p.height, fb.y));
      const dx = fb.x - nearX, dy = fb.y - nearY;
      if (dx * dx + dy * dy < fb.radius * fb.radius) {
        if (p.godModeDuration > 0) {
          // invincible — fireball passes through
        } else if (ability === "shield" && p.shieldActive) {
          p.shieldActive = false; p.shieldCooldown = 5.0; hitFlashOut = 0.35;
        } else {
          return { ...state, platforms, player: respawnPlayer(state), enemies, lavaVents, fireballs: [], nextFireballId, hitFlash: 0.6, checkpointFlash: checkpointFlashTick,
            coins: state.checkpointCoins.map((c) => ({ ...c })), collectedCoins: state.checkpointCollectedCoins };
        }
        break;
      }
    }
  }

  // 12d. Ice vent tick + ice ball movement + collision
  const ICE_BALL_SPEED  = 240; // px/s horizontal
  const ICE_BALL_RADIUS = 12;

  const iceVentsTicked = state.iceVents.map((v) => ({ ...v, timer: v.timer - dt }));
  let nextIceBallId = state.nextIceBallId;
  const spawnedIceBalls: Fireball[] = [];
  const ICE_BALL_MAX = 5;
  const iceVents = iceVentsTicked.map((v) => {
    if (v.timer <= 0) {
      if (state.iceBalls.length + spawnedIceBalls.length < ICE_BALL_MAX) {
        spawnedIceBalls.push({
          id: nextIceBallId++,
          x: v.x, y: v.y,
          radius: ICE_BALL_RADIUS,
          velX: v.velX > 0 ? ICE_BALL_SPEED : -ICE_BALL_SPEED,
          isIce: true,
        });
      }
      return { ...v, timer: v.interval + v.timer };
    }
    return v;
  });

  // Move ice balls horizontally; cull when they leave the world bounds
  const iceBalls: Fireball[] = [
    ...state.iceBalls
      .map((fb) => ({ ...fb, x: fb.x + (fb.velX ?? 0) * dt }))
      .filter((fb) => fb.x > -60 && fb.x < state.worldWidth + 60),
    ...spawnedIceBalls,
  ];

  // Ice ball ↔ player collision
  if (hitFlash <= 0) {
    for (const fb of iceBalls) {
      const nearX = Math.max(p.x, Math.min(p.x + p.width, fb.x));
      const nearY = Math.max(p.y, Math.min(p.y + p.height, fb.y));
      const dx = fb.x - nearX, dy = fb.y - nearY;
      if (dx * dx + dy * dy < fb.radius * fb.radius) {
        if (p.godModeDuration > 0) {
          // invincible — ice ball passes through
        } else if (ability === "shield" && p.shieldActive) {
          p.shieldActive = false; p.shieldCooldown = 5.0; hitFlashOut = 0.35;
        } else {
          return { ...state, platforms, player: respawnPlayer(state), enemies, iceVents, iceBalls: [], nextIceBallId, hitFlash: 0.6, checkpointFlash: checkpointFlashTick,
            coins: state.checkpointCoins.map((c) => ({ ...c })), collectedCoins: state.checkpointCollectedCoins };
        }
        break;
      }
    }
  }

  // 13. Coin collection
  let collectedCoins = state.collectedCoins;
  const pcx = p.x + p.width / 2, pcy = p.y + p.height / 2;
  const coins = state.coins.map((coin) => {
    if (coin.collected) return coin;
    const dx = pcx - coin.x, dy = pcy - coin.y;
    if (Math.sqrt(dx * dx + dy * dy) < COIN_COLLECT_DIST + coin.radius) {
      collectedCoins++;
      return { ...coin, collected: true };
    }
    return coin;
  });

  // 14. Checkpoint activation
  let respawnX = state.respawnX;
  let respawnY = state.respawnY;
  let checkpointFlash = checkpointFlashTick;
  let checkpointCoins = state.checkpointCoins;
  let checkpointCollectedCoins = state.checkpointCollectedCoins;
  const checkpoints = state.checkpoints.map((cp) => {
    if (cp.activated) return cp;
    const pBottom = p.y + p.height;
    if (Math.abs(pcx - cp.x) < 42 && pBottom >= cp.y - 8 && pBottom <= cp.y + 12 && p.onGround) {
      respawnX = cp.x - PLAYER_WIDTH / 2;
      respawnY = cp.y - PLAYER_HEIGHT;
      checkpointFlash = 1.8;
      // Snapshot coins at this checkpoint — only coins collected up to here are kept on death
      checkpointCoins = coins.map((c) => ({ ...c }));
      checkpointCollectedCoins = collectedCoins;
      return { ...cp, activated: true };
    }
    return cp;
  });

  // 15. Smooth camera lerp (horizontal — locked at 0 for vertical levels)
  const targetCamX = state.levelId === -1 ? 0 : Math.max(0, Math.min(
    p.x - state.canvasWidth / 2 + p.width / 2,
    state.worldWidth - state.canvasWidth
  ));
  const newCameraX = state.cameraX + (targetCamX - state.cameraX) * Math.min(1, CAM_LERP * dt);

  // Vertical camera for bottom-to-top climbing levels
  let cameraY = state.cameraY ?? 0;
  if (state.levelId === -1) {
    // No upper clamp — at the top of the shaft the camera keeps following the
    // player past world y:0 so the portal area doesn't hide them at the screen edge.
    const targetCamY = Math.min(
      p.y - state.canvasHeight / 2 + p.height / 2,
      state.worldHeight - state.canvasHeight
    );
    cameraY = cameraY + (targetCamY - cameraY) * Math.min(1, CAM_LERP * dt);
  }

  const gx = goalX(state.worldWidth);
  const goalYVal = state.goalY ?? (state.canvasHeight - 60);
  const inPortalZone = state.levelId === -1
    ? p.x + p.width / 2 >= gx && p.x + p.width / 2 <= gx + 60
      && p.y + p.height >= goalYVal - 10 && p.y + p.height <= goalYVal + 60
    : p.x + p.width / 2 >= gx && p.x + p.width / 2 <= gx + 60;

  let glitchTimer = Math.max(0, state.glitchTimer - dt);
  let glitchPhase = state.glitchPhase ?? 0;
  let crackProgress = state.crackProgress ?? 0;
  let completed = false;
  let completionTimer = state.completionTimer;

  // All levels complete normally when the player reaches the portal.
  // Void Castle boss level (-2) has no portal — no escape.
  completed = state.levelId === -2 ? false : inPortalZone;
  completionTimer = completed && !state.completed ? 0 : state.completionTimer;

  // Void Reaper proximity trigger: once the player gets within ~320 px of the
  // Reaper for the first time, swap from "idle" into "dialogue".
  // Also clear any in-flight movement state so they can't dash/slam/jump-buffer
  // their way past the freeze on the first frame of the encounter.
  let bossPhase = state.bossPhase;
  let bossDialogueIndex = state.bossDialogueIndex;
  if (state.levelId === -2 && bossPhase === "idle") {
    if (p.x > 800 || Math.abs((p.x + p.width / 2) - 1100) < 320) {
      bossPhase = "dialogue";
      bossDialogueIndex = 0;
      p.velX = 0;
      p.isDashing = false;
      p.dashTimer = 0;
      p.slamming = false;
      p.jumpBuffer = 0;
    }
  }

  // ── Void Reaper boss fight ─────────────────────────────────────────────────
  // Tick boss AI, move/steer homing void orbs, fire energy beams, and resolve
  // collisions (orb → boss self-damage; orb/beam → player respawn).
  let boss = state.boss;
  let voidOrbs = state.voidOrbs;
  let nextVoidOrbId = state.nextVoidOrbId;
  if (state.levelId === -2 && bossPhase === "fight" && !boss.defeated) {
    const bossGroundY = state.canvasHeight - 60;
    const ORB_SPEED = 250;
    const ORB_TURN_RATE = 2.2;
    const ATTACK_CADENCE = 1.4;
    const BEAM_CHARGE = 1.2;
    const BEAM_RECOVERY = 1.6;
    const BOSS_MOVE_SPEED = VOID_REAPER_SPEED;
    const BOSS_SELF_DAMAGE = 0.05;
    // The boss is "frozen" during the mid-fight cutscene: mid-dialogue active,
    // the brighten/vanish animation running, or fully vanished. While frozen
    // he doesn't move, doesn't attack, and can't be damaged.
    const inMidDialogue = boss.midDialogueIndex >= 0;
    const vanishing = boss.vanishTimer > 0;
    const frozen = inMidDialogue || vanishing || boss.vanished;
    const playerCenterX = p.x + p.width / 2;
    const playerCenterY = p.y + p.height / 2;

    // ── Boss movement: drift toward targetX, re-pick periodically ───────────
    // We deliberately bias new targets to sometimes land on the OPPOSITE side
    // of the player so they can't camp behind him to farm self-hits.
    // FROZEN during mid-fight cutscene / vanish — boss stands still.
    let bossX = boss.x;
    let targetX = boss.targetX;
    let retargetTimer = boss.retargetTimer - dt;
    if (!frozen && retargetTimer <= 0) {
      // Pick a new target — half the time on the opposite side of the player.
      // We clamp BOTH to world arena bounds AND to a max distance from the
      // player so he can't drift offscreen — fight stays in view always.
      const arenaMin = VOID_REAPER_MIN_X, arenaMax = VOID_REAPER_MAX_X;
      const MAX_OFFSET = 480; // max distance from player so he stays visible
      const MIN_OFFSET = 200; // min distance so he doesn't body-block
      const flip = Math.random() < 0.5;
      let candidate: number;
      if (flip) {
        // opposite side of player
        candidate = playerCenterX < bossX
          ? playerCenterX + MIN_OFFSET + Math.random() * (MAX_OFFSET - MIN_OFFSET)
          : playerCenterX - MIN_OFFSET - Math.random() * (MAX_OFFSET - MIN_OFFSET);
      } else {
        // anywhere on either side of player, within visible range
        const side = Math.random() < 0.5 ? -1 : 1;
        candidate = playerCenterX + side * (MIN_OFFSET + Math.random() * (MAX_OFFSET - MIN_OFFSET));
      }
      // Clamp to player-relative range, then to arena bounds.
      candidate = Math.max(playerCenterX - MAX_OFFSET, Math.min(playerCenterX + MAX_OFFSET, candidate));
      candidate = Math.max(arenaMin, Math.min(arenaMax, candidate));
      targetX = candidate;
      retargetTimer = 1.6 + Math.random() * 1.4;
    }
    if (!frozen) {
      // Safety: if the player is so far from boss that current target is no
      // longer in visible range, force a new target on the next frame.
      if (Math.abs(targetX - playerCenterX) > 700) retargetTimer = 0;
      // Drift toward target
      const moveDx = targetX - bossX;
      const moveStep = BOSS_MOVE_SPEED * dt;
      if (Math.abs(moveDx) <= moveStep) bossX = targetX;
      else bossX += Math.sign(moveDx) * moveStep;
    }

    const bossHitbox: Rect = {
      x: bossX - VOID_REAPER_HITBOX.halfWidth,
      y: bossGroundY - VOID_REAPER_HITBOX.height,
      width: VOID_REAPER_HITBOX.halfWidth * 2,
      height: VOID_REAPER_HITBOX.height,
    };
    const origin = voidReaperOrbOrigin(bossX, playerCenterX, state.canvasHeight);

    let bossNext: BossState = {
      ...boss,
      x: bossX, targetX, retargetTimer,
      hitFlash: Math.max(0, boss.hitFlash - dt),
      vanishTimer: Math.max(0, boss.vanishTimer - dt),
    };
    // Once the vanish animation completes, mark the boss as fully gone.
    if (boss.vanishTimer > 0 && bossNext.vanishTimer <= 0) {
      bossNext = { ...bossNext, vanished: true };
    }

    // Tick attack/beam timers and spawn new attacks. All combat is paused
    // while the mid-fight cutscene plays (dialogue, vanish, or vanished).
    const newOrbs: VoidOrb[] = [];
    if (frozen) {
      // No-op: combat is fully paused.
    } else if (bossNext.beamState !== "off") {
      const t = bossNext.beamTimer - dt;
      if (bossNext.beamState === "charging" && t <= 0) {
        bossNext = { ...bossNext, beamState: "firing", beamTimer: 0.5 };
      } else if (bossNext.beamState === "firing" && t <= 0) {
        bossNext = { ...bossNext, beamState: "off", beamTimer: 0, attackTimer: BEAM_RECOVERY };
      } else {
        bossNext = { ...bossNext, beamTimer: t };
      }
    } else {
      const t = bossNext.attackTimer - dt;
      if (t <= 0) {
        const idxInCycle = bossNext.attackIndex % 4;
        if (idxInCycle < 3) {
          // Aim vector from boss hand → player; spawn a single homing orb.
          const dx = playerCenterX - origin.x;
          const dy = playerCenterY - origin.y;
          const mag = Math.max(1, Math.hypot(dx, dy));
          const aimX = dx / mag, aimY = dy / mag;
          newOrbs.push({
            id: nextVoidOrbId++,
            x: origin.x, y: origin.y,
            velX: aimX * ORB_SPEED, velY: aimY * ORB_SPEED,
            radius: 18, life: 7,
          });
          bossNext = { ...bossNext, attackTimer: ATTACK_CADENCE, attackIndex: bossNext.attackIndex + 1 };
        } else {
          // Charge an energy beam locked to the player's current Y, firing
          // toward whichever side the player is on at this moment.
          const dir: -1 | 1 = playerCenterX < bossX ? -1 : 1;
          bossNext = {
            ...bossNext,
            beamState: "charging", beamTimer: BEAM_CHARGE, beamY: playerCenterY,
            beamOriginX: bossX, beamDir: dir,
            attackTimer: 0, attackIndex: bossNext.attackIndex + 1,
          };
        }
      } else {
        bossNext = { ...bossNext, attackTimer: t };
      }
    }

    // Move + steer existing orbs (newly spawned ones skip steering this frame)
    const steeredOrbs: VoidOrb[] = [];
    for (const orb of voidOrbs) {
      const dx = playerCenterX - orb.x;
      const dy = playerCenterY - orb.y;
      const dist = Math.max(1, Math.hypot(dx, dy));
      const desiredVx = (dx / dist) * ORB_SPEED;
      const desiredVy = (dy / dist) * ORB_SPEED;
      const k = Math.min(1, dt * ORB_TURN_RATE);
      let vx = orb.velX * (1 - k) + desiredVx * k;
      let vy = orb.velY * (1 - k) + desiredVy * k;
      const vmag = Math.max(1, Math.hypot(vx, vy));
      vx = (vx / vmag) * ORB_SPEED;
      vy = (vy / vmag) * ORB_SPEED;
      const nlife = orb.life - dt;
      if (nlife > 0) {
        steeredOrbs.push({
          ...orb,
          x: orb.x + vx * dt, y: orb.y + vy * dt,
          velX: vx, velY: vy, life: nlife,
        });
      }
    }
    for (const o of newOrbs) steeredOrbs.push(o);

    // Orb ↔ boss collision (self-damage — the whole point of the fight).
    // Boss is INVULNERABLE while frozen (dialogue/vanish/vanished); orbs just
    // pass through so we don't waste damage on the freeze.
    const afterBossHits: VoidOrb[] = [];
    let bossHp = bossNext.hp;
    let bossFlash = bossNext.hitFlash;
    if (!frozen) {
      for (const orb of steeredOrbs) {
        const nx = Math.max(bossHitbox.x, Math.min(bossHitbox.x + bossHitbox.width, orb.x));
        const ny = Math.max(bossHitbox.y, Math.min(bossHitbox.y + bossHitbox.height, orb.y));
        const ox = orb.x - nx, oy = orb.y - ny;
        if (ox * ox + oy * oy < orb.radius * orb.radius) {
          bossHp = Math.max(0, bossHp - BOSS_SELF_DAMAGE);
          bossFlash = 0.35;
          continue; // orb consumed on impact
        }
        afterBossHits.push(orb);
      }
    } else {
      for (const orb of steeredOrbs) afterBossHits.push(orb);
    }
    bossNext = { ...bossNext, hp: bossHp, hitFlash: bossFlash };

    // ── Phase 2 trigger ─────────────────────────────────────────────────────
    // Edge-triggered on HP crossing 50%. Using prevHp (before this frame's
    // damage) guarantees the transition fires even if multiple orb hits in
    // a single frame would have overkilled straight past 0.5. We also CLAMP
    // HP to 0.5 on the crossing frame so the boss can't be killed during the
    // mid-fight cutscene. Trigger freezes the boss and starts dialogue.
    let phaseChangeOrbsCleared = false;
    const prevHp = boss.hp;
    if (bossNext.phase === 1 && prevHp > 0.5 && bossHp <= 0.5) {
      bossHp = 0.5;
      bossNext = {
        ...bossNext,
        hp: bossHp,
        phase: 2,
        midDialogueIndex: 0,   // open first mid-fight line
        vanishTimer: 0,
        vanished: false,
        beamState: "off", beamTimer: 0,
        attackTimer: 0,
        hitFlash: 0,
      };
      phaseChangeOrbsCleared = true;
    }

    // ── Boss body ↔ player collision (touch damage) ──────────────────────────
    // Touching the Reaper's body stuns the player for 1s and knocks them away
    // from his center. Skipped while he's frozen (mid-dialogue / vanishing),
    // and a shield absorbs the hit instead of stunning. Re-trigger is gated on
    // the existing stunTimer so we don't keep popping the player every frame
    // they overlap.
    if (!frozen && p.stunTimer <= 0 && !(p.godModeDuration > 0)) {
      const pRect: Rect = { x: p.x, y: p.y, width: p.width, height: p.height };
      if (rectsOverlap(pRect, bossHitbox)) {
        if (ability === "shield" && p.shieldActive) {
          p.shieldActive = false; p.shieldCooldown = 5.0; hitFlashOut = 0.35;
        } else {
          const bossCenterX = bossHitbox.x + bossHitbox.width / 2;
          const dir = (p.x + p.width / 2) < bossCenterX ? -1 : 1;
          p.velX = dir * 520;   // strong horizontal knockback
          p.velY = -360;        // small upward pop so they actually fly back
          p.stunTimer = 1.0;
          p.isDashing = false;  // cancel dash on hit
          p.dashTimer = 0;
          hitFlashOut = 0.35;
        }
      }
    }

    // Orb ↔ player collision
    let afterPlayerCheck = phaseChangeOrbsCleared ? [] : afterBossHits;
    if (!phaseChangeOrbsCleared && hitFlash <= 0) {
      for (const orb of afterBossHits) {
        const nx = Math.max(p.x, Math.min(p.x + p.width, orb.x));
        const ny = Math.max(p.y, Math.min(p.y + p.height, orb.y));
        const ox = orb.x - nx, oy = orb.y - ny;
        if (ox * ox + oy * oy < orb.radius * orb.radius) {
          if (p.godModeDuration > 0) {
            // pass through
          } else if (ability === "shield" && p.shieldActive) {
            p.shieldActive = false; p.shieldCooldown = 5.0; hitFlashOut = 0.35;
            afterPlayerCheck = afterBossHits.filter((o) => o.id !== orb.id);
          } else {
            return {
              ...state, platforms, player: respawnPlayer(state), enemies,
              projectiles: [], nextProjectileId,
              voidOrbs: [], nextVoidOrbId,
              boss: { ...bossNext, beamState: "off", beamTimer: 0, attackTimer: 1.0 },
              hitFlash: 0.6, checkpointFlash: checkpointFlashTick,
              coins: state.checkpointCoins.map((c) => ({ ...c })),
              collectedCoins: state.checkpointCollectedCoins,
            };
          }
          break;
        }
      }
    }

    // Beam ↔ player collision (only during firing — telegraph is harmless).
    // Gate on hitFlashOut, not hitFlash, so a shield that absorbed an orb
    // earlier in this same frame also covers the beam tick.
    if (bossNext.beamState === "firing" && hitFlashOut <= 0 && !(p.godModeDuration > 0)) {
      const beamThickness = 30;
      // Beam extends from boss's edge outward in beamDir to the world bound.
      const beamStartX = bossNext.beamOriginX + bossNext.beamDir * VOID_REAPER_HITBOX.halfWidth;
      const beamEndX = bossNext.beamDir < 0 ? 0 : state.worldWidth;
      const beamRect: Rect = {
        x: Math.min(beamStartX, beamEndX),
        y: bossNext.beamY - beamThickness / 2,
        width: Math.abs(beamEndX - beamStartX),
        height: beamThickness,
      };
      const pRect: Rect = { x: p.x, y: p.y, width: p.width, height: p.height };
      if (rectsOverlap(pRect, beamRect)) {
        if (ability === "shield" && p.shieldActive) {
          p.shieldActive = false; p.shieldCooldown = 5.0; hitFlashOut = 0.35;
        } else {
          return {
            ...state, platforms, player: respawnPlayer(state), enemies,
            projectiles: [], nextProjectileId,
            voidOrbs: [], nextVoidOrbId,
            boss: { ...bossNext, beamState: "off", beamTimer: 0, attackTimer: 1.0, hitFlash: 0 },
            hitFlash: 0.6, checkpointFlash: checkpointFlashTick,
            coins: state.checkpointCoins.map((c) => ({ ...c })),
            collectedCoins: state.checkpointCollectedCoins,
          };
        }
      }
    }

    // Defeat: clear attacks and transition to "defeated" phase
    if (bossHp <= 0 && !bossNext.defeated) {
      bossNext = { ...bossNext, defeated: true, beamState: "off", beamTimer: 0 };
      bossPhase = "defeated";
      afterPlayerCheck = [];
    }

    boss = bossNext;
    voidOrbs = afterPlayerCheck;
  }

  // ── Void Chase tick ─────────────────────────────────────────────────────
  // Advance the mist, check for mist-swallow death, and detect throne reach.
  let voidMistX = state.voidMistX;
  let voidChaseReachedThrone = state.voidChaseReachedThrone;
  if (state.levelId === -2 && bossPhase === "voidChase") {
    if (!voidChaseReachedThrone) {
      voidMistX += VOID_CHASE_MIST_SPEED * dt;
      // Mist swallows the player when their entire body is left of mist edge.
      // We use the player's right edge (p.x + width) so the player can briefly
      // dip a foot in without instant death — the mist must overtake them.
      const playerRight = p.x + p.width;
      if (playerRight < voidMistX && !(p.godModeDuration > 0)) {
        return {
          ...state, platforms,
          player: respawnPlayer(state),
          hitFlash: 0.6,
          voidMistX: VOID_CHASE_MIST_START_X,
        };
      }
    }
    // Throne reached: once standing past the throne threshold, lock in.
    if (!voidChaseReachedThrone && p.x >= VOID_CHASE_THRONE_X + 200) {
      voidChaseReachedThrone = true;
      p.velX = 0;
    }
  }

  return {
    ...state, player: p, platforms, coins, enemies, checkpoints, collectedCoins,
    checkpointCoins, checkpointCollectedCoins,
    cameraX: newCameraX, cameraY, hitFlash: hitFlashOut,
    respawnX, respawnY, checkpointFlash,
    completed, completionTimer, glitchTimer, glitchPhase, crackProgress,
    lavaVents, fireballs, nextFireballId,
    iceVents,  iceBalls,  nextIceBallId,
    projectiles, nextProjectileId,
    slamLanded, slamImpactX, slamImpactY,
    voiceLineTimer, vanishedEnemies,
    voidVoiceTimer, godVoiceTimer, blinkOrigin,
    bossPhase, bossDialogueIndex,
    boss, voidOrbs, nextVoidOrbId,
    voidMistX, voidChaseReachedThrone, voidDenyTauntTimer, voidDenyTauntKind,
  };
}

export function handleJump(state: GameState, ability: AbilityId = "dash", skinId = "default"): GameState {
  if (state.completed) return state;
  if (
    state.bossPhase === "dialogue" ||
    state.bossPhase === "intro" ||
    state.bossPhase === "defeated" ||
    (state.bossPhase === "voidChase" && state.voidChaseReachedThrone)
  ) return state;
  const p = { ...state.player };

  // Wall jump (always available regardless of ability)
  if (p.wallSliding && p.wallDir !== 0) {
    const cfg = WALL_JUMP_CFG[state.levelId] ?? WALL_JUMP_CFG[1];
    p.velX = -p.wallDir * cfg.forceX;
    p.velY = cfg.forceY;
    p.onGround = false;
    p.jumpCount = 1;
    p.wallSliding = false;
    p.wallDir = 0;
    p.coyoteTimer = 0;
    p.jumpBuffer = 0;
    p.needsGroundAfterWallJump = true;  // must land before using boundary wall slide again
    return { ...state, player: p };
  }

  // Double jump: allow a second air jump
  const jumpForce = skinId === "speedrun" ? JUMP_FORCE * 2 : JUMP_FORCE;
  const maxAirJumps = ability === "double_jump" ? 2 : MAX_JUMP_COUNT;
  const canJump = p.onGround || p.coyoteTimer > 0 || p.jumpCount < maxAirJumps;
  if (canJump) {
    p.velY = jumpForce;
    p.onGround = false;
    p.slamming = false; // cancel slam on jump
    p.jumpCount++;
    p.coyoteTimer = 0;
    p.jumpBuffer = 0;
    return { ...state, player: p };
  }

  // Can't jump yet — buffer the input for when player lands
  p.jumpBuffer = JUMP_BUFFER_TIME;
  return { ...state, player: p };
}

export function handleAbility(state: GameState, ability: AbilityId): GameState {
  if (state.completed) return state;
  if (
    state.bossPhase === "dialogue" ||
    state.bossPhase === "intro" ||
    state.bossPhase === "defeated" ||
    (state.bossPhase === "voidChase" && state.voidChaseReachedThrone)
  ) return state;
  const p = { ...state.player };

  switch (ability) {
    case "dash":
      if (p.dashCooldown > 0 || p.isDashing) return state;
      p.isDashing = true;
      p.dashTimer = DASH_DURATION;
      p.dashCooldown = DASH_COOLDOWN;
      p.velY = 0;
      return { ...state, player: p };
    case "slam":
      if (p.onGround || p.slamming || p.slamCooldown > 0) return state;
      p.slamming = true;
      p.velY = 820;
      p.velX = 0;
      return { ...state, player: p };
    default:
      return state; // double_jump and shield have no manual trigger
  }
}

/** @deprecated use handleAbility */
export function handleDash(state: GameState): GameState {
  return handleAbility(state, "dash");
}
