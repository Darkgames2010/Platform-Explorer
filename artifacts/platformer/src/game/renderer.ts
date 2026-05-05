import type { GameState, Enemy, Platform, Checkpoint, Player, Fireball, Projectile } from "./types";
import type { Skin } from "./skins";
import { PLAYER_WIDTH, PLAYER_HEIGHT, goalX, COMPLETION_DURATION, DASH_COOLDOWN, DASH_DURATION } from "./engine";
import { THEMES, LevelTheme } from "./levels";
import { drawPlayerSkin } from "./costumes";

let stars: Array<{ x: number; y: number; r: number; twinkle: number }> = [];
type Particle = { x: number; y: number; vx: number; vy: number; r: number; color: string; life: number };
let particles: Particle[] = [];
type TrailPoint = { x: number; y: number; facing: boolean; alpha: number };
let dashTrail: TrailPoint[] = [];
type Shockwave = { cx: number; cy: number; r: number; maxR: number; life: number };
let shockwaves: Shockwave[] = [];

export function initStars(canvasWidth: number, canvasHeight: number, count = 120) {
  stars = Array.from({ length: count }, () => ({
    x: Math.random() * 5000,
    y: Math.random() * canvasHeight * 0.7,
    r: Math.random() * 1.5 + 0.3,
    twinkle: Math.random() * Math.PI * 2,
  }));
  particles = [];
  dashTrail = [];
  shockwaves = [];
}

function spawnSlamEffects(cx: number, cy: number, theme: LevelTheme) {
  // Expanding shockwave ring
  shockwaves.push({ cx, cy, r: 0, maxR: 140, life: 1 });
  // Debris burst — wide horizontal spray + some upward
  const debrisColors = [theme.groundAccent, "#f97316", "#fbbf24", "#fff", theme.platColor];
  for (let i = 0; i < 55; i++) {
    const angle = Math.PI + (Math.random() - 0.5) * Math.PI * 1.4; // mostly downward/sideways
    const speed = 120 + Math.random() * 280;
    particles.push({
      x: cx, y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 60,
      r: 2.5 + Math.random() * 4.5,
      color: debrisColors[Math.floor(Math.random() * debrisColors.length)],
      life: 0.8 + Math.random() * 0.5,
    });
  }
}

function spawnParticles(x: number, y: number, theme: LevelTheme) {
  const colors = [theme.platColor, theme.groundAccent, "#fff", "#fbbf24", "#f97316"];
  for (let i = 0; i < 40; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 80 + Math.random() * 200;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 120,
      r: 3 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 1,
    });
  }
}

