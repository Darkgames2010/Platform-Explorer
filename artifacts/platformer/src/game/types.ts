export interface Vec2 { x: number; y: number; }
export interface Rect { x: number; y: number; width: number; height: number; }

export interface Platform extends Rect {
  id: number;
  color?: string;
  moveVelX?: number;
  moveVelY?: number;
  moveMinX?: number;
  moveMaxX?: number;
  moveMinY?: number;
  moveMaxY?: number;
  spikes?: boolean; // hazard — kills on contact
  isIcy?: boolean;  // slippery ground — reduced friction
}

export interface Coin {
  id: number;
  x: number;
  y: number;
  radius: number;
  collected: boolean;
}

export interface Checkpoint {
  id: number;
  x: number;
  y: number;
  activated: boolean;
}

export interface Enemy {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  velX: number;
  speed: number;
  minX: number;
  maxX: number;
  facingRight: boolean;
  /** Aerial enemy that shoots at the player */
  flying?: boolean;
  shootTimer?: number;    // counts down; fires when ≤ 0
  shootInterval?: number; // seconds between shots
  /** True while the enemy is dead — invisible and non-colliding */
  dead?: boolean;
  /** Counts down from ENEMY_RESPAWN_TIME; clears dead when it reaches 0 */
  respawnTimer?: number;
  /** If true the enemy never respawns (white-hole vanish) */
  permanent?: boolean;
  /** Actively tracks the player's X position instead of bouncing between minX/maxX */
  chasing?: boolean;
  /** Drops projectiles straight down instead of aiming at the player */
  bombing?: boolean;
}

export interface Projectile {
  id: number;
  x: number;
  y: number;
  velX: number;
  velY: number;
  radius: number;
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
  // Wall jump state
  wallSliding: boolean;
  wallDir: number;       // -1 = left wall, 1 = right wall, 0 = none
  // Dash state
  dashCooldown: number;  // time until dash is available again
  dashTimer: number;     // time remaining in active dash
  isDashing: boolean;
  // Smooth gameplay state
  coyoteTimer: number;   // counts down from COYOTE_TIME after leaving ground
  jumpBuffer: number;    // counts down after jump pressed; auto-fires on next landing
  // Ability state
  shieldActive: boolean;   // shield ability: is shield currently up?
  shieldCooldown: number;  // shield ability: seconds until shield recharges
  slamming: boolean;       // slam ability: actively ground-pounding
  slamCooldown: number;    // slam ability: seconds until slam is available again
  vanishCooldown: number;  // white-hole skin: seconds until Z-vanish is available again
  blinkCooldown: number;   // void skin: seconds until blink teleport is available again
  godModeDuration: number; // crown skin: seconds of invincibility remaining
  godModeCooldown: number; // crown skin: seconds until god mode can be activated again
  /** Counts down while the player is stunned (e.g. Reaper body-checked them).
   *  While > 0, all input and ability activation is ignored; physics still ticks
   *  so knockback velocity carries them away. */
  stunTimer: number;
  /** Must land on a platform before using the world-boundary wall slide again (no infinite edge climbing) */
  needsGroundAfterWallJump: boolean;
}

export interface LavaVent {
  id: number;
  x: number;        // world x position
  timer: number;    // countdown to next fireball (starts at offset)
  interval: number; // seconds between fireballs
}

export interface IceVent {
  id: number;
  x: number;        // world x spawn position
  y: number;        // world y spawn position
  velX: number;     // horizontal velocity (px/s, sign = direction)
  timer: number;
  interval: number;
}

export interface Fireball {
  id: number;
  x: number;
  y: number;
  radius: number;
  velX?: number;   // if set: horizontal ice ball (px/s)
  isIce?: boolean; // true → draw as ice ball
}

