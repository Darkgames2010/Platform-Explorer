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

export interface Coin {
  id: number;
  x: number;
  y: number;
  radius: number;
  collected: boolean;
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
  coins: Coin[];
  collectedCoins: number;
  totalCoins: number;
  cameraX: number;
  worldWidth: number;
  worldHeight: number;
  canvasWidth: number;
  canvasHeight: number;
}

export const GRAVITY = 1800;
export const PLAYER_SPEED = 260;
export const JUMP_FORCE = -840;
export const MAX_FALL_SPEED = 900;
export const MAX_JUMP_COUNT = 1;
export const PLAYER_WIDTH = 36;
export const PLAYER_HEIGHT = 48;
export const COIN_RADIUS = 10;
export const COIN_COLLECT_DIST = 22;

function makeCoin(id: number, x: number, y: number): Coin {
  return { id, x, y, radius: COIN_RADIUS, collected: false };
}

export function createInitialState(canvasWidth: number, canvasHeight: number): GameState {
  const worldWidth = 4000;
  const worldHeight = canvasHeight;

  const platforms: Platform[] = [
    { id: 0,  x: 0,    y: canvasHeight - 60,  width: 500, height: 60 },
    { id: 1,  x: 600,  y: canvasHeight - 60,  width: 400, height: 60 },
    { id: 2,  x: 1080, y: canvasHeight - 60,  width: 300, height: 60 },
    { id: 3,  x: 260,  y: canvasHeight - 190, width: 160, height: 20, color: "#4ade80" },
    { id: 4,  x: 500,  y: canvasHeight - 280, width: 140, height: 20, color: "#4ade80" },
    { id: 5,  x: 700,  y: canvasHeight - 210, width: 160, height: 20, color: "#4ade80" },
    { id: 6,  x: 900,  y: canvasHeight - 320, width: 180, height: 20, color: "#4ade80" },
    { id: 7,  x: 1100, y: canvasHeight - 230, width: 140, height: 20, color: "#4ade80" },
    { id: 8,  x: 1300, y: canvasHeight - 60,  width: 500, height: 60 },
    { id: 9,  x: 1350, y: canvasHeight - 180, width: 150, height: 20, color: "#4ade80" },
    { id: 10, x: 1550, y: canvasHeight - 300, width: 130, height: 20, color: "#4ade80" },
    { id: 11, x: 1750, y: canvasHeight - 60,  width: 400, height: 60 },
    { id: 12, x: 1800, y: canvasHeight - 190, width: 120, height: 20, color: "#4ade80" },
    { id: 13, x: 2000, y: canvasHeight - 60,  width: 300, height: 60 },
    { id: 14, x: 2100, y: canvasHeight - 210, width: 140, height: 20, color: "#4ade80" },
    { id: 15, x: 2400, y: canvasHeight - 60,  width: 600, height: 60 },
    { id: 16, x: 2450, y: canvasHeight - 170, width: 120, height: 20, color: "#4ade80" },
    { id: 17, x: 2650, y: canvasHeight - 280, width: 130, height: 20, color: "#4ade80" },
    { id: 18, x: 2850, y: canvasHeight - 190, width: 150, height: 20, color: "#4ade80" },
    { id: 19, x: 3100, y: canvasHeight - 60,  width: 900, height: 60 },
    { id: 20, x: 3200, y: canvasHeight - 210, width: 140, height: 20, color: "#4ade80" },
    { id: 21, x: 3400, y: canvasHeight - 340, width: 130, height: 20, color: "#4ade80" },
    { id: 22, x: 3600, y: canvasHeight - 190, width: 160, height: 20, color: "#4ade80" },
    { id: 23, x: 3800, y: canvasHeight - 320, width: 140, height: 20, color: "#4ade80" },
  ];

  const coins: Coin[] = [
    makeCoin(0,  100,  canvasHeight - 100),
    makeCoin(1,  160,  canvasHeight - 100),
    makeCoin(2,  220,  canvasHeight - 100),
    makeCoin(3,  310,  canvasHeight - 230),
    makeCoin(4,  350,  canvasHeight - 230),
    makeCoin(5,  555,  canvasHeight - 320),
    makeCoin(6,  595,  canvasHeight - 320),
    makeCoin(7,  750,  canvasHeight - 250),
    makeCoin(8,  790,  canvasHeight - 250),
    makeCoin(9,  960,  canvasHeight - 360),
    makeCoin(10, 1000, canvasHeight - 360),
    makeCoin(11, 1140, canvasHeight - 270),
    makeCoin(12, 1400, canvasHeight - 100),
    makeCoin(13, 1440, canvasHeight - 100),
    makeCoin(14, 1380, canvasHeight - 220),
    makeCoin(15, 1420, canvasHeight - 220),
    makeCoin(16, 1600, canvasHeight - 340),
    makeCoin(17, 1640, canvasHeight - 340),
    makeCoin(18, 1820, canvasHeight - 100),
    makeCoin(19, 1840, canvasHeight - 230),
    makeCoin(20, 2060, canvasHeight - 100),
    makeCoin(21, 2120, canvasHeight - 250),
    makeCoin(22, 2160, canvasHeight - 250),
    makeCoin(23, 2500, canvasHeight - 100),
    makeCoin(24, 2540, canvasHeight - 100),
    makeCoin(25, 2470, canvasHeight - 210),
    makeCoin(26, 2680, canvasHeight - 320),
    makeCoin(27, 2720, canvasHeight - 320),
    makeCoin(28, 2880, canvasHeight - 230),
    makeCoin(29, 2920, canvasHeight - 230),
    makeCoin(30, 3180, canvasHeight - 100),
    makeCoin(31, 3220, canvasHeight - 100),
    makeCoin(32, 3230, canvasHeight - 250),
    makeCoin(33, 3430, canvasHeight - 380),
    makeCoin(34, 3470, canvasHeight - 380),
    makeCoin(35, 3630, canvasHeight - 230),
    makeCoin(36, 3820, canvasHeight - 360),
    makeCoin(37, 3860, canvasHeight - 360),
    makeCoin(38, 3900, canvasHeight - 100),
    makeCoin(39, 3940, canvasHeight - 100),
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
    coins,
    collectedCoins: 0,
    totalCoins: coins.length,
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
  const platforms = state.platforms;

  const left = keys.has("ArrowLeft") || keys.has("a") || keys.has("A");
  const right = keys.has("ArrowRight") || keys.has("d") || keys.has("D");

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

    const overlapLeft   = p.x + p.width - plat.x;
    const overlapRight  = plat.x + plat.width - p.x;
    const overlapTop    = p.y + p.height - plat.y;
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

  const playerCx = p.x + p.width / 2;
  const playerCy = p.y + p.height / 2;

  let collectedCoins = state.collectedCoins;
  const coins = state.coins.map((coin) => {
    if (coin.collected) return coin;
    const dx = playerCx - coin.x;
    const dy = playerCy - coin.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < COIN_COLLECT_DIST + coin.radius) {
      collectedCoins += 1;
      return { ...coin, collected: true };
    }
    return coin;
  });

  const targetCamX = p.x - state.canvasWidth / 2 + p.width / 2;
  const newCameraX = Math.max(0, Math.min(targetCamX, state.worldWidth - state.canvasWidth));

  return {
    ...state,
    player: p,
    coins,
    collectedCoins,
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