export function renderGame(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  time: number,
  dt: number,
  skin: Skin,
  ability: import("./abilities").AbilityId = "dash"
) {
  const { canvasWidth, canvasHeight, cameraX, player, platforms, coins, enemies,
          checkpoints, collectedCoins, totalCoins, levelId, completed, completionTimer,
          hitFlash, checkpointFlash, lavaVents, fireballs, iceBalls, projectiles, glitchTimer } = state;
  const glitchPhase = state.glitchPhase ?? 0;
  const crackProgress = state.crackProgress ?? 0;
  const theme: LevelTheme = THEMES[levelId] ?? THEMES[1];
  const gx = goalX(state.worldWidth);
  const gy = canvasHeight - 60;

  // Phase 3+: dimension void background replaces normal sky
  if (glitchPhase >= 3) {
    const voidGrad = ctx.createLinearGradient(0, 0, 0, canvasHeight);
    voidGrad.addColorStop(0, "#05000f");
    voidGrad.addColorStop(1, "#1a003a");
    ctx.fillStyle = voidGrad;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    // Dimension grid
    ctx.strokeStyle = "rgba(130,0,220,0.12)";
    ctx.lineWidth = 1;
    for (let x = (-cameraX * 0.4) % 90; x < canvasWidth; x += 90) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvasHeight); ctx.stroke();
    }
    for (let y = 0; y < canvasHeight; y += 90) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvasWidth, y); ctx.stroke();
    }
    // Floating dimension particles
    for (let i = 0; i < 55; i++) {
      const px = ((i * 137 + time * 18 * (i % 2 === 0 ? 1 : -0.7)) % (canvasWidth + 40) + canvasWidth + 40) % (canvasWidth + 40);
      const py = ((i * 83 + time * 12) % canvasHeight + canvasHeight) % canvasHeight;
      const ps = (i % 4 + 1) * 1.3;
      ctx.globalAlpha = 0.25 + 0.35 * Math.sin(time * 2.5 + i);
      ctx.fillStyle = i % 3 === 0 ? "#cc44ff" : i % 3 === 1 ? "#6622cc" : "#ff44aa";
      ctx.fillRect(px, py, ps, ps);
    }
    ctx.globalAlpha = 1;
    // "HIDDEN DIMENSION" watermark
    ctx.save();
    ctx.globalAlpha = 0.07 + 0.04 * Math.sin(time * 1.2);
    ctx.font = "bold 38px monospace";
    ctx.fillStyle = "#cc44ff";
    ctx.textAlign = "center";
    ctx.fillText("HIDDEN DIMENSION", canvasWidth / 2, canvasHeight / 2 - 20);
    ctx.globalAlpha = 1;
    ctx.restore();
  } else {
    // Normal sky
    const grad = ctx.createLinearGradient(0, 0, 0, canvasHeight);
    grad.addColorStop(0, theme.skyTop);
    grad.addColorStop(1, theme.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    // Stars
    for (const star of stars) {
      const screenX = star.x - cameraX * 0.3;
      if (screenX < -10 || screenX > canvasWidth + 10) continue;
      const alpha = 0.4 + 0.3 * Math.sin(star.twinkle + time * 1.5);
      ctx.beginPath();
      ctx.arc(screenX, star.y, star.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${alpha})`;
      ctx.fill();
    }
  }

  ctx.save();
  ctx.translate(-cameraX, 0);

  // Lava floor (Level 4 only — drawn behind everything so platforms overlay it)
  if (lavaVents.length > 0) {
    const lavaY = canvasHeight - 22;
    const lavaH = 22;
    const worldW = state.worldWidth;

    // Animated lava glow
    const lavaGlow = ctx.createLinearGradient(0, lavaY, 0, canvasHeight);
    lavaGlow.addColorStop(0, `rgba(255,120,0,${0.85 + 0.12 * Math.sin(time * 3)})`);
    lavaGlow.addColorStop(0.5, "rgba(200,30,0,0.9)");
    lavaGlow.addColorStop(1, "rgba(100,0,0,1)");
    ctx.fillStyle = lavaGlow;
    ctx.fillRect(0, lavaY, worldW, lavaH);

    // Wavy surface line
    ctx.beginPath();
    const waveStep = 18;
    ctx.moveTo(0, lavaY);
    for (let wx = 0; wx <= worldW; wx += waveStep) {
      const waveOff = Math.sin(wx * 0.025 + time * 2.8) * 4;
      ctx.lineTo(wx, lavaY + waveOff);
    }
    ctx.lineTo(worldW, canvasHeight);
    ctx.lineTo(0, canvasHeight);
    ctx.closePath();
    ctx.fillStyle = `rgba(255,160,20,${0.55 + 0.15 * Math.sin(time * 2.1)})`;
    ctx.fill();

    // Bright shimmer dots on the lava surface
    const shimmerCount = Math.floor(worldW / 90);
    for (let i = 0; i < shimmerCount; i++) {
      const sx = (i * 90 + ((time * 30) % 90)) % worldW;
      const sy = lavaY + 3 + Math.sin(sx * 0.04 + time * 2) * 3;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,230,100,${0.5 + 0.4 * Math.sin(time * 5 + i)})`;
      ctx.fill();
    }

    // Vent glow rings on the lava surface
    for (const v of lavaVents) {
      const pulse = 0.5 + 0.5 * Math.sin(-v.timer * Math.PI * 2 / v.interval);
      ctx.save();
      ctx.shadowColor = "#ff6000";
      ctx.shadowBlur = 14 + pulse * 12;
      ctx.beginPath();
      ctx.ellipse(v.x, lavaY + 4, 12 + pulse * 6, 5 + pulse * 3, 0, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,200,50,${0.6 + pulse * 0.35})`;
      ctx.fill();
      ctx.restore();
    }
  }

  // Platforms
  for (const plat of platforms) {
    // Spike strips — draw as triangular teeth, skip normal platform rendering
    if (plat.spikes) {
      const toothCount = Math.max(2, Math.floor(plat.width / 13));
      const toothW = plat.width / toothCount;
      const baseY = plat.y + plat.height;
      const tipY  = plat.y;
      const col = plat.color ?? theme.groundAccent;
      ctx.save();
      ctx.shadowColor = col;
      ctx.shadowBlur = 12;
      ctx.fillStyle = col;
      ctx.beginPath();
      for (let i = 0; i < toothCount; i++) {
        const bx = plat.x + i * toothW;
        ctx.moveTo(bx, baseY);
        ctx.lineTo(bx + toothW / 2, tipY);
        ctx.lineTo(bx + toothW, baseY);
      }
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      // tiny white glint at each tip
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      for (let i = 0; i < toothCount; i++) {
        const tipX = plat.x + (i + 0.5) * toothW;
        ctx.beginPath();
        ctx.arc(tipX, tipY + 2, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      continue;
    }

    const isGround = plat.height === 60;
    const isMoving = plat.moveVelX !== undefined || plat.moveVelY !== undefined;

    if (isGround) {
      ctx.fillStyle = theme.groundColor;
      ctx.fillRect(plat.x, plat.y, plat.width, plat.height);
      ctx.fillStyle = theme.groundAccent;
      ctx.fillRect(plat.x, plat.y, plat.width, 6);
      // Icy ground: blue-white frost overlay + crystal tips
      if (plat.isIcy) {
        ctx.save();
        // Translucent blue-white tint over the body
        ctx.globalAlpha = 0.22;
        ctx.fillStyle = "#bfdbfe";
        ctx.fillRect(plat.x, plat.y, plat.width, plat.height);
        // Brighter frost stripe along the top edge
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = "#e0f2fe";
        ctx.fillRect(plat.x, plat.y, plat.width, 5);
        // Ice-crystal spikes along the top every 28px
        ctx.globalAlpha = 0.7;
        ctx.fillStyle = "#7dd3fc";
        for (let ix = plat.x + 14; ix < plat.x + plat.width - 6; ix += 28) {
          ctx.beginPath();
          ctx.moveTo(ix - 5, plat.y + 1);
          ctx.lineTo(ix, plat.y - 8);
          ctx.lineTo(ix + 5, plat.y + 1);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
    } else {
      if (isMoving) {
        const pulse = 0.5 + 0.5 * Math.sin(time * 4 + plat.id * 0.8);
        ctx.shadowColor = plat.color ?? theme.platColor;
        ctx.shadowBlur = 8 + pulse * 10;
      }
      ctx.fillStyle = plat.color ?? theme.platColor;
      const rx = 6;
      ctx.beginPath();
      ctx.moveTo(plat.x + rx, plat.y);
      ctx.lineTo(plat.x + plat.width - rx, plat.y);
      ctx.quadraticCurveTo(plat.x + plat.width, plat.y, plat.x + plat.width, plat.y + rx);
      ctx.lineTo(plat.x + plat.width, plat.y + plat.height - rx);
      ctx.quadraticCurveTo(plat.x + plat.width, plat.y + plat.height, plat.x + plat.width - rx, plat.y + plat.height);
      ctx.lineTo(plat.x + rx, plat.y + plat.height);
      ctx.quadraticCurveTo(plat.x, plat.y + plat.height, plat.x, plat.y + plat.height - rx);
      ctx.lineTo(plat.x, plat.y + rx);
      ctx.quadraticCurveTo(plat.x, plat.y, plat.x + rx, plat.y);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;

      if (isMoving) {
        drawMovingPlatformArrows(ctx, plat, time);
      } else {
        ctx.fillStyle = "rgba(255,255,255,0.25)";
        ctx.fillRect(plat.x + rx, plat.y + 2, plat.width - rx * 2, 4);
      }
    }
  }

  // Wall-slide glow strip on wall
  if (player.wallSliding && player.wallDir !== 0) {
    const wallX = player.wallDir === 1 ? player.x + player.width : player.x;
    const stripW = 4;
    const sx = player.wallDir === 1 ? wallX : wallX - stripW;
    const pulse = 0.5 + 0.5 * Math.sin(time * 12);
    ctx.save();
    ctx.shadowColor = theme.platColor;
    ctx.shadowBlur = 10 + pulse * 8;
    ctx.fillStyle = `${theme.platColor}cc`;
    ctx.fillRect(sx, player.y + 4, stripW, player.height - 8);
    ctx.restore();

    // Spawn wall-slide dust particles
    if (Math.random() < 0.45) {
      particles.push({
        x: wallX + (player.wallDir === 1 ? 3 : -3),
        y: player.y + player.height * 0.65 + Math.random() * player.height * 0.3,
        vx: player.wallDir === -1 ? (15 + Math.random() * 25) : -(15 + Math.random() * 25),
        vy: -(10 + Math.random() * 30),
        r: 2 + Math.random() * 3,
        color: theme.platColor,
        life: 0.4 + Math.random() * 0.25,
      });
    }
  }

  // Checkpoints
  drawCheckpoints(ctx, checkpoints, theme, time);

  // Goal portal
  drawGoalPortal(ctx, gx, gy, time, theme, completed, completionTimer, levelId === 6 && glitchPhase < 4, glitchTimer ?? 0);

  // Ground crack (phases 2+3) — drawn in world space
  if (levelId === 6 && (glitchPhase === 2 || glitchPhase === 3) && crackProgress > 0) {
    drawGroundCrack(ctx, crackProgress, state.worldWidth, canvasHeight, cameraX, canvasWidth, time);
  }

  // Coins
  for (const coin of coins) {
    if (coin.collected) continue;
    const sy = coin.y + Math.sin(time * 2.5 + coin.id * 0.7) * 4;
    const r = coin.radius;
    const cg = ctx.createRadialGradient(coin.x - r * 0.3, sy - r * 0.3, r * 0.1, coin.x, sy, r);
    cg.addColorStop(0, "#ffe066"); cg.addColorStop(0.6, "#f59e0b"); cg.addColorStop(1, "#b45309");
    ctx.beginPath(); ctx.arc(coin.x, sy, r, 0, Math.PI * 2);
    ctx.fillStyle = cg; ctx.fill();
    ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(coin.x, sy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.font = `bold ${Math.round(r * 1.3)}px sans-serif`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = "#92400e"; ctx.fillText("$", coin.x, sy + 0.5);
    ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
  }

  // Enemies (ground) + flying enemies + projectiles
  for (const e of enemies) {
    if (e.flying) drawFlyingEnemy(ctx, e, time, theme);
    else drawEnemy(ctx, e, time, theme);
  }
  for (const proj of projectiles) drawProjectile(ctx, proj, time);

  // Dash trail (before player so player renders on top)
  // Update trail: push current pos when dashing, decay all
  if (player.isDashing) {
    dashTrail.push({ x: player.x, y: player.y, facing: player.facingRight, alpha: 0.55 });
  }
  dashTrail = dashTrail
    .map((t) => ({ ...t, alpha: t.alpha - dt * 4.5 }))
    .filter((t) => t.alpha > 0);

  for (const t of dashTrail) {
    drawPlayer(ctx, { ...player, x: t.x, y: t.y, facingRight: t.facing }, time, 1, t.alpha, skin);
  }

  // Player
  if (!completed) {
    drawPlayer(ctx, player, time, 1, 1, skin);
  } else {
    const t = Math.min(completionTimer / 0.9, 1);
    const scale = 1 - t * 0.95;
    const alpha = 1 - t;
    if (alpha > 0.01) drawPlayer(ctx, player, time, scale, alpha, skin);
    if (completionTimer < 0.1 && particles.length === 0) {
      spawnParticles(gx + 20, gy - 50, theme);
    }
  }

  // Slam shockwave spawn
  if (state.slamLanded) {
    spawnSlamEffects(state.slamImpactX, state.slamImpactY, theme);
  }

  // Shockwaves — expanding rings
  for (const sw of shockwaves) {
    sw.r += (sw.maxR / 0.38) * dt; // full expansion in ~0.38s
    sw.life -= dt * 2.6;
    if (sw.life <= 0) continue;
    const alpha = sw.life * 0.85;
    const lineW = 6 * sw.life + 2;
    // Outer fiery ring
    ctx.beginPath();
    ctx.arc(sw.cx, sw.cy, sw.r, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,160,20,${alpha})`;
    ctx.lineWidth = lineW;
    ctx.globalAlpha = 1;
    ctx.stroke();
    // Inner bright core
    ctx.beginPath();
    ctx.arc(sw.cx, sw.cy, sw.r * 0.55, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,240,120,${alpha * 0.5})`;
    ctx.lineWidth = lineW * 0.5;
    ctx.stroke();
  }
  shockwaves = shockwaves.filter((sw) => sw.life > 0);
  ctx.lineWidth = 1;

  // Particles
  for (const p of particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; p.life -= dt * 0.7;
    if (p.life <= 0) continue;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.globalAlpha = p.life; ctx.fill(); ctx.globalAlpha = 1;
  }
  particles = particles.filter((p) => p.life > 0);

  // Fireballs (drawn last so they're always visible)
  for (const fb of fireballs) {
    drawFireball(ctx, fb, time);
  }
  // Ice balls (Level 2 horizontal hazards)
  for (const fb of iceBalls) {
    drawFireball(ctx, fb, time);
  }

  ctx.restore();

  // ── HUD bar ───────────────────────────────────────────────────────────────
  ctx.fillStyle = "rgba(0,0,0,0.58)";
  ctx.fillRect(0, 0, canvasWidth, 48);

  ctx.font = "bold 12px monospace";
  ctx.fillStyle = theme.groundAccent;
  ctx.fillText("Move: ←→/AD", 12, 20);
  ctx.fillText("Jump: ↑/W/Space", 12, 38);
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.fillText("Dash: Shift/E", 162, 20);
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.fillText("Wall: hold ← or → vs wall + jump", 162, 38);

  // Dash cooldown ring (right side of HUD, left of coin counter)
  const dashReady = player.dashCooldown <= 0;
  const dashProgress = dashReady ? 1 : 1 - (player.dashCooldown / DASH_COOLDOWN);
  const ringCx = canvasWidth - 140;
  const ringCy = 24;
  const ringR = 14;

  // Background ring
  ctx.beginPath();
  ctx.arc(ringCx, ringCy, ringR, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Progress arc
  if (dashProgress > 0) {
    ctx.beginPath();
    ctx.arc(ringCx, ringCy, ringR, -Math.PI / 2, -Math.PI / 2 + dashProgress * Math.PI * 2);
    ctx.strokeStyle = dashReady ? theme.groundAccent : "rgba(255,255,255,0.5)";
    ctx.lineWidth = 3;
    if (dashReady) {
      ctx.shadowColor = theme.groundAccent;
      ctx.shadowBlur = 8;
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  // Dash icon inside ring
  ctx.font = "bold 11px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = dashReady ? theme.groundAccent : "rgba(255,255,255,0.35)";
  ctx.fillText("⚡", ringCx, ringCy + 1);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  // Coin counter
  const coinText = `🪙 ${collectedCoins} / ${totalCoins}`;
  ctx.font = "bold 16px monospace";
  ctx.fillStyle = "#fbbf24";
  ctx.fillText(coinText, canvasWidth - ctx.measureText(coinText).width - 14, 29);

  // Checkpoint toast
  if (checkpointFlash > 0) {
    const fadeIn  = checkpointFlash > 1.5 ? (1.8 - checkpointFlash) / 0.3 : 1;
    const fadeOut = checkpointFlash < 0.5 ? checkpointFlash / 0.5 : 1;
    const alpha   = Math.min(fadeIn, fadeOut);
    const slideY  = 72 - (1 - fadeIn) * 16;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = "center";
    const bw = 200, bh = 32;
    const bx = canvasWidth / 2 - bw / 2;
    ctx.fillStyle = "rgba(0,0,0,0.65)";
    ctx.beginPath();
    ctx.roundRect(bx, slideY - 22, bw, bh, 8);
    ctx.fill();
    ctx.strokeStyle = `${theme.groundAccent}88`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.font = "bold 15px sans-serif";
    ctx.fillStyle = theme.groundAccent;
    ctx.shadowColor = theme.groundAccent;
    ctx.shadowBlur = 8;
    ctx.fillText("✓ Checkpoint saved!", canvasWidth / 2, slideY);
    ctx.shadowBlur = 0;
    ctx.restore();
  }

  // Shield aura around player
  if (ability === "shield" && player.shieldActive) {
    ctx.save();
    ctx.translate(-cameraX, 0);
    const pcx = player.x + player.width / 2;
    const pcy = player.y + player.height / 2;
    const pulse = 0.65 + 0.35 * Math.sin(time * 5);
    ctx.globalAlpha = pulse * 0.55;
    ctx.strokeStyle = "#818cf8";
    ctx.shadowColor = "#818cf8";
    ctx.shadowBlur = 18;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(pcx, pcy, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Slam trail — orange streaks while ground pounding
  if (ability === "slam" && player.slamming) {
    ctx.save();
    ctx.translate(-cameraX, 0);
    const pcx = player.x + player.width / 2;
    for (let i = 0; i < 5; i++) {
      const trailY = player.y - i * 14;
      ctx.globalAlpha = (0.6 - i * 0.11) * 0.85;
      ctx.fillStyle = i % 2 === 0 ? "#f97316" : "#fbbf24";
      ctx.shadowColor = "#f97316";
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.ellipse(pcx, trailY + player.height / 2, (player.width / 2 - i * 2) * 0.8, 6 - i, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Hit flash
  if (hitFlash > 0) {
    ctx.fillStyle = `rgba(220,38,38,${Math.min(hitFlash, 0.4)})`;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  }

  // Screen glitch (phase 1 build-up)
  if (levelId === 6 && glitchPhase === 1 && glitchTimer > 0) {
    const intensity = Math.pow(1 - glitchTimer / 1.4, 0.6);
    drawScreenGlitch(ctx, intensity, canvasWidth, canvasHeight);
  }
  // Phase 2+: persistent glitch flicker on crack appearance
  if (levelId === 6 && glitchPhase === 2 && crackProgress < 0.3) {
    drawScreenGlitch(ctx, 0.4, canvasWidth, canvasHeight);
  }

  // Error message overlay — phases 1, 2, 3
  if (levelId === 6 && glitchPhase >= 1 && glitchPhase <= 3) {
    drawErrorOverlay(ctx, glitchPhase, glitchTimer ?? 0, crackProgress, canvasWidth, canvasHeight, time);
  }

  // Dash flash — brief white streak on activation
  if (player.isDashing && player.dashTimer > DASH_DURATION * 0.75) {
    const flashAlpha = (player.dashTimer / DASH_DURATION - 0.75) / 0.25;
    ctx.save();
    ctx.globalAlpha = flashAlpha * 0.18;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    ctx.restore();
  }

  // Completion overlay
  if (completed) {
    const overlayT = Math.max(0, Math.min((completionTimer - 0.7) / 0.5, 1));
    if (overlayT > 0) {
      ctx.fillStyle = `rgba(0,0,0,${0.6 * overlayT})`;
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);
      ctx.save();
      ctx.textAlign = "center";
      const s2 = 0.6 + overlayT * 0.4;
      ctx.translate(canvasWidth / 2, canvasHeight / 2 - 30);
      ctx.scale(s2, s2);
      ctx.translate(-canvasWidth / 2, -(canvasHeight / 2 - 30));
      ctx.font = "bold 52px sans-serif";
      ctx.fillStyle = "#fbbf24";
      ctx.shadowColor = "#f59e0b"; ctx.shadowBlur = 24;
      ctx.fillText("⭐ Level Complete! ⭐", canvasWidth / 2, canvasHeight / 2 - 30);
      ctx.shadowBlur = 0;
      ctx.font = "bold 22px sans-serif"; ctx.fillStyle = "#fff";
      ctx.fillText(`Coins collected: ${collectedCoins} / ${totalCoins}`, canvasWidth / 2, canvasHeight / 2 + 26);
      const flashT = Math.max(0, (completionTimer - 2.0) / 0.4);
      ctx.font = "14px sans-serif"; ctx.fillStyle = "#94a3b8";
      ctx.globalAlpha = flashT;
      ctx.fillText("Returning to menu…", canvasWidth / 2, canvasHeight / 2 + 62);
      ctx.globalAlpha = 1;
      ctx.restore();
    }
    const flashAlpha = Math.max(0, 1 - Math.abs(completionTimer - 0.55) / 0.3);
    if (flashAlpha > 0) {
      ctx.fillStyle = `rgba(255,255,255,${flashAlpha * 0.85})`;
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    }
  }
}

function drawCheckpoints(
  ctx: CanvasRenderingContext2D,
  checkpoints: Checkpoint[],
  theme: LevelTheme,
  time: number
) {
  for (const cp of checkpoints) {
    const poleH = 54;
    const cx = cp.x;
    const baseY = cp.y;
    const topY = baseY - poleH;

    if (cp.activated) {
      ctx.shadowColor = theme.groundAccent;
      ctx.shadowBlur = 14;
    }

    ctx.fillStyle = cp.activated ? theme.groundAccent : "#374151";
    ctx.fillRect(cx - 2, topY, 4, poleH);
    ctx.shadowBlur = 0;

    const wave = cp.activated ? Math.sin(time * 5) * 3 : 0;
    ctx.beginPath();
    ctx.moveTo(cx + 2, topY);
    ctx.lineTo(cx + 24, topY + 8 + wave);
    ctx.lineTo(cx + 2,  topY + 16 + wave * 0.5);
    ctx.closePath();
    ctx.fillStyle = cp.activated ? theme.cardAccent : "#4b5563";
    ctx.fill();

    if (cp.activated) {
      ctx.font = "bold 7px sans-serif";
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.textAlign = "center";
      ctx.fillText("CP", cx + 13, topY + 10 + wave);
      ctx.textAlign = "left";
    }

    const pulse = cp.activated ? 0.5 + 0.5 * Math.sin(time * 4) : 0;
    if (cp.activated) {
      ctx.shadowColor = theme.groundAccent;
      ctx.shadowBlur = 6 + pulse * 8;
    }
    ctx.beginPath();
    ctx.arc(cx, baseY, 6, 0, Math.PI * 2);
    ctx.fillStyle = cp.activated ? theme.groundAccent : "#6b7280";
    ctx.fill();
    ctx.shadowBlur = 0;
  }
}

function drawMovingPlatformArrows(ctx: CanvasRenderingContext2D, plat: Platform, time: number) {
  const cx = plat.x + plat.width / 2;
  const cy = plat.y + plat.height / 2;
  const blink = 0.5 + 0.5 * Math.sin(time * 5 + plat.id);
  ctx.globalAlpha = 0.5 + blink * 0.4;
  ctx.fillStyle = "#fff";
  ctx.font = `bold ${Math.min(10, plat.width * 0.2)}px sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (plat.moveVelX !== undefined && plat.moveVelX !== 0) {
    ctx.fillText("◄ ►", cx, cy + 1);
  } else if (plat.moveVelY !== undefined && plat.moveVelY !== 0) {
    ctx.fillText("▲▼", cx, cy + 1);
  }
  ctx.globalAlpha = 1;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
}

function drawProjectile(ctx: CanvasRenderingContext2D, proj: Projectile, time: number) {
  const { x, y, radius: r, velX, velY } = proj;
  const angle = Math.atan2(velY, velX);
  const speed = Math.sqrt(velX * velX + velY * velY);
  const stretch = Math.min(2.5, speed / 140);
  const flicker = 0.9 + 0.1 * Math.sin(time * 22 + proj.id * 3.1);

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Outer glow
  ctx.shadowColor = "#c4b5fd";
  ctx.shadowBlur = 18 * flicker;

  // Elongated bolt in direction of travel
  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.6);
  grad.addColorStop(0, "#ffffff");
  grad.addColorStop(0.25, "#e879f9");
  grad.addColorStop(0.6, "#7c3aed");
  grad.addColorStop(1, "rgba(60,0,120,0)");

  ctx.save();
  ctx.scale(1 + stretch, 1);
  ctx.beginPath();
  ctx.arc(0, 0, r * flicker, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();

  // Bright core
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.28 * flicker, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.95)";
  ctx.fill();

  ctx.restore();
}

function drawFlyingEnemy(ctx: CanvasRenderingContext2D, e: Enemy, time: number, theme: LevelTheme) {
  const { x, y, width: w, height: h, facingRight, id, shootTimer, shootInterval } = e;
  const cx = x + w / 2, cy = y + h / 2;

  // Hover bob
  const bob = Math.sin(time * 2.8 + id * 1.7) * 4;
  const actualCy = cy + bob;

  // Shadow on ground
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, y + h + 6 + bob * 0.5, w * 0.38, 4, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.fill();
  ctx.restore();

  // Charging glow ring (pulses bigger as shoot timer approaches 0)
  if (shootInterval != null && shootTimer != null) {
    const charge = 1 - Math.max(0, Math.min(1, shootTimer / shootInterval));
    const ringR = w * 0.55 + charge * w * 0.4;
    ctx.save();
    ctx.globalAlpha = 0.18 + charge * 0.45;
    ctx.shadowColor = "#e879f9";
    ctx.shadowBlur = 20 + charge * 24;
    ctx.beginPath();
    ctx.arc(cx, actualCy, ringR, 0, Math.PI * 2);
    ctx.strokeStyle = "#e879f9";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  }

  // Body — glowing dark orb
  ctx.save();
  ctx.shadowColor = "#7c3aed";
  ctx.shadowBlur = 14 + Math.sin(time * 3 + id) * 6;
  const bodyGrad = ctx.createRadialGradient(cx - w * 0.18, actualCy - h * 0.18, w * 0.05, cx, actualCy, w * 0.52);
  bodyGrad.addColorStop(0, "#c4b5fd");
  bodyGrad.addColorStop(0.35, "#7c3aed");
  bodyGrad.addColorStop(0.75, "#3b0764");
  bodyGrad.addColorStop(1, "#1a0030");
  ctx.beginPath();
  ctx.arc(cx, actualCy, w * 0.48, 0, Math.PI * 2);
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.restore();

  // Wing slashes (left + right)
  const wingSwing = Math.sin(time * 5 + id * 1.2) * 0.3;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(cx + side * w * 0.46, actualCy);
    ctx.rotate(side * (0.5 + wingSwing));
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(side * w * 0.7, -h * 0.45);
    ctx.lineTo(side * w * 0.55, h * 0.2);
    ctx.closePath();
    ctx.fillStyle = `rgba(167,139,250,${0.55 + Math.abs(wingSwing) * 0.4})`;
    ctx.shadowColor = "#a78bfa";
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.restore();
  }

  // Eye — tracks player direction
  const eyeOffX = facingRight ? w * 0.1 : -w * 0.1;
  ctx.beginPath();
  ctx.arc(cx + eyeOffX, actualCy - h * 0.05, w * 0.16, 0, Math.PI * 2);
  ctx.fillStyle = "#fff";
  ctx.fill();
  // Pupil
  ctx.beginPath();
  ctx.arc(cx + eyeOffX + (facingRight ? 2 : -2), actualCy - h * 0.05 + 1, w * 0.09, 0, Math.PI * 2);
  ctx.fillStyle = "#e879f9";
  ctx.shadowColor = "#e879f9";
  ctx.shadowBlur = 6;
  ctx.fill();
  ctx.shadowBlur = 0;

  // Spike crown
  const spikes = 5;
  for (let i = 0; i < spikes; i++) {
    const ang = -Math.PI * 0.8 + (i / (spikes - 1)) * Math.PI * 0.6;
    const sx = cx + Math.cos(ang) * w * 0.5;
    const sy = actualCy + Math.sin(ang) * w * 0.5;
    const tipX = cx + Math.cos(ang) * (w * 0.5 + 8 + Math.sin(time * 4 + i) * 2);
    const tipY = actualCy + Math.sin(ang) * (w * 0.5 + 8 + Math.sin(time * 4 + i) * 2);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(tipX, tipY);
    ctx.strokeStyle = `rgba(196,165,250,${0.7 + 0.3 * Math.sin(time * 3 + i)})`;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  void theme;
}

function drawFireball(ctx: CanvasRenderingContext2D, fb: Fireball, time: number) {
  const { x, y, radius: r } = fb;
  const flicker = 0.88 + 0.12 * Math.sin(time * 18 + fb.id * 2.3);

  if (fb.isIce) {
    // ── Ice ball: cyan/white crystalline sphere ───────────────────────────────
    ctx.save();
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 20 * flicker;

    // Elongated body stretched horizontally (motion direction)
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1.4, 1);
    const igrad = ctx.createRadialGradient(-r * 0.2, -r * 0.2, r * 0.05, 0, 0, r);
    igrad.addColorStop(0, "#ffffff");
    igrad.addColorStop(0.25, "#bae6fd");
    igrad.addColorStop(0.55, "#0ea5e9");
    igrad.addColorStop(1, "rgba(14,165,233,0)");
    ctx.beginPath();
    ctx.arc(0, 0, r * flicker, 0, Math.PI * 2);
    ctx.fillStyle = igrad;
    ctx.fill();
    ctx.restore();

    // Frost core
    ctx.beginPath();
    ctx.arc(x, y, r * 0.28 * flicker, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(224,242,254,0.95)";
    ctx.fill();

    // Small crystal cross glints
    ctx.save();
    ctx.globalAlpha = 0.65 * flicker;
    ctx.strokeStyle = "#e0f2fe";
    ctx.lineWidth = 1.5;
    ctx.translate(x - r * 0.15, y - r * 0.15);
    for (let a = 0; a < Math.PI; a += Math.PI / 3) {
      const cx2 = Math.cos(a) * r * 0.45, cy2 = Math.sin(a) * r * 0.45;
      ctx.beginPath(); ctx.moveTo(-cx2, -cy2); ctx.lineTo(cx2, cy2); ctx.stroke();
    }
    ctx.restore();

    ctx.restore();
    return;
  }

  // ── Normal fireball: orange/red ───────────────────────────────────────────
  // Outer glow
  ctx.save();
  ctx.shadowColor = "#ff6000";
  ctx.shadowBlur = 22 * flicker;

  // Elongated teardrop body (stretched upward to suggest motion)
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 1.55);
  const grad = ctx.createRadialGradient(0, -r * 0.2, r * 0.1, 0, 0, r);
  grad.addColorStop(0, "#fff7a0");
  grad.addColorStop(0.25, "#ffcc00");
  grad.addColorStop(0.55, "#ff6600");
  grad.addColorStop(1, "rgba(180,0,0,0)");
  ctx.beginPath();
  ctx.arc(0, 0, r * flicker, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();

  // White-hot core
  ctx.beginPath();
  ctx.arc(x, y, r * 0.32 * flicker, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,220,0.9)";
  ctx.fill();

  ctx.restore();
}

function drawEnemy(ctx: CanvasRenderingContext2D, e: Enemy, time: number, _theme: LevelTheme) {
  const { x, y, width, height, facingRight, id } = e;
  const cx = x + width / 2, cy = y + height / 2;
  const wobble = Math.sin(time * 6 + id * 1.3) * 1.5;

  ctx.beginPath();
  ctx.ellipse(cx, y + height + 3, width * 0.4, 4, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.fill();

  const bodyGrad = ctx.createRadialGradient(cx - 4, cy - 4 + wobble, 2, cx, cy + wobble, width * 0.62);
  bodyGrad.addColorStop(0, "#fb7185");
  bodyGrad.addColorStop(0.5, "#be123c");
  bodyGrad.addColorStop(1, "#7f1d1d");
  ctx.beginPath();
  ctx.ellipse(cx, cy + wobble, width * 0.5, height * 0.48, 0, 0, Math.PI * 2);
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  for (let i = 0; i < 3; i++) {
    const sx = cx + (i - 1) * (width * 0.28);
    const baseY = cy + wobble - height * 0.3;
    ctx.beginPath();
    ctx.moveTo(sx - 5, baseY);
    ctx.lineTo(sx, baseY - 10);
    ctx.lineTo(sx + 5, baseY);
    ctx.closePath();
    ctx.fillStyle = "#be123c";
    ctx.fill();
  }

  const eyeOffX = width * 0.18;
  const eyeY = cy + wobble - height * 0.08;
  const eyeR = 5;
  const dirMult = facingRight ? 1 : -1;
  for (const side of [-1, 1]) {
    const ex = cx + side * eyeOffX;
    ctx.beginPath(); ctx.arc(ex, eyeY, eyeR, 0, Math.PI * 2);
    ctx.fillStyle = "#fff"; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(ex - eyeR, eyeY - eyeR - 1);
    ctx.lineTo(ex + eyeR * side * dirMult * 0.5, eyeY - eyeR - 4);
    ctx.strokeStyle = "#be123c"; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath();
    ctx.arc(ex + dirMult * 2, eyeY + 1, eyeR * 0.5, 0, Math.PI * 2);
    ctx.fillStyle = "#1e293b"; ctx.fill();
  }

  ctx.beginPath();
  ctx.ellipse(cx, cy + wobble, width * 0.5, height * 0.48, 0, 0, Math.PI * 2);
  ctx.strokeStyle = "#7f1d1d"; ctx.lineWidth = 1.5; ctx.stroke();
}

function drawErrorOverlay(
  ctx: CanvasRenderingContext2D,
  glitchPhase: number,
  glitchTimer: number,
  crackProgress: number,
  w: number,
  h: number,
  time: number
) {
  // Phase 1: flicker in as glitch timer runs down
  // Phase 2+: fully visible, flickers with crack
  let alpha = 0;
  if (glitchPhase === 1) {
    alpha = Math.pow(1 - glitchTimer / 1.4, 1.2) * 0.92;
  } else if (glitchPhase === 2 || glitchPhase === 3) {
    alpha = 0.88 + 0.07 * Math.sin(time * 18);
  }
  if (alpha <= 0.02) return;

  const bw = Math.min(500, w * 0.85);
  const bh = 210;
  const bx = (w - bw) / 2;
  const by = (h - bh) / 2 - 20;

  ctx.save();
  ctx.globalAlpha = alpha;

  // Terminal background
  ctx.fillStyle = "#000000";
  ctx.fillRect(bx, by, bw, bh);
  ctx.strokeStyle = "#ff0033";
  ctx.lineWidth = 2;
  ctx.strokeRect(bx, by, bw, bh);

  // Scanline overlay
  ctx.globalAlpha = alpha * 0.06;
  for (let y = by; y < by + bh; y += 3) {
    ctx.fillStyle = "#ff0033";
    ctx.fillRect(bx, y, bw, 1);
  }
  ctx.globalAlpha = alpha;

  // Title bar
  ctx.fillStyle = "#ff0033";
  ctx.fillRect(bx, by, bw, 28);
  ctx.fillStyle = "#000000";
  ctx.font = "bold 13px monospace";
  ctx.textAlign = "left";
  ctx.fillText("  SYSTEM ERROR  —  PORTAL_DAEMON", bx + 6, by + 18);

  // Blinking cursor-style block at top-right
  if (Math.sin(time * 8) > 0) {
    ctx.fillStyle = "#ff0033";
    ctx.fillRect(bx + bw - 22, by + 7, 12, 14);
  }

  // Error body
  const lines = [
    { text: "FATAL: DIMENSION_BREACH_DETECTED", color: "#ff3333" },
    { text: "", color: "" },
    { text: "  PORTAL_STABILITY ........  0%", color: "#ff6666" },
    { text: "  REALITY_INTEGRITY ..  COMPROMISED", color: "#ff6666" },
    { text: "  SPACETIME_LOCK .....  FAILED", color: "#ff6666" },
    { text: "", color: "" },
    { text: "  WARNING: GROUND INTEGRITY LOST", color: "#ffaa00" },
    { text: "  INITIATING EMERGENCY COLLAPSE...", color: "#ff3333" },
  ];
  ctx.textAlign = "left";
  lines.forEach((l, i) => {
    if (!l.text) return;
    ctx.font = i === 0 ? "bold 13px monospace" : "12px monospace";
    ctx.fillStyle = l.color;
    ctx.fillText(l.text, bx + 14, by + 46 + i * 18);
  });

  // Glitchy horizontal tear across box
  if (Math.sin(time * 22) > 0.5) {
    ctx.globalAlpha = alpha * 0.35;
    ctx.fillStyle = "#ff0033";
    const tearY = by + 28 + Math.floor(Math.random() * bh);
    ctx.fillRect(bx, tearY, bw, 2);
  }

  ctx.globalAlpha = 1;
  ctx.restore();
}

function drawScreenGlitch(
  ctx: CanvasRenderingContext2D,
  intensity: number,
  w: number,
  h: number
) {
  if (intensity <= 0) return;
  ctx.save();
  // Horizontal scan bands with x-offset
  const numBands = Math.floor(intensity * 10);
  for (let i = 0; i < numBands; i++) {
    const by = Math.floor(Math.random() * h);
    const bh = Math.floor(Math.random() * 14 + 4);
    const bx = (Math.random() - 0.5) * 36 * intensity;
    ctx.globalAlpha = intensity * 0.65;
    try { ctx.drawImage(ctx.canvas, 0, by, w, bh, bx, by, w, bh); } catch {}
  }
  // Color noise lines
  ctx.globalAlpha = intensity * 0.12;
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 === 0 ? "#ff0088" : "#00ffcc";
    ctx.fillRect(0, Math.random() * h, w, Math.random() * 6 + 2);
  }
  // Static pixels
  ctx.globalAlpha = intensity * 0.4;
  const px = Math.floor(80 * intensity);
  for (let i = 0; i < px; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? "#ffffff" : "#cc00ff";
    ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

function drawGroundCrack(
  ctx: CanvasRenderingContext2D,
  progress: number,
  _worldWidth: number,
  canvasHeight: number,
  _cameraX: number,
  canvasWidth: number,
  time: number
) {
  const groundY = canvasHeight - 60;
  const voidDepth = progress * 90;
  if (progress <= 0) return;

  ctx.save();

  // Full-width purple void rising from the bottom
  const voidGrad = ctx.createLinearGradient(0, groundY, 0, groundY + voidDepth + 30);
  voidGrad.addColorStop(0,   "rgba(160,0,255,1)");
  voidGrad.addColorStop(0.5, "rgba(70,0,140,0.95)");
  voidGrad.addColorStop(1,   "rgba(0,0,0,0)");
  ctx.fillStyle = voidGrad;
  ctx.fillRect(0, groundY, canvasWidth, voidDepth + 30);

  // Particles scattered across the full crack
  ctx.globalAlpha = progress * 0.8;
  for (let i = 0; i < 18; i++) {
    const px = ((i * 173 + time * 22) % (canvasWidth + 40) + canvasWidth + 40) % (canvasWidth + 40);
    const py = groundY + 6 + Math.sin(time * 2.5 + i) * voidDepth * 0.5;
    ctx.fillStyle = i % 2 === 0 ? "#dd55ff" : "#ff44cc";
    ctx.beginPath();
    ctx.arc(px, py, 2 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Full-width jagged crack line across the screen
  const JAGS = [0, -6, 4, -10, 7, -3, 8, -12, 5, -7, 9, -4, 6, -8, 3, -5, 0];
  const n = JAGS.length - 1;
  ctx.beginPath();
  ctx.moveTo(0, groundY + JAGS[0] * progress);
  for (let i = 1; i <= n; i++) {
    ctx.lineTo((i / n) * canvasWidth, groundY + JAGS[i] * progress);
  }
  // Outer glow
  ctx.shadowColor = "#aa00ff";
  ctx.shadowBlur = 24;
  ctx.strokeStyle = `rgba(190,80,255,${progress * 0.6})`;
  ctx.lineWidth = 12 + progress * 18;
  ctx.stroke();
  // Inner bright crack line
  ctx.shadowColor = "#ffffff";
  ctx.shadowBlur = 8;
  ctx.strokeStyle = "#ee88ff";
  ctx.lineWidth = 2 + progress * 4;
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Crumbling chunks along the full crack edge
  ctx.fillStyle = "#8800cc";
  ctx.shadowColor = "#cc00ff";
  ctx.shadowBlur = 14;
  const chunkCount = Math.floor(12 * progress) + 4;
  for (let i = 0; i < chunkCount; i++) {
    const ex = (i / (chunkCount - 1)) * canvasWidth;
    const ey = groundY - 2 + Math.sin(time * 3.5 + i * 0.9) * 4 * progress;
    ctx.fillRect(ex - 4, ey, 8, 5 + progress * 8);
  }
  ctx.shadowBlur = 0;
  ctx.restore();
}

function drawGoalPortal(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, time: number,
  theme: LevelTheme, completed: boolean, completionTimer: number,
  broken = false, glitchTimer = 0
) {
  const portalW = 44;
  const cy2 = y - 35;
  // Shake portal horizontally when glitching
  const shakeX = glitchTimer > 0 ? (Math.random() - 0.5) * 10 * (glitchTimer / 1.4) : 0;
  const cx2 = x + portalW / 2 + shakeX;
  const pulse = completed ? Math.max(0, 1 - completionTimer / 0.5) : 0.5 + 0.5 * Math.sin(time * 3);
  const outerR = 26 + pulse * 10;

  // Broken portal: red/glitchy colours instead of theme colour
  const portalColor = broken ? "#ff2244" : theme.platColor;
  const accentColor = broken ? "#ff6688" : theme.groundAccent;

  const glow = ctx.createRadialGradient(cx2, cy2, 0, cx2, cy2, outerR * 2);
  glow.addColorStop(0, `${portalColor}aa`);
  glow.addColorStop(0.5, `${portalColor}44`);
  glow.addColorStop(1, `${portalColor}00`);
  ctx.beginPath(); ctx.ellipse(cx2, cy2, outerR * 2, outerR * 2.4, 0, 0, Math.PI * 2);
  ctx.fillStyle = glow; ctx.fill();

  ctx.beginPath(); ctx.ellipse(cx2, cy2, outerR * 0.55, outerR * 0.7, 0, 0, Math.PI * 2);
  ctx.fillStyle = completed
    ? `rgba(255,255,255,${Math.max(0, 1 - completionTimer * 2)})`
    : `${portalColor}cc`;
  ctx.fill();

  // Glitch horizontal scan-slices on the portal face
  if (broken && glitchTimer > 0) {
    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    const slices = 6;
    for (let i = 0; i < slices; i++) {
      const sy = cy2 - outerR * 0.7 + (i / slices) * outerR * 1.4;
      const sh = outerR * 1.4 / slices;
      const offsetX = (Math.random() - 0.5) * 20 * (glitchTimer / 1.4);
      ctx.globalAlpha = 0.55 * (glitchTimer / 1.4);
      ctx.drawImage(ctx.canvas,
        cx2 - outerR * 0.55, sy, outerR * 1.1, sh,
        cx2 - outerR * 0.55 + offsetX, sy, outerR * 1.1, sh
      );
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  for (let i = 0; i < 3; i++) {
    const speed = broken ? 6 : 2;
    const a = time * speed + (i * Math.PI * 2) / 3;
    const ox = cx2 + Math.cos(a) * outerR * 0.9;
    const oy = cy2 + Math.sin(a) * outerR * 0.4;
    ctx.beginPath(); ctx.arc(ox, oy, 4 + pulse * 2, 0, Math.PI * 2);
    ctx.fillStyle = accentColor; ctx.fill();
  }

  ctx.beginPath(); ctx.ellipse(cx2, cy2, outerR * 0.55, outerR * 0.7, 0, 0, Math.PI * 2);
  ctx.strokeStyle = portalColor; ctx.lineWidth = 3 + pulse * 2; ctx.stroke();

  ctx.font = "bold 11px sans-serif"; ctx.textAlign = "center";
  ctx.fillStyle = accentColor;
  ctx.fillText(broken ? "ERROR" : "GOAL", cx2, y + 16);
  ctx.textAlign = "left";
}

function drawPlayer(
  ctx: CanvasRenderingContext2D,
  player: Pick<Player, "x" | "y" | "width" | "height" | "velX" | "velY" | "facingRight" | "wallSliding" | "isDashing" | "onGround">,
  time: number,
  scale: number,
  alpha: number,
  skin: Skin
) {
  const { x, y, width: bw, height: bh, facingRight, velX, velY, wallSliding, isDashing, onGround } = player;
  ctx.save();
  ctx.globalAlpha = alpha;

  let squishY = velY < -80 ? 0.85 : 1.0;
  let squishX = velY < -80 ? 1.15 : 1.0;
  if (wallSliding) { squishX = 0.88; squishY = 1.1; }
  if (isDashing) { squishX = 1.3; squishY = 0.82; }

  const cx2 = x + bw / 2, cy2 = y + bh / 2;
  ctx.translate(cx2, cy2);
  ctx.scale(squishX * scale, squishY * scale);
  ctx.translate(-cx2, -cy2);

  if (isDashing) {
    ctx.shadowColor = skin.bodyColor;
    ctx.shadowBlur = 14;
  }

  drawPlayerSkin(ctx, x, y, bw, bh, facingRight, isDashing, time, skin, velX, onGround);

  ctx.shadowBlur = 0;
  ctx.restore();
}