export interface GameState {
  levelId: number;
  player: Player;
  platforms: Platform[];
  coins: Coin[];
  enemies: Enemy[];
  checkpoints: Checkpoint[];
  collectedCoins: number;
  totalCoins: number;
  checkpointCoins: Coin[];
  checkpointCollectedCoins: number;
  cameraX: number;
  cameraY: number;
  worldWidth: number;
  worldHeight: number;
  goalY: number;
  canvasWidth: number;
  canvasHeight: number;
  completed: boolean;
  completionTimer: number;
  hitFlash: number;
  glitchTimer: number;
  glitchPhase: number;
  crackProgress: number;
  respawnX: number;
  respawnY: number;
  checkpointFlash: number;
  lavaVents: LavaVent[];
  fireballs: Fireball[];
  nextFireballId: number;
  iceVents: IceVent[];
  iceBalls: Fireball[];
  nextIceBallId: number;
  projectiles: Projectile[];
  nextProjectileId: number;
  /** Set to true for exactly one frame when the slam ability lands */
  slamLanded: boolean;
  /** World-space impact centre used for the shockwave effect */
  slamImpactX: number;
  slamImpactY: number;
  /** Counts down while the white-hole voice line is displayed (starts at 3.0 s) */
  voiceLineTimer: number;
  /** World-space rects of enemies vanished this frame — cleared next frame */
  vanishedEnemies: { x: number; y: number; width: number; height: number }[];
  /** Counts down while the void-blink voice line is displayed */
  voidVoiceTimer: number;
  /** Counts down while the champion god-mode voice line is displayed */
  godVoiceTimer: number;
  /** World-space centre of blink origin for this frame — null when not blinking */
  blinkOrigin: { x: number; y: number } | null;
  /** Void Reaper encounter state machine (level -2 only) */
  bossPhase: "idle" | "dialogue" | "intro" | "fight" | "voidChase" | "defeated";
  /** Which dialogue line is currently being shown (0-indexed) */
  bossDialogueIndex: number;
  /** ── Void Chase sequence (phase "voidChase") ────────────────────────────
   *  Active once the Reaper vanishes. The arena expands, the floor is gone,
   *  and a giant black mist sweeps right-to-left chasing the player. */
  /** Current world-X of the right edge of the advancing mist wall. Anything
   *  with x less than this gets swallowed (instant death for the player). */
  voidMistX: number;
  /** True once the player reaches the throne room platform — freezes player
   *  and mist, awaiting the next cutscene. */
  voidChaseReachedThrone: boolean;
  /** Counts down (seconds) while a Void deny-taunt is shown. Triggered when
   *  the player presses Z during the chase with a denied ability skin (crown
   *  → champion / void → blink). The Void cancels the activation and taunts. */
  voidDenyTauntTimer: number;
  /** Which deny-taunt is currently showing — drives the text in the overlay. */
  voidDenyTauntKind: "champion" | "blink" | null;
  /** Void Reaper combatant state (level -2 only — placeholder values on other levels) */
  boss: BossState;
  /** Homing void orbs spawned by the Reaper. Can damage player or be led back into the boss. */
  voidOrbs: VoidOrb[];
  nextVoidOrbId: number;
}

export interface VoidOrb {
  id: number;
  x: number;
  y: number;
  velX: number;
  velY: number;
  radius: number;
  /** Seconds remaining before the orb fizzles out */
  life: number;
}

export interface BossState {
  /** 0..1 — fraction of max HP remaining */
  hp: number;
  /** Current world X of the Reaper. Moves during the fight. */
  x: number;
  /** World X the Reaper is drifting toward */
  targetX: number;
  /** Counts down until a new targetX is picked */
  retargetTimer: number;
  /** Counts down until the next attack triggers */
  attackTimer: number;
  /** Increments after each attack — used to cycle pattern (3 orbs → 1 beam) */
  attackIndex: number;
  /** Energy beam state machine */
  beamState: "off" | "charging" | "firing";
  /** Counts down within the current beam state */
  beamTimer: number;
  /** World Y of the beam centerline (locked when charge begins) */
  beamY: number;
  /** World X where the beam originates (locked at the boss's X when charge begins) */
  beamOriginX: number;
  /** Direction the beam fires: -1 = left, +1 = right (locked when charge begins) */
  beamDir: -1 | 1;
  /** Brief white flash when the boss takes self-damage */
  hitFlash: number;
  /** Set true once HP hits 0 — halts all attack spawning */
  defeated: boolean;
  /** Which combat phase the Reaper is in: 1 = base, 2 = post-50% (mid-fight
   *  cutscene → vanished, awaiting next behavior). */
  phase: 1 | 2;
  /** Mid-fight dialogue cursor. -1 = not in mid-fight dialogue. 0..n = which
   *  MID_FIGHT_DIALOGUE_LINES line is currently displayed. While >= 0 the
   *  boss is frozen, invulnerable, and attacks/orbs are paused. */
  midDialogueIndex: number;
  /** Counts down during the post-dialogue brighten→vanish animation. While
   *  > 0 the boss is glowing/fading and remains invulnerable. */
  vanishTimer: number;
  /** Once true the boss is no longer present — not drawn, not targetable. */
  vanished: boolean;
}
