import { LEVELS } from "./levels";
import type { Vec2, Rect, Platform, Coin, Enemy, Player, Checkpoint, GameState } from "./types";

export type { Vec2, Rect, Platform, Coin, Enemy, Player, Checkpoint, GameState };

export const GRAVITY = 1800;
export const PLAYER_SPEED = 260;
export const JUMP_FORCE = -840;
export const MAX_FALL_SPEED = 900;
export const MAX_JUMP_COUNT = 1;
export const PLAYER_WIDTH = 36;
export const PLAYER_HEIGHT = 48;
export const COIN_COLLECT_DIST = 22;
export const COMPLETION_DURATION = 2.6;

export const DASH_SPEED = 560;
export const DASH_DURATION = 0.13;
export const DASH_COOLDOWN = 0.85;

// Wall jump config per level: harder levels give less horizontal boost and faster wall slide.
// forceX: horizontal kick away from wall
// forceY: vertical jump force on wall jump
// maxSlideSpeed: max fall speed while sliding (lower = slower fall = easier)
const WALL_JUMP_CFG: Record<number, { forceX: number; forceY: number; maxSlideSpeed: number }> = {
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
  };
}

export function createLevelState(levelId: number, canvasWidth: number, canvasHeight: number): GameState {
  const def = LEVELS.find((l) => l.id === levelId) ?? LEVELS[0];
  const platforms = def.buildPlatforms(canvasHeight);
  const rawCoins  = def.buildCoins(canvasHeight);
  const coins: Coin[] = rawCoins.map((c) => ({ ...c, collected: false }));
  const enemies: Enemy[] = def.buildEnemies(canvasHeight);
  const checkpoints: Checkpoint[] = def.buildCheckpoints(canvasHeight);

  const spawnX = 60;
  const spawnY = canvasHeight - 60 - PLAYER_HEIGHT;

  return {
    levelId, platforms, coins, enemies, checkpoints,
    player: freshPlayer(spawnX, spawnY),
    collectedCoins: 0, totalCoins: coins.length,
    cameraX: 0, worldWidth: def.worldWidth,
    worldHeight: canvasHeight, canvasWidth, canvasHeight,
    completed: false, completionTimer: 0, hitFlash: 0,
    respawnX: spawnX, respawnY: spawnY,
    checkpointFlash: 0,
  };
}

function rectsOverlap(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x &&
         a.y < b.y + b.height && a.y + a.height > b.y;
}

