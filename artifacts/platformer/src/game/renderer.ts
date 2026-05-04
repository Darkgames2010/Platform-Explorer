import type { GameState, Enemy } from "./types";
import { PLAYER_WIDTH, PLAYER_HEIGHT, goalX, COMPLETION_DURATION } from "./engine";
import { THEMES, LevelTheme } from "./levels";

const PLAYER_BODY_COLOR = "#f97316";
const PLAYER_EYE_COLOR = "#fff";
const PLAYER_PUPIL_COLOR = "#1e293b";

let stars: Array<{ x: number; y: number; r: number; twinkle: number }> = [];

type Particle = { x: number; y: number; vx: number; vy: number; r: number; color: string; life: number };
let particles: Particle[] = [];

export function initStars(canvasWidth: number, canvasHeight: number, count = 120) {
  stars = Array.from({ length: count }, () => ({
    x: Math.random() * 5000,
    y: Math.random() * canvasHeight * 0.7,
    r: Math.random() * 1.5 + 0.3,
    twinkle: Math.random() * Math.PI * 2,
  }));
  particles = [];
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
  dt: number
) {
  const { canvasWidth, canvasHeight, cameraX, player, platforms, coins, enemies,
          collectedCoins, totalCoins, levelId, completed, completionTimer, hitFlash } = state;
  const theme: LevelTheme = THEMES[levelId] ?? THEMES[1];
  const gx = goalX(state.worldWidth);
  const gy = canvasHeight - 60;

  // sky
  const grad = ctx.createLinearGradient(0, 0, 0, canvasHeight);
  grad.addColorStop(0, theme.skyTop);
  grad.addColorStop(1, theme.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // stars
  for (const star of stars) {
    const screenX = star.x - cameraX * 0.3;
    if (screenX < -10 || screenX > canvasWidth + 10) continue;
    const alpha = 0.4 + 0.3 * Math.sin(star.twinkle + time * 1.5);
    ctx.beginPath();
    ctx.arc(screenX, star.y, star.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.fill();
  }

  ctx.save();
  ctx.translate(-cameraX, 0);

  // platforms
  for (const plat of platforms) {
    const isGround = plat.height === 60;
    ctx.fillStyle = isGround ? theme.groundColor : (plat.color ?? theme.platColor);
    if (isGround) {
      ctx.fillRect(plat.x, plat.y, plat.width, plat.height);
      ctx.fillStyle = theme.groundAccent;
      ctx.fillRect(plat.x, plat.y, plat.width, 6);
    } else {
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
      ctx.fillStyle = "rgba(255,255,255,0.25)";
      ctx.fillRect(plat.x + rx, plat.y + 2, plat.width - rx * 2, 4);
    }
  }

  // goal portal
  drawGoalPortal(ctx, gx, gy, time, theme, completed, completionTimer);

  // coins
  for (const coin of coins) {
    if (coin.collected) continue;
    const sy = coin.y + Math.sin(time * 2.5 + coin.id * 0.7) * 4;
    const r = coin.radius;
    const cg = ctx.createRadialGradient(coin.x - r * 0.3, sy - r * 0.3, r * 0.1, coin.x, sy, r);
    cg.addColorStop(0, "#ffe066"); cg.addColorStop(0.6, "#f59e0b"); cg.addColorStop(1, "#b45309");
    ctx.beginPath(); ctx.arc(coin.x, sy, r, 0, Math.PI * 2);
    ctx.fillStyle = cg; ctx.fill();
    ctx.beginPath(); ctx.arc(coin.x, sy, r, 0, Math.PI * 2);
    ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.font = `bold ${Math.round(r * 1.3)}px sans-serif`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = "#92400e"; ctx.fillText("$", coin.x, sy + 0.5);
    ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
  }

  // enemies
  for (const e of enemies) {
    drawEnemy(ctx, e, time, theme);
  }

  // player
  if (!completed) {
    drawPlayer(ctx, player, time, 1, 1);
  } else {
    const t = Math.min(completionTimer / 0.9, 1);
    const scale = 1 - t * 0.95;
    const alpha = 1 - t;
    if (alpha > 0.01) drawPlayer(ctx, player, time, scale, alpha);

    if (completionTimer < 0.1 && particles.length === 0) {
      spawnParticles(gx + 20, gy - 50, theme);
    }
  }

  // particles
  for (const p of particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 300 * dt;
    p.life -= dt * 0.7;
    if (p.life <= 0) continue;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.globalAlpha = p.life;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  particles = particles.filter((p) => p.life > 0);

  ctx.restore();

  // HUD
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fillRect(0, 0, canvasWidth, 48);
  ctx.font = "bold 14px monospace";
  ctx.fillStyle = theme.groundAccent;
  ctx.fillText("← → / A D  Move", 16, 28);
  ctx.fillText("↑ / W / Space  Jump", 185, 28);
  const coinText = `🪙 ${collectedCoins} / ${totalCoins}`;
  ctx.font = "bold 16px monospace";
  ctx.fillStyle = "#fbbf24";
  ctx.fillText(coinText, canvasWidth - ctx.measureText(coinText).width - 16, 29);

  // hit flash
  if (hitFlash > 0) {
    ctx.fillStyle = `rgba(220,38,38,${Math.min(hitFlash, 0.4)})`;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  }

  // completion overlay
  if (completed) {
    const overlayT = Math.max(0, Math.min((completionTimer - 0.7) / 0.5, 1));
    if (overlayT > 0) {
      ctx.fillStyle = `rgba(0,0,0,${0.6 * overlayT})`;
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);

      ctx.save();
      ctx.textAlign = "center";
      const scale2 = 0.6 + overlayT * 0.4;
      ctx.translate(canvasWidth / 2, canvasHeight / 2 - 30);
      ctx.scale(scale2, scale2);
      ctx.translate(-canvasWidth / 2, -(canvasHeight / 2 - 30));

      ctx.font = "bold 52px sans-serif";
      ctx.fillStyle = "#fbbf24";
      ctx.shadowColor = "#f59e0b";
      ctx.shadowBlur = 24;
      ctx.fillText("⭐ Level Complete! ⭐", canvasWidth / 2, canvasHeight / 2 - 30);
      ctx.shadowBlur = 0;

      ctx.font = "bold 22px sans-serif";
      ctx.fillStyle = "#fff";
      ctx.fillText(`Coins collected: ${collectedCoins} / ${totalCoins}`, canvasWidth / 2, canvasHeight / 2 + 26);

      ctx.font = "14px sans-serif";
      ctx.fillStyle = "#94a3b8";
      const flashT = Math.max(0, (completionTimer - 2.0) / 0.4);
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

function drawEnemy(ctx: CanvasRenderingContext2D, e: Enemy, time: number, theme: LevelTheme) {
  const { x, y, width, height, facingRight } = e;
  const cx = x + width / 2;
  const cy = y + height / 2;

  // wobble
  const wobble = Math.sin(time * 6 + e.id * 1.3) * 1.5;

  // shadow
  ctx.beginPath();
  ctx.ellipse(cx, y + height + 3, width * 0.4, 4, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.fill();

  // body — dark red blob
  const bodyColor = "#be123c";
  const bodyGrad = ctx.createRadialGradient(cx - 4, cy - 4 + wobble, 2, cx, cy + wobble, width * 0.62);
  bodyGrad.addColorStop(0, "#fb7185");
  bodyGrad.addColorStop(0.5, bodyColor);
  bodyGrad.addColorStop(1, "#7f1d1d");

  ctx.beginPath();
  ctx.ellipse(cx, cy + wobble, width * 0.5, height * 0.48, 0, 0, Math.PI * 2);
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // spikes on top
  const spikeCount = 3;
  const spikeBaseY = cy + wobble - height * 0.3;
  for (let i = 0; i < spikeCount; i++) {
    const sx = cx + (i - 1) * (width * 0.28);
    ctx.beginPath();
    ctx.moveTo(sx - 5, spikeBaseY);
    ctx.lineTo(sx, spikeBaseY - 10);
    ctx.lineTo(sx + 5, spikeBaseY);
    ctx.closePath();
    ctx.fillStyle = "#be123c";
    ctx.fill();
  }

  // eyes
  const eyeOffX = width * 0.18;
  const eyeY = cy + wobble - height * 0.08;
  const eyeR = 5;
  const dirMult = facingRight ? 1 : -1;

  for (const side of [-1, 1]) {
    const ex = cx + side * eyeOffX;
    ctx.beginPath();
    ctx.arc(ex, eyeY, eyeR, 0, Math.PI * 2);
    ctx.fillStyle = "#fff";
    ctx.fill();

    // angry eyebrow
    ctx.beginPath();
    ctx.moveTo(ex - eyeR, eyeY - eyeR - 1);
    ctx.lineTo(ex + eyeR * side * dirMult * 0.5, eyeY - eyeR - 4);
    ctx.strokeStyle = "#be123c";
    ctx.lineWidth = 2;
    ctx.stroke();

    // pupil — looking in direction of travel
    const pupilX = ex + dirMult * 2;
    ctx.beginPath();
    ctx.arc(pupilX, eyeY + 1, eyeR * 0.5, 0, Math.PI * 2);
    ctx.fillStyle = "#1e293b";
    ctx.fill();
  }

  // outline
  ctx.beginPath();
  ctx.ellipse(cx, cy + wobble, width * 0.5, height * 0.48, 0, 0, Math.PI * 2);
  ctx.strokeStyle = "#7f1d1d";
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function drawGoalPortal(
  ctx: CanvasRenderingContext2D,
  x: number, y: number,
  time: number,
  theme: LevelTheme,
  completed: boolean,
  completionTimer: number
) {
  const portalH = 70;
  const portalW = 44;
  const py = y - portalH;
  const cx = x + portalW / 2;
  const cy = py + portalH / 2;

  const pulse = completed
    ? Math.max(0, 1 - completionTimer / 0.5)
    : 0.5 + 0.5 * Math.sin(time * 3);

  const outerR = 26 + pulse * 10;
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, outerR * 2);
  glow.addColorStop(0, `${theme.platColor}aa`);
  glow.addColorStop(0.5, `${theme.platColor}44`);
  glow.addColorStop(1, `${theme.platColor}00`);
  ctx.beginPath();
  ctx.ellipse(cx, cy, outerR * 2, outerR * 2.4, 0, 0, Math.PI * 2);
  ctx.fillStyle = glow;
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(cx, cy, outerR * 0.55, outerR * 0.7, 0, 0, Math.PI * 2);
  ctx.fillStyle = completed
    ? `rgba(255,255,255,${Math.max(0, 1 - completionTimer * 2)})`
    : `${theme.platColor}cc`;
  ctx.fill();

  for (let i = 0; i < 3; i++) {
    const a = time * 2 + (i * Math.PI * 2) / 3;
    const orbitR = outerR * 0.9;
    const ox = cx + Math.cos(a) * orbitR;
    const oy = cy + Math.sin(a) * (orbitR * 0.4);
    ctx.beginPath();
    ctx.arc(ox, oy, 4 + pulse * 2, 0, Math.PI * 2);
    ctx.fillStyle = theme.groundAccent;
    ctx.fill();
  }

  ctx.beginPath();
  ctx.ellipse(cx, cy, outerR * 0.55, outerR * 0.7, 0, 0, Math.PI * 2);
  ctx.strokeStyle = theme.platColor;
  ctx.lineWidth = 3 + pulse * 2;
  ctx.stroke();

  ctx.font = "bold 11px sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = theme.groundAccent;
  ctx.fillText("GOAL", cx, y + 16);
  ctx.textAlign = "left";
}

function drawPlayer(
  ctx: CanvasRenderingContext2D,
  player: typeof DUMMY_PLAYER,
  time: number,
  scale: number,
  alpha: number
) {
  const { x, y, width, height, facingRight, velY } = player;
  ctx.save();
  ctx.globalAlpha = alpha;

  const squishY = velY < -80 ? 0.85 : 1.0;
  const squishX = velY < -80 ? 1.15 : 1.0;
  const cx2 = x + width / 2, cy2 = y + height / 2;
  ctx.translate(cx2, cy2);
  ctx.scale(squishX * scale, squishY * scale);
  ctx.translate(-cx2, -cy2);

  const bx = x, by = y, bw = width, bh = height;
  ctx.fillStyle = PLAYER_BODY_COLOR;
  ctx.beginPath();
  ctx.moveTo(bx + 8, by);
  ctx.lineTo(bx + bw - 8, by);
  ctx.quadraticCurveTo(bx + bw, by, bx + bw, by + 8);
  ctx.lineTo(bx + bw, by + bh - 8);
  ctx.quadraticCurveTo(bx + bw, by + bh, bx + bw - 8, by + bh);
  ctx.lineTo(bx + 8, by + bh);
  ctx.quadraticCurveTo(bx, by + bh, bx, by + bh - 8);
  ctx.lineTo(bx, by + 8);
  ctx.quadraticCurveTo(bx, by, bx + 8, by);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "rgba(0,0,0,0.15)";
  ctx.fillRect(bx + 4, by + bh / 2, bw - 8, bh / 2 - 4);

  const eyeOffsetX = facingRight ? bw * 0.62 : bw * 0.38 - 8;
  const eyeX = bx + eyeOffsetX, eyeY = by + bh * 0.28, eyeR = 6;
  ctx.beginPath(); ctx.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2);
  ctx.fillStyle = PLAYER_EYE_COLOR; ctx.fill();
  ctx.beginPath(); ctx.arc(eyeX + (facingRight ? 2 : -2), eyeY + 1, eyeR * 0.5, 0, Math.PI * 2);
  ctx.fillStyle = PLAYER_PUPIL_COLOR; ctx.fill();
  if (Math.sin(time * 0.7) > 0.97) {
    ctx.fillStyle = PLAYER_BODY_COLOR;
    ctx.fillRect(eyeX - eyeR, eyeY - 2, eyeR * 2, 4);
  }
  ctx.restore();
}

const DUMMY_PLAYER = {
  x: 0, y: 0, width: PLAYER_WIDTH, height: PLAYER_HEIGHT,
  velX: 0, velY: 0, onGround: false, facingRight: true, jumpCount: 0
};
