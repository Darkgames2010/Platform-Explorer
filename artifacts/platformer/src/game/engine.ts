export interface Vec2 {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Platform extends Rect {
  id: number;
  color?: string;
}

export interface Player {
  x: number;
  y: number;
  width: number;
  height: number;
  velX: number;
  velY: number;
  onGround: boolean;
  facingRight: boolean;
  jumpCount: number;
}

export interface GameState {
  player: Player;
  platforms: Platform[];
  cameraX: number;
  worldWidth: number;
  worldHeight: number;
  canvasWidth: number;
  canvasHeight: number;
}

export const GRAVITY = 1800;
export const PLAYER_SPEED = 260;
export const JUMP_FORCE = -620;
export const MAX_FALL_SPEED = 900;
export const MAX_JUMP_COUNT = 1;
export const PLAYER_WIDTH = 36;
export const PLAYER_HEIGHT = 48;

export function createInitialState(canvasWidth: number, canvasHeight: number): GameState {
  const worldWidth = 4000;
  const worldHeight = canvasHeight;

  const platforms: Platform[] = [
    { id: 0, x: 0, y: canvasHeight - 60, width: 500, height: 60 },
    { id: 1, x: 600, y: canvasHeight - 60, width: 400, height: 60 },
    { id: 2, x: 1080, y: canvasHeight - 60, width: 300, height: 60 },
    { id: 3, x: 260, y: canvasHeight - 180, width: 160, height: 20, color: "#4ade80" },
    { id: 4, x: 500, y: canvasHeight - 260, width: 140, height: 20, color: "#4ade80" },
    { id: 5, x: 700, y: canvasHeight - 200, width: 160, height: 20, color: "#4ade80" },
    { id: 6, x: 900, y: canvasHeight - 300, width: 180, height: 20, color: "#4ade80" },
    { id: 7, x: 1100, y: canvasHeight - 220, width: 140, height: 20, color: "#4ade80" },
    { id: 8, x: 1300, y: canvasHeight - 60, width: 500, height: 60 },
    { id: 9, x: 1350, y: canvasHeight - 170, width: 150, height: 20, color: "#4ade80" },
    { id: 10, x: 1550, y: canvasHeight - 280, width: 130, height: 20, color: "#4ade80" },
    { id: 11, x: 1750, y: canvasHeight - 60, width: 400, height: 60 },
    { id: 12, x: 1800, y: canvasHeight - 180, width: 120, height: 20, color: "#4ade80" },
    { id: 13, x: 2000, y: canvasHeight - 60, width: 300, height: 60 },
    { id: 14, x: 2100, y: canvasHeight - 200, width: 140, height: 20, color: "#4ade80" },
    { id: 15, x: 2400, y: canvasHeight - 60, width: 600, height: 60 },
    { id: 16, x: 2450, y: canvasHeight - 160, width: 120, height: 20, color: "#4ade80" },
    { id: 17, x: 2650, y: canvasHeight - 260, width: 130, height: 20, color: "#4ade80" },
    { id: 18, x: 2850, y: canvasHeight - 180, width: 150, height: 20, color: "#4ade80" },
    { id: 19, x: 3100, y: canvasHeight - 60, width: 900, height: 60 },
    { id: 20, x: 3200, y: canvasHeight - 200, width: 140, height: 20, color: "#4ade80" },
    { id: 21, x: 3400, y: canvasHeight - 320, width: 130, height: 20, color: "#4ade80" },
    { id: 22, x: 3600, y: canvasHeight - 180, width: 160, height: 20, color: "#4ade80" },
    { id: 23, x: 3800, y: canvasHeight - 300, width: 140, height: 20, color: "#4ade80" },
  ];

  const player: Player = {
    x: 60,
    y: canvasHeight - 60 - PLAYER_HEIGHT,
    width: PLAYER_WIDTH,
    height: PLAYER_HEIGHT,
    velX: 0,
    velY: 0,
    onGround: false,
    facingRight: true,
    jumpCount: 0,
  };

  return {
    player,
    platforms,
    cameraX: 0,
    worldWidth,
    worldHeight,
    canvasWidth,
    canvasHeight,
  };
}

export function rectsOverlap(a: Rect, b: Rect): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

export function updateGame(
  state: GameState,
  keys: Set<string>,
  dt: number
): GameState {
  const p = { ...state.player };
  let platforms = state.platforms;

  const left = keys.has("ArrowLeft") || keys.has("a") || keys.has("A");
  const right = keys.has("ArrowRight") || keys.has("d") || keys.has("D");
  const jump = keys.has("ArrowUp") || keys.has("w") || keys.has("W") || keys.has(" ");

  if (left) {
    p.velX = -PLAYER_SPEED;
    p.facingRight = false;
  } else if (right) {
    p.velX = PLAYER_SPEED;
    p.facingRight = true;
  } else {
    p.velX = 0;
  }

  p.velY = Math.min(p.velY + GRAVITY * dt, MAX_FALL_SPEED);

  p.x += p.velX * dt;
  p.x = Math.max(0, Math.min(p.x, state.worldWidth - p.width));

  p.y += p.velY * dt;

  p.onGround = false;

  for (const plat of platforms) {
    if (!rectsOverlap(p, plat)) continue;

    const overlapLeft = p.x + p.width - plat.x;
    const overlapRight = plat.x + plat.width - p.x;
    const overlapTop = p.y + p.height - plat.y;
    const overlapBottom = plat.y + plat.height - p.y;

    const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);

    if (minOverlap === overlapTop && p.velY >= 0) {
      p.y = plat.y - p.height;
      p.velY = 0;
      p.onGround = true;
      p.jumpCount = 0;
    } else if (minOverlap === overlapBottom && p.velY < 0) {
      p.y = plat.y + plat.height;
      p.velY = 0;
    } else if (minOverlap === overlapLeft) {
      p.x = plat.x - p.width;
    } else if (minOverlap === overlapRight) {
      p.x = plat.x + plat.width;
    }
  }

  if (p.y > state.worldHeight + 100) {
    p.y = state.canvasHeight - 60 - PLAYER_HEIGHT;
    p.x = 60;
    p.velX = 0;
    p.velY = 0;
    p.jumpCount = 0;
    p.onGround = false;
  }

  const targetCamX = p.x - state.canvasWidth / 2 + p.width / 2;
  const newCameraX = Math.max(0, Math.min(targetCamX, state.worldWidth - state.canvasWidth));

  return {
    ...state,
    player: p,
    cameraX: newCameraX,
  };
}

export function handleJump(state: GameState): GameState {
  const p = { ...state.player };

  if (p.jumpCount < MAX_JUMP_COUNT || p.onGround) {
    p.velY = JUMP_FORCE;
    p.onGround = false;
    p.jumpCount += 1;
    return { ...state, player: p };
  }

  return state;
}