function respawnPlayer(state: GameState): Player {
  return {
    ...freshPlayer(state.respawnX, state.respawnY),
    // Preserve dash cooldown on respawn (can't spam respawn to reset it)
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

export function updateGame(state: GameState, keys: Set<string>, dt: number): GameState {
  if (state.completed) {
    const completionTimer = state.completionTimer + dt;
    const p = { ...state.player };
    if (state.completionTimer < 0.9) {
      p.velX = 0; p.velY = -60;
      p.y += p.velY * dt;
    }
    return { ...state, player: p, completionTimer };
  }

  const hitFlash = Math.max(0, state.hitFlash - dt);
  const checkpointFlashTick = Math.max(0, state.checkpointFlash - dt);

  // 1. Move platforms
  const platforms = movePlatforms(state.platforms, dt);

  // 2. Tick dash timers
  const p = { ...state.player };
  p.dashCooldown = Math.max(0, p.dashCooldown - dt);
  if (p.isDashing) {
    p.dashTimer = Math.max(0, p.dashTimer - dt);
    if (p.dashTimer <= 0) p.isDashing = false;
  }

  // 3. Horizontal input and physics
  const left  = keys.has("ArrowLeft")  || keys.has("a") || keys.has("A");
  const right = keys.has("ArrowRight") || keys.has("d") || keys.has("D");

  if (p.isDashing) {
    // Lock velocity during dash; gravity suspended
    p.velX = p.facingRight ? DASH_SPEED : -DASH_SPEED;
    // velY stays but gravity isn't applied — gives a floating dash feel
  } else {
    if (left)       { p.velX = -PLAYER_SPEED; p.facingRight = false; }
    else if (right) { p.velX =  PLAYER_SPEED; p.facingRight = true; }
    else            { p.velX = 0; }
    p.velY = Math.min(p.velY + GRAVITY * dt, MAX_FALL_SPEED);
  }

  p.x += p.velX * dt;
  p.x  = Math.max(0, Math.min(p.x, state.worldWidth - p.width));
  p.y += p.velY * dt;
  p.onGround = false;

  // 4. Platform collision + wall detection
  let ridingVelX = 0;
  let wallDir = 0; // -1 = touching left wall, 1 = touching right wall

  for (const plat of platforms) {
    if (!rectsOverlap(p, plat)) continue;
    const oL = p.x + p.width  - plat.x;
    const oR = plat.x + plat.width  - p.x;
    const oT = p.y + p.height - plat.y;
    const oB = plat.y + plat.height - p.y;
    const m = Math.min(oL, oR, oT, oB);

    if (m === oT && p.velY >= 0) {
      p.y = plat.y - p.height; p.velY = 0; p.onGround = true; p.jumpCount = 0;
      ridingVelX = plat.moveVelX ?? 0;
    } else if (m === oB && p.velY < 0) {
      p.y = plat.y + plat.height; p.velY = 0;
    } else if (m === oL) {
      p.x = plat.x - p.width;
      if (!p.onGround) wallDir = 1;  // wall is to the player's right
    } else if (m === oR) {
      p.x = plat.x + plat.width;
      if (!p.onGround) wallDir = -1; // wall is to the player's left
    }
  }

  // 5. Wall slide: player pressing into wall while airborne
  const cfg = WALL_JUMP_CFG[state.levelId] ?? WALL_JUMP_CFG[1];
  const pressingTowardWall = (wallDir === 1 && right) || (wallDir === -1 && left);
  const wallSliding = wallDir !== 0 && !p.onGround && pressingTowardWall;

  if (wallSliding && p.velY > cfg.maxSlideSpeed) {
    p.velY = cfg.maxSlideSpeed;
  }
  p.wallSliding = wallSliding;
  p.wallDir = wallDir;

  // 6. Carry player on moving platform
  if (p.onGround && ridingVelX !== 0) {
    p.x += ridingVelX * dt;
    p.x = Math.max(0, Math.min(p.x, state.worldWidth - p.width));
  }

  // 7. Prevent free air jump after walking off ledge
  if (!p.onGround && !p.wallSliding && p.jumpCount === 0) {
    p.jumpCount = MAX_JUMP_COUNT;
  }

  // 8. Fell into void → respawn
  if (p.y > state.worldHeight + 100) {
    return {
      ...state, platforms,
      player: respawnPlayer(state),
      hitFlash: 0.5,
      checkpointFlash: checkpointFlashTick,
    };
  }

  // 9. Update enemies
  const enemies = state.enemies.map((e) => {
    let { x, velX, facingRight } = e;
    x += velX * dt;
    if (x <= e.minX)            { x = e.minX; velX =  e.speed; facingRight = true; }
    if (x + e.width >= e.maxX) { x = e.maxX - e.width; velX = -e.speed; facingRight = false; }
    return { ...e, x, velX, facingRight };
  });

  // 10. Enemy collision → respawn
  if (hitFlash <= 0) {
    for (const e of enemies) {
      if (rectsOverlap(p, e)) {
        return {
          ...state, platforms,
          player: respawnPlayer(state),
          enemies, hitFlash: 0.6,
          checkpointFlash: checkpointFlashTick,
        };
      }
    }
  }

  // 11. Coin collection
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

  // 12. Checkpoint activation
  let respawnX = state.respawnX;
  let respawnY = state.respawnY;
  let checkpointFlash = checkpointFlashTick;
  const checkpoints = state.checkpoints.map((cp) => {
    if (cp.activated) return cp;
    const pBottom = p.y + p.height;
    if (Math.abs(pcx - cp.x) < 42 && pBottom >= cp.y - 8 && pBottom <= cp.y + 12 && p.onGround) {
      respawnX = cp.x - PLAYER_WIDTH / 2;
      respawnY = cp.y - PLAYER_HEIGHT;
      checkpointFlash = 1.8;
      return { ...cp, activated: true };
    }
    return cp;
  });

  const targetCamX = p.x - state.canvasWidth / 2 + p.width / 2;
  const newCameraX = Math.max(0, Math.min(targetCamX, state.worldWidth - state.canvasWidth));

  const gx = goalX(state.worldWidth);
  const completed = p.x + p.width / 2 >= gx && p.x + p.width / 2 <= gx + 60;

  return {
    ...state, player: p, platforms, coins, enemies, checkpoints, collectedCoins,
    cameraX: newCameraX, hitFlash,
    respawnX, respawnY, checkpointFlash,
    completed,
    completionTimer: completed && !state.completed ? 0 : state.completionTimer,
  };
}

export function handleJump(state: GameState): GameState {
  if (state.completed) return state;
  const p = { ...state.player };

  // Wall jump: if pressing against a wall, jump away from it
  if (p.wallSliding && p.wallDir !== 0) {
    const cfg = WALL_JUMP_CFG[state.levelId] ?? WALL_JUMP_CFG[1];
    p.velX = -p.wallDir * cfg.forceX; // kick away from wall
    p.velY = cfg.forceY;
    p.onGround = false;
    p.jumpCount = 1;
    p.wallSliding = false;
    p.wallDir = 0;
    return { ...state, player: p };
  }

  // Normal jump
  if (p.onGround || p.jumpCount < MAX_JUMP_COUNT) {
    p.velY = JUMP_FORCE; p.onGround = false; p.jumpCount++;
    return { ...state, player: p };
  }

  return state;
}

export function handleDash(state: GameState): GameState {
  if (state.completed) return state;
  const p = { ...state.player };
  if (p.dashCooldown > 0 || p.isDashing) return state;

  p.isDashing = true;
  p.dashTimer = DASH_DURATION;
  p.dashCooldown = DASH_COOLDOWN;
  p.velY = 0; // cancel vertical momentum for a clean horizontal burst
  return { ...state, player: p };
}
