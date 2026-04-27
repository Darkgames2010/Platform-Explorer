export interface Vec2 { x: number; y: number; }
export interface Rect { x: number; y: number; width: number; height: number; }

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
  levelId: number;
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
  completed: boolean;
  completionTimer: number;
}
