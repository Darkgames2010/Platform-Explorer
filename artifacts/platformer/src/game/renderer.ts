import type { GameState, Enemy, Platform, Checkpoint, Player, Fireball, Projectile } from "./types";
import type { Skin } from "./skins";
import { PLAYER_WIDTH, PLAYER_HEIGHT, goalX, COMPLETION_DURATION, DASH_COOLDOWN, DASH_DURATION, VOID_REAPER_VANISH_DURATION } from "./engine";
import { THEMES, LEVELS, LevelTheme } from "./levels";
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

function spawnBlinkParticles(cx: number, cy: number) {
  const voidColors = ["#cc00ff", "#9900cc", "#dd66ff", "#ffffff", "#aa00ee", "#6600aa"];
  for (let i = 0; i < 28; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 60 + Math.random() * 200;
    particles.push({
      x: cx + (Math.random() - 0.5) * 16,
      y: cy + (Math.random() - 0.5) * 16,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 30,
      r: 1.5 + Math.random() * 3,
      color: voidColors[Math.floor(Math.random() * voidColors.length)],
      life: 0.35 + Math.random() * 0.45,
    });
  }
}

function spawnVanishParticles(ex: number, ey: number, ew: number, eh: number) {
  const cx = ex + ew / 2;
  const cy = ey + eh / 2;
  const dustColors = ["#94a3b8", "#64748b", "#cbd5e1", "#e2e8f0", "#f1f5f9", "#ffffff"];
  for (let i = 0; i < 42; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 30 + Math.random() * 160;
    particles.push({
      x: ex + Math.random() * ew,
      y: ey + Math.random() * eh,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 40,
      r: 1.2 + Math.random() * 2.8,
      color: dustColors[Math.floor(Math.random() * dustColors.length)],
      life: 0.9 + Math.random() * 0.8,
    });
  }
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

// ─── Themed Backgrounds ───────────────────────────────────────────────────────

function drawLevelBackground(
  ctx: CanvasRenderingContext2D, levelId: number,
  cw: number, ch: number, cameraX: number, cameraY: number, time: number
) {
  // ── ABYSS (level -1) ──────────────────────────────────────────────────────────
  if (levelId === -1) {
    // progress: 0 = bottom of shaft, 1 = near goal at top
    const progress = Math.max(0, Math.min(1, 1 - cameraY / 4500));
    const wallW = 80;

    // Dark side-wall vignette — the shaft walls closing in
    const wallL = ctx.createLinearGradient(0, 0, wallW, 0);
    wallL.addColorStop(0, "rgba(0,0,10,0.80)");
    wallL.addColorStop(1, "rgba(0,0,10,0)");
    ctx.fillStyle = wallL;
    ctx.fillRect(0, 0, wallW, ch);

    const wallR = ctx.createLinearGradient(cw, 0, cw - wallW, 0);
    wallR.addColorStop(0, "rgba(0,0,10,0.80)");
    wallR.addColorStop(1, "rgba(0,0,10,0)");
    ctx.fillStyle = wallR;
    ctx.fillRect(cw - wallW, 0, wallW, ch);

    // Energy veins crawling up both walls
    const veinBase = 0.12 + progress * 0.40;
    for (let v = 0; v < 6; v++) {
      const onLeft  = v % 2 === 0;
      const veinX   = onLeft ? 14 + (v >> 1) * 22 : cw - 14 - (v >> 1) * 22;
      const alpha   = Math.min(1, veinBase + 0.12 * Math.sin(time * 1.4 + v * 1.1));
      ctx.save();
      ctx.strokeStyle = `rgba(124,58,237,${alpha})`;
      ctx.lineWidth = 1.4;
      ctx.shadowColor = "#7c3aed";
      ctx.shadowBlur = 7 + 5 * Math.sin(time * 2 + v);
      ctx.beginPath();
      const startY = ((v * 200 - time * 20) % ch + ch) % ch;
      ctx.moveTo(veinX + Math.sin(startY * 0.04 + v) * 10, startY);
      for (let seg = 1; seg <= 25; seg++) {
        const sy = (startY + seg * 8) % ch;
        ctx.lineTo(veinX + Math.sin((startY + seg * 8) * 0.04 + v) * 10, sy);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Floating void motes drifting upward
    const moteIntensity = 1 + progress * 1.2;
    for (let i = 0; i < 40; i++) {
      const mx  = ((i * 137 + 55) % (cw - 100)) + 50;
      const my  = ((i * 83 - time * (14 + i % 5 * 4)) % ch + ch) % ch;
      const ma  = Math.min(1, (0.06 + 0.14 * Math.abs(Math.sin(time * 1.3 + i))) * moteIntensity);
      const mr  = 1 + (i % 3) * 0.7;
      const col = i % 3 === 0 ? `rgba(124,58,237,${ma})`
                : i % 3 === 1 ? `rgba(91,33,182,${ma})`
                :               `rgba(196,165,250,${ma * 0.55})`;
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    }

    // Scan-line shimmer that intensifies near the top
    if (progress > 0.25) {
      const scanAlpha = (progress - 0.25) * 0.09;
      for (let y = 0; y < ch; y += 9) {
        const a = scanAlpha * Math.abs(Math.sin(y * 0.18 + time * 0.9));
        ctx.fillStyle = `rgba(88,28,135,${a})`;
        ctx.fillRect(0, y, cw, 1);
      }
    }
  }

  // ── VOID CASTLE (level -2) — long stone hallway lit by blue torches ───────
  if (levelId === -2) {
    // Stone wall back-plane: vertical gradient — darker top & bottom, lit middle
    const wallGrad = ctx.createLinearGradient(0, 0, 0, ch);
    wallGrad.addColorStop(0,    "#040108");
    wallGrad.addColorStop(0.40, "#0a0420");
    wallGrad.addColorStop(0.55, "#0e0628");
    wallGrad.addColorStop(0.85, "#04010c");
    wallGrad.addColorStop(1,    "#020006");
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, cw, ch);

    // Stone-block masonry: horizontal mortar lines + staggered vertical seams
    ctx.save();
    ctx.strokeStyle = "rgba(80,60,110,0.10)";
    ctx.lineWidth = 1;
    const rowH = 38;
    const colW = 120;
    const camOff = (cameraX * 0.35) % colW;
    for (let y = 14; y < ch - 60; y += rowH) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cw, y); ctx.stroke();
      const rowIdx = ((y - 14) / rowH) | 0;
      const stagger = rowIdx % 2 === 0 ? 0 : colW / 2;
      for (let x = -colW + stagger - camOff; x < cw + colW; x += colW) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + rowH); ctx.stroke();
      }
    }
    ctx.restore();

    // Receding arched pillars — parallax pillars line both sides of the hall
    for (let i = 0; i < 10; i++) {
      const worldX = i * 230 - 80;
      const sx = worldX - cameraX * 0.55;
      const pillarW = 48;
      if (sx + pillarW < -20 || sx > cw + 20) continue;
      ctx.save();
      const pg = ctx.createLinearGradient(sx, 0, sx + pillarW, 0);
      pg.addColorStop(0,   "rgba(4,2,12,0)");
      pg.addColorStop(0.4, "rgba(22,12,44,0.70)");
      pg.addColorStop(0.5, "rgba(30,18,58,0.80)");
      pg.addColorStop(0.6, "rgba(22,12,44,0.70)");
      pg.addColorStop(1,   "rgba(4,2,12,0)");
      ctx.fillStyle = pg;
      ctx.fillRect(sx, 70, pillarW, ch - 130);
      // Arched capital
      ctx.fillStyle = "rgba(24,14,48,0.75)";
      ctx.beginPath();
      ctx.moveTo(sx - 8, 92);
      ctx.quadraticCurveTo(sx + pillarW / 2, 38, sx + pillarW + 8, 92);
      ctx.lineTo(sx + pillarW + 8, 110);
      ctx.lineTo(sx - 8, 110);
      ctx.closePath();
      ctx.fill();
      // Base block
      ctx.fillStyle = "rgba(14,8,30,0.85)";
      ctx.fillRect(sx - 6, ch - 80, pillarW + 12, 18);
      ctx.restore();
    }

    // Blue wall torches — anchored to fixed WORLD positions along the hallway,
    // so they stay put on the walls as the player walks past them.
    const torchYWall = ch - 230;
    const torchSpacing = 320;
    const torchWorldStart = 120;
    const torchTotal = 20;
    for (let i = 0; i < torchTotal; i++) {
      const worldX = torchWorldStart + i * torchSpacing;
      const sx = worldX - cameraX;
      if (sx < -180 || sx > cw + 180) continue;

      // Wall-light halo (drawn first so flame & sconce overlay it)
      ctx.save();
      const halo = ctx.createRadialGradient(sx, torchYWall - 8, 4, sx, torchYWall - 8, 150);
      halo.addColorStop(0,   "rgba(56,189,248,0.32)");
      halo.addColorStop(0.45,"rgba(56,189,248,0.12)");
      halo.addColorStop(1,   "rgba(56,189,248,0)");
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(sx, torchYWall - 8, 150, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Floor light pool beneath
      ctx.save();
      const pool = ctx.createRadialGradient(sx, ch - 60, 4, sx, ch - 60, 120);
      pool.addColorStop(0,   "rgba(56,189,248,0.26)");
      pool.addColorStop(0.5, "rgba(56,189,248,0.08)");
      pool.addColorStop(1,   "rgba(56,189,248,0)");
      ctx.fillStyle = pool;
      ctx.beginPath(); ctx.ellipse(sx, ch - 60, 120, 20, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Iron bracket (peg into wall)
      ctx.save();
      ctx.fillStyle = "#13090d";
      ctx.fillRect(sx - 3, torchYWall + 2, 6, 26);
      // Sconce bowl
      ctx.fillStyle = "#0c0814";
      ctx.beginPath(); ctx.ellipse(sx, torchYWall, 11, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#2c2238"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(sx, torchYWall, 11, 5, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();

      // Flickering blue flame
      const flick = 0.82 + 0.18 * Math.sin(time * 8 + i * 1.3) + 0.08 * Math.sin(time * 13 + i * 2.1);
      const fh = 30 * flick;
      const fw = 9 * (0.9 + 0.1 * Math.sin(time * 11 + i));
      ctx.save();
      ctx.shadowColor = "#38bdf8"; ctx.shadowBlur = 26 * flick;
      const flameGrad = ctx.createRadialGradient(sx, torchYWall - fh * 0.45, 1, sx, torchYWall - fh * 0.45, fh);
      flameGrad.addColorStop(0,   "rgba(240,249,255,0.98)");
      flameGrad.addColorStop(0.30,"rgba(186,230,253,0.90)");
      flameGrad.addColorStop(0.60,"rgba(56,189,248,0.65)");
      flameGrad.addColorStop(1,   "rgba(14,116,180,0)");
      ctx.fillStyle = flameGrad;
      ctx.beginPath();
      ctx.ellipse(sx, torchYWall - fh * 0.55, fw, fh * 0.95, 0, 0, Math.PI * 2);
      ctx.fill();
      // Hot core
      ctx.fillStyle = "#f0f9ff";
      ctx.beginPath();
      ctx.ellipse(sx, torchYWall - fh * 0.40, fw * 0.32, fh * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Rising embers from the flame
      for (let e = 0; e < 3; e++) {
        const phase = (time * 0.7 + i * 0.41 + e * 0.33) % 1;
        const ex = sx + Math.sin(time * 1.8 + i + e) * 6;
        const ey = torchYWall - 20 - phase * 70;
        const ea = (1 - phase) * 0.7;
        ctx.save();
        ctx.fillStyle = `rgba(186,230,253,${ea})`;
        ctx.shadowColor = "#38bdf8"; ctx.shadowBlur = 6;
        ctx.beginPath(); ctx.arc(ex, ey, 1.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }

    // Cold mist drifting along the floor
    for (let i = 0; i < 7; i++) {
      const mx = ((i * 247 + time * 22) % (cw + 360)) - 180;
      const my = ch - 60 - 6 + Math.sin(time * 0.7 + i) * 4;
      ctx.save();
      ctx.fillStyle = `rgba(56,189,248,${0.04 + 0.03 * Math.sin(time + i)})`;
      ctx.beginPath(); ctx.ellipse(mx, my, 130, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  // ── TUTORIAL (level 0) ────────────────────────────────────────────────────────
  if (levelId === 0) {
    const px  = cameraX * 0.12;
    const px2 = cameraX * 0.20;

    // Back hill layer
    ctx.save();
    ctx.fillStyle = "rgba(8,22,8,0.62)";
    ctx.beginPath();
    ctx.moveTo(0, ch);
    for (let x = 0; x <= cw; x += 6) {
      const w = x + px;
      ctx.lineTo(x, ch * 0.60 + Math.sin(w * 0.0028 + 1.1) * ch * 0.09 + Math.sin(w * 0.007) * ch * 0.04);
    }
    ctx.lineTo(cw, ch); ctx.closePath(); ctx.fill();

    // Closer hill layer
    ctx.fillStyle = "rgba(12,30,12,0.52)";
    ctx.beginPath();
    ctx.moveTo(0, ch);
    for (let x = 0; x <= cw; x += 6) {
      const w = x + px2;
      ctx.lineTo(x, ch * 0.70 + Math.sin(w * 0.0042 + 2.6) * ch * 0.05 + Math.sin(w * 0.011) * ch * 0.024);
    }
    ctx.lineTo(cw, ch); ctx.closePath(); ctx.fill();
    ctx.restore();

    // Tree silhouettes
    for (let i = 0; i < 18; i++) {
      const sx = ((i * 280 + 80 - cameraX * 0.15) % (cw + 280) + cw + 280) % (cw + 280) - 50;
      if (sx < -30 || sx > cw + 30) continue;
      const th = 32 + (i * 9) % 24;
      const ty = ch * 0.68 - th;
      ctx.fillStyle = "rgba(8,20,8,0.52)";
      ctx.fillRect(sx - 3, ty + th * 0.52, 6, th * 0.48);
      ctx.beginPath();
      ctx.arc(sx, ty + th * 0.34, 14 + (i * 6) % 10, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(10,26,10,0.48)";
      ctx.fill();
    }

    // Fireflies
    for (let i = 0; i < 24; i++) {
      const fx = ((i * 211 + 55 - cameraX * 0.10) % (cw + 80) + cw + 80) % (cw + 80) - 40;
      const fy = ch * (0.36 + (i % 5) * 0.075) + Math.sin(time * 0.85 + i * 1.4) * 16;
      const fa = 0.20 + 0.40 * Math.abs(Math.sin(time * 2.4 + i * 0.95));
      ctx.save();
      ctx.shadowColor = "#4ade80";
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(fx, fy, 1.6, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(74,222,128,${fa})`;
      ctx.fill();
      ctx.restore();
    }
  }

  // ── SECRET LEVEL (level 6) ────────────────────────────────────────────────────
  if (levelId === 6) {
    const px = cameraX * 0.08;

    // Distant ruin pillars
    ctx.save();
    ctx.fillStyle = "rgba(6,16,6,0.68)";
    for (let i = 0; i < 10; i++) {
      const pillarX = ((i * 370 + 110 - px * 0.55) % (cw + 220) + cw + 220) % (cw + 220) - 55;
      const pillarH = ch * (0.24 + (i % 4) * 0.07);
      const pillarW = 18 + (i % 3) * 8;
      ctx.fillRect(pillarX - pillarW / 2, ch - pillarH, pillarW, pillarH);
      // Capital
      ctx.fillRect(pillarX - pillarW / 2 - 5, ch - pillarH, pillarW + 10, 9);
    }
    ctx.restore();

    // Drifting green spores
    for (let i = 0; i < 44; i++) {
      const sx = ((i * 179 + 38 - cameraX * 0.06) % (cw + 60) + cw + 60) % (cw + 60) - 30;
      const sy = ((i * 97 + time * (7 + i % 4 * 3)) % (ch + 20) + ch + 20) % (ch + 20);
      const sa = 0.08 + 0.18 * Math.abs(Math.sin(time * 1.9 + i * 0.75));
      ctx.beginPath();
      ctx.arc(sx, sy, 1.2 + (i % 3) * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(74,222,128,${sa})`;
      ctx.fill();
    }

    // Ethereal horizontal light beams
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let b = 0; b < 3; b++) {
      const beamY = ch * (0.22 + b * 0.17);
      const ba    = 0.022 + 0.014 * Math.sin(time * 0.55 + b * 2.1);
      const beamW = cw * (0.55 + b * 0.12);
      const bg    = ctx.createLinearGradient(0, beamY - 13, 0, beamY + 13);
      bg.addColorStop(0, "rgba(74,222,128,0)");
      bg.addColorStop(0.5, `rgba(74,222,128,${ba * 3.5})`);
      bg.addColorStop(1, "rgba(74,222,128,0)");
      ctx.fillStyle = bg;
      ctx.fillRect(0, beamY - 13, beamW, 26);
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.restore();
  }

  if (levelId === 1) {
    const px1 = cameraX * 0.05, px2 = cameraX * 0.12, px3 = cameraX * 0.20;

    // Moon glow
    const moonX = cw * 0.72 - cameraX * 0.02;
    const moonY = ch * 0.14;
    ctx.save();
    ctx.shadowColor = "rgba(180,210,255,0.5)";
    ctx.shadowBlur = 36;
    ctx.beginPath(); ctx.arc(moonX, moonY, 18, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(210,225,255,0.28)"; ctx.fill();
    ctx.beginPath(); ctx.arc(moonX, moonY, 12, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(195,215,255,0.35)"; ctx.fill();
    ctx.shadowBlur = 0; ctx.restore();

    // Far hill silhouette
    ctx.save();
    ctx.fillStyle = "rgba(5,16,5,0.52)";
    ctx.beginPath(); ctx.moveTo(0, ch);
    for (let x = 0; x <= cw; x += 6) {
      const w = x + px1;
      ctx.lineTo(x, ch * 0.50 + Math.sin(w * 0.0020 + 0.4) * ch * 0.11 + Math.sin(w * 0.0048) * ch * 0.045);
    }
    ctx.lineTo(cw, ch); ctx.closePath(); ctx.fill();

    // Mid tree-line hill
    ctx.fillStyle = "rgba(7,20,7,0.60)";
    ctx.beginPath(); ctx.moveTo(0, ch);
    for (let x = 0; x <= cw; x += 6) {
      const w = x + px2;
      ctx.lineTo(x, ch * 0.60 + Math.sin(w * 0.0030 + 1.5) * ch * 0.08 + Math.sin(w * 0.0078) * ch * 0.036);
    }
    ctx.lineTo(cw, ch); ctx.closePath(); ctx.fill();

    // Close ground hill
    ctx.fillStyle = "rgba(9,24,9,0.55)";
    ctx.beginPath(); ctx.moveTo(0, ch);
    for (let x = 0; x <= cw; x += 6) {
      const w = x + px3;
      ctx.lineTo(x, ch * 0.70 + Math.sin(w * 0.0042 + 2.9) * ch * 0.05 + Math.sin(w * 0.011) * ch * 0.024);
    }
    ctx.lineTo(cw, ch); ctx.closePath(); ctx.fill();
    ctx.restore();

    // Far pine tree silhouettes
    for (let i = 0; i < 14; i++) {
      const sx = ((i * 340 + 60 - cameraX * 0.09) % (cw + 300) + cw + 300) % (cw + 300) - 50;
      if (sx < -40 || sx > cw + 40) continue;
      const th = 46 + (i * 11) % 30;
      const ty = ch * 0.60 - th;
      ctx.fillStyle = "rgba(6,16,6,0.46)";
      ctx.fillRect(sx - 4, ty + th * 0.56, 8, th * 0.44);
      ctx.beginPath();
      ctx.moveTo(sx, ty); ctx.lineTo(sx - 13 - (i % 3) * 4, ty + th * 0.56); ctx.lineTo(sx + 13 + (i % 3) * 4, ty + th * 0.56);
      ctx.closePath(); ctx.fillStyle = "rgba(7,18,7,0.46)"; ctx.fill();
    }

    // Close pine tree silhouettes
    for (let i = 0; i < 10; i++) {
      const sx = ((i * 280 + 140 - cameraX * 0.16) % (cw + 240) + cw + 240) % (cw + 240) - 50;
      if (sx < -40 || sx > cw + 40) continue;
      const th = 58 + (i * 13) % 34;
      const ty = ch * 0.69 - th;
      ctx.fillStyle = "rgba(5,14,5,0.55)";
      ctx.fillRect(sx - 5, ty + th * 0.52, 10, th * 0.48);
      ctx.beginPath();
      ctx.moveTo(sx, ty); ctx.lineTo(sx - 17 - (i % 3) * 5, ty + th * 0.52); ctx.lineTo(sx + 17 + (i % 3) * 5, ty + th * 0.52);
      ctx.closePath(); ctx.fillStyle = "rgba(6,15,6,0.52)"; ctx.fill();
    }

    // Ground mist
    const mistGrd = ctx.createLinearGradient(0, ch * 0.70, 0, ch * 0.84);
    mistGrd.addColorStop(0, "rgba(16,36,16,0)");
    mistGrd.addColorStop(0.5, `rgba(12,28,12,${0.11 + 0.05 * Math.sin(time * 0.4)})`);
    mistGrd.addColorStop(1, "rgba(8,20,8,0)");
    ctx.fillStyle = mistGrd; ctx.fillRect(0, ch * 0.70, cw, ch * 0.14);

    // Fireflies
    for (let i = 0; i < 28; i++) {
      const fx = ((i * 211 + 55 - cameraX * 0.08) % (cw + 80) + cw + 80) % (cw + 80) - 40;
      const fy = ch * (0.42 + (i % 5) * 0.065) + Math.sin(time * 0.85 + i * 1.4) * 16;
      const fa = 0.16 + 0.42 * Math.abs(Math.sin(time * 2.5 + i * 0.95));
      ctx.save(); ctx.shadowColor = "#4ade80"; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(fx, fy, 1.8, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(74,222,128,${fa})`; ctx.fill(); ctx.restore();
    }
  }

  if (levelId === 2) {
    const px1 = cameraX * 0.07, px2 = cameraX * 0.14;

    // Far mountain layer (lighter, smoother)
    const farPeaks = [
      { bx: -0.05, peak: 0.22, w: 0.20 }, { bx: 0.14, peak: 0.14, w: 0.17 },
      { bx: 0.32, peak: 0.19, w: 0.16 }, { bx: 0.50, peak: 0.11, w: 0.17 },
      { bx: 0.67, peak: 0.17, w: 0.18 }, { bx: 0.84, peak: 0.13, w: 0.16 },
      { bx: 1.01, peak: 0.20, w: 0.17 }, { bx: 1.17, peak: 0.16, w: 0.16 },
    ];
    ctx.save();
    ctx.fillStyle = "rgba(8,20,46,0.60)";
    ctx.beginPath(); ctx.moveTo(0, ch);
    for (const p of farPeaks) {
      const bx = p.bx * cw - px1 * 0.45;
      const hw = p.w * cw * 0.5;
      ctx.lineTo(bx - hw, ch * 0.84); ctx.lineTo(bx, ch * p.peak); ctx.lineTo(bx + hw, ch * 0.84);
    }
    ctx.lineTo(cw, ch * 0.84); ctx.lineTo(cw, ch); ctx.lineTo(0, ch); ctx.closePath(); ctx.fill();

    // Main (close) mountain layer
    const peaks = [
      { bx: 0.05, peak: 0.28, w: 0.22 }, { bx: 0.20, peak: 0.18, w: 0.18 },
      { bx: 0.40, peak: 0.24, w: 0.20 }, { bx: 0.60, peak: 0.15, w: 0.16 },
      { bx: 0.75, peak: 0.22, w: 0.19 }, { bx: 0.90, peak: 0.20, w: 0.17 },
      { bx: 1.08, peak: 0.26, w: 0.21 },
    ];
    ctx.fillStyle = "rgba(10,26,58,0.82)";
    ctx.beginPath(); ctx.moveTo(0, ch);
    for (const p of peaks) {
      const bx = p.bx * cw - px2 * 0.5;
      const hw = p.w * cw * 0.5;
      ctx.lineTo(bx - hw, ch * 0.76); ctx.lineTo(bx, ch * p.peak); ctx.lineTo(bx + hw, ch * 0.76);
    }
    ctx.lineTo(cw, ch * 0.76); ctx.lineTo(cw, ch); ctx.lineTo(0, ch); ctx.closePath(); ctx.fill();

    // Snow caps
    ctx.fillStyle = "rgba(210,235,255,0.26)";
    ctx.beginPath();
    for (const p of peaks) {
      const bx = p.bx * cw - px2 * 0.5;
      const hw = p.w * cw * 0.35;
      const peakY = ch * p.peak;
      ctx.moveTo(bx, peakY);
      ctx.lineTo(bx - hw * 0.50, peakY + ch * 0.045);
      ctx.lineTo(bx + hw * 0.50, peakY + ch * 0.045);
      ctx.closePath();
    }
    ctx.fill();
    ctx.restore();

    // Wavy aurora bands (screen blend)
    ctx.save(); ctx.globalCompositeOperation = "screen";
    for (let b = 0; b < 4; b++) {
      const aAlpha = (0.06 + 0.045 * Math.sin(time * 0.62 + b * 1.6)) * (1 - b * 0.18);
      const aY = ch * (0.03 + b * 0.052);
      const aGrd = ctx.createLinearGradient(0, aY, 0, aY + ch * 0.11);
      if (b % 2 === 0) {
        aGrd.addColorStop(0, `rgba(50,195,195,${aAlpha})`);
        aGrd.addColorStop(0.5, `rgba(38,172,215,${aAlpha * 1.5})`);
      } else {
        aGrd.addColorStop(0, `rgba(110,72,215,${aAlpha})`);
        aGrd.addColorStop(0.5, `rgba(72,190,172,${aAlpha * 1.4})`);
      }
      aGrd.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = aGrd;
      ctx.beginPath();
      ctx.moveTo(0, aY + Math.sin(time * 0.8 + b * 0.9) * 14);
      for (let x = 0; x <= cw; x += 10) ctx.lineTo(x, aY + Math.sin(x * 0.012 + time * 0.8 + b * 0.9) * 14);
      for (let x = cw; x >= 0; x -= 10) ctx.lineTo(x, aY + ch * 0.10 + Math.sin(x * 0.012 + time * 0.6 + b * 1.2) * 10);
      ctx.closePath(); ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over"; ctx.restore();

    // Blowing snow
    for (let i = 0; i < 60; i++) {
      const sx = ((i * 197 + time * (10 + (i % 5) * 2.2)) % (cw + 50) + cw + 50) % (cw + 50);
      const sy = ((i * 83 + time * (18 + (i % 4) * 5.5)) % (ch + 12) + ch + 12) % (ch + 12);
      ctx.beginPath(); ctx.arc(sx, sy, 0.7 + (i % 3) * 0.55, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(195,225,255,${0.28 + 0.22 * Math.sin(time * 2.2 + i)})`; ctx.fill();
    }

    // Ice floor reflection
    const iceGrd = ctx.createLinearGradient(0, ch * 0.82, 0, ch * 0.92);
    iceGrd.addColorStop(0, `rgba(56,189,248,${0.06 + 0.04 * Math.sin(time * 0.5)})`);
    iceGrd.addColorStop(1, "rgba(56,189,248,0)");
    ctx.fillStyle = iceGrd; ctx.fillRect(0, ch * 0.82, cw, ch * 0.10);
  }

  if (levelId === 3) {
    const px1 = cameraX * 0.06, px2 = cameraX * 0.12;

    // Nebula wisps (screen blend glow pockets)
    ctx.save(); ctx.globalCompositeOperation = "screen";
    for (let n = 0; n < 3; n++) {
      const nx = cw * (0.20 + n * 0.30) - cameraX * 0.04;
      const ny = ch * (0.18 + n * 0.14);
      const na = 0.032 + 0.022 * Math.sin(time * 0.28 + n * 1.4);
      const ng = ctx.createRadialGradient(nx, ny, 0, nx, ny, cw * 0.24);
      ng.addColorStop(0, `rgba(88,28,135,${na * 5})`);
      ng.addColorStop(0.5, `rgba(59,7,100,${na * 2.5})`);
      ng.addColorStop(1, "rgba(30,0,60,0)");
      ctx.fillStyle = ng;
      ctx.beginPath(); ctx.ellipse(nx, ny, cw * 0.24, ch * 0.16, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over"; ctx.restore();

    // Far small crystal spires
    for (let i = 0; i < 14; i++) {
      const sx = ((i * 175 + 38 - px1 * 0.45) % (cw + 100) + cw + 100) % (cw + 100) - 20;
      if (sx < -20 || sx > cw + 20) continue;
      const sh = ch * (0.15 + (i % 5) * 0.055);
      const sw = 5 + (i % 3) * 3;
      const topY = ch * 0.88 - sh;
      const grd = ctx.createLinearGradient(sx, topY, sx, ch * 0.88);
      grd.addColorStop(0, "rgba(59,7,100,0.32)"); grd.addColorStop(1, "rgba(20,0,40,0.08)");
      ctx.beginPath(); ctx.moveTo(sx, topY); ctx.lineTo(sx - sw, ch * 0.88); ctx.lineTo(sx + sw, ch * 0.88);
      ctx.closePath(); ctx.fillStyle = grd; ctx.fill();
    }

    // Main crystal spires
    const spires = [
      { bx: 0.06, h: 0.46, w: 15 }, { bx: 0.18, h: 0.60, w: 11 },
      { bx: 0.30, h: 0.41, w: 17 }, { bx: 0.44, h: 0.66, w: 10 },
      { bx: 0.58, h: 0.48, w: 14 }, { bx: 0.72, h: 0.54, w: 12 },
      { bx: 0.85, h: 0.44, w: 16 }, { bx: 0.97, h: 0.61, w: 11 },
      { bx: 1.09, h: 0.51, w: 13 },
    ];
    for (const s of spires) {
      const sx = s.bx * cw - px2 * 0.62;
      if (sx < -40 || sx > cw + 40) continue;
      const topY = ch * (1 - s.h);
      const grd = ctx.createLinearGradient(sx, topY, sx, ch * 0.84);
      grd.addColorStop(0, "rgba(109,40,217,0.62)");
      grd.addColorStop(0.38, "rgba(76,16,130,0.46)");
      grd.addColorStop(1, "rgba(30,5,55,0.16)");
      ctx.beginPath(); ctx.moveTo(sx, topY); ctx.lineTo(sx - s.w, ch * 0.84); ctx.lineTo(sx + s.w, ch * 0.84);
      ctx.closePath(); ctx.fillStyle = grd; ctx.fill();
      // Facet line
      ctx.save(); ctx.shadowColor = "#a78bfa"; ctx.shadowBlur = 5;
      ctx.strokeStyle = `rgba(196,165,250,${0.22 + 0.16 * Math.sin(time * 1.9 + s.bx * 9)})`;
      ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(sx, topY); ctx.lineTo(sx - s.w * 0.35, topY + ch * s.h * 0.36); ctx.stroke();
      ctx.restore();
      // Tip glow
      ctx.beginPath(); ctx.arc(sx, topY + 3, 4, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(196,165,250,${0.42 + 0.28 * Math.sin(time * 2.3 + s.bx * 8)})`; ctx.fill();
    }

    // Floating crystal dust
    for (let i = 0; i < 40; i++) {
      const fx = ((i * 211 + time * (7 + i % 5)) % (cw + 60)) - 30;
      const fy = ((i * 137 + time * (3.5 + i % 3) * (i % 2 === 0 ? 1 : -1)) % ch + ch) % ch;
      const fa = 0.09 + 0.20 * Math.abs(Math.sin(time * 1.7 + i));
      ctx.beginPath(); ctx.arc(fx, fy, 0.9 + (i % 3) * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(196,165,250,${fa})`; ctx.fill();
    }
  }

  if (levelId === 4) {
    const px1 = cameraX * 0.07, px2 = cameraX * 0.13;

    // Back volcanic layer
    const volcs2 = [
      { bx: 0.02, h: 0.30, w: 0.14 }, { bx: 0.22, h: 0.40, w: 0.13 },
      { bx: 0.44, h: 0.28, w: 0.14 }, { bx: 0.64, h: 0.38, w: 0.12 },
      { bx: 0.84, h: 0.32, w: 0.13 }, { bx: 1.02, h: 0.36, w: 0.14 },
    ];
    for (const v of volcs2) {
      const vx = v.bx * cw - px1 * 0.44;
      const vPeak = ch * (1 - v.h);
      const grd = ctx.createLinearGradient(vx, vPeak, vx, ch * 0.88);
      grd.addColorStop(0, "rgba(38,5,5,0.52)"); grd.addColorStop(1, "rgba(14,0,0,0.18)");
      ctx.beginPath(); ctx.moveTo(vx, vPeak);
      ctx.lineTo(vx - v.w * cw, ch * 0.88); ctx.lineTo(vx + v.w * cw, ch * 0.88);
      ctx.closePath(); ctx.fillStyle = grd; ctx.fill();
    }

    // Front volcanic cones
    const volcs = [
      { bx: 0.10, h: 0.42, w: 0.14 }, { bx: 0.30, h: 0.58, w: 0.12 },
      { bx: 0.52, h: 0.40, w: 0.13 }, { bx: 0.72, h: 0.52, w: 0.11 },
      { bx: 0.90, h: 0.44, w: 0.12 }, { bx: 1.07, h: 0.50, w: 0.13 },
    ];
    for (const v of volcs) {
      const vx = v.bx * cw - px2 * 0.55;
      const vPeak = ch * (1 - v.h);
      const grd = ctx.createLinearGradient(vx, vPeak, vx, ch * 0.85);
      grd.addColorStop(0, "rgba(72,8,8,0.82)");
      grd.addColorStop(0.55, "rgba(40,2,2,0.56)");
      grd.addColorStop(1, "rgba(18,0,0,0.22)");
      ctx.beginPath(); ctx.moveTo(vx, vPeak);
      ctx.lineTo(vx - v.w * cw, ch * 0.85); ctx.lineTo(vx + v.w * cw, ch * 0.85);
      ctx.closePath(); ctx.fillStyle = grd; ctx.fill();
      const cGlow = 0.26 + 0.18 * Math.sin(time * 1.8 + v.bx * 5);
      ctx.save(); ctx.shadowColor = "#ff4400"; ctx.shadowBlur = 20;
      ctx.beginPath(); ctx.arc(vx, vPeak + 4, 8, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,80,0,${cGlow})`; ctx.fill(); ctx.restore();
      // Lava trickle
      ctx.save(); ctx.strokeStyle = `rgba(255,110,0,${cGlow * 0.55})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(vx, vPeak + 8);
      ctx.bezierCurveTo(vx - 9, vPeak + ch * 0.04, vx - 17, vPeak + ch * 0.11, vx - 21, vPeak + ch * 0.20);
      ctx.stroke(); ctx.restore();
    }

    // Intense horizon lava glow
    const hGrad = ctx.createLinearGradient(0, ch * 0.55, 0, ch * 0.82);
    hGrad.addColorStop(0, `rgba(220,38,0,${0.20 + 0.08 * Math.sin(time * 0.78)})`);
    hGrad.addColorStop(0.5, `rgba(120,14,0,${0.12 + 0.06 * Math.sin(time * 0.6)})`);
    hGrad.addColorStop(1, "rgba(55,0,0,0)");
    ctx.fillStyle = hGrad; ctx.fillRect(0, ch * 0.55, cw, ch * 0.27);

    // Smoke puffs
    for (let i = 0; i < 32; i++) {
      const sBase = volcs[i % volcs.length];
      const sx = sBase.bx * cw - px2 * 0.55 + (i % 5 - 2) * 8;
      const drift = ((i * 61 + time * (16 + i % 4 * 5)) % (ch * 0.72) + ch * 0.72) % (ch * 0.72);
      const sy = ch * (1 - sBase.h) - drift * 0.84;
      if (sy < 0) continue;
      const sa = (1 - drift / (ch * 0.72)) * 0.20;
      ctx.beginPath(); ctx.arc(sx, sy, 3.5 + drift * 0.012, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(55,12,0,${sa})`; ctx.fill();
    }

    // Ember sparks
    for (let i = 0; i < 24; i++) {
      const ex = ((i * 149 + 38 - cameraX * 0.05) % (cw + 40) + cw + 40) % (cw + 40) - 20;
      const ey = ((i * 73 - time * (26 + i % 5 * 6)) % ch + ch) % ch;
      const ea = 0.14 + 0.32 * Math.abs(Math.sin(time * 3.2 + i));
      ctx.beginPath(); ctx.arc(ex, ey, 1.2 + (i % 3) * 0.4, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? `rgba(255,185,0,${ea})` : `rgba(255,75,0,${ea})`; ctx.fill();
    }
  }

  if (levelId === 5) {
    const px1 = cameraX * 0.07, px2 = cameraX * 0.13;

    // Distant pyramid shapes
    ctx.save();
    ctx.fillStyle = "rgba(20,13,0,0.52)";
    const pyramids = [
      { bx: 0.08, h: 0.36, w: 0.17 }, { bx: 0.32, h: 0.46, w: 0.15 },
      { bx: 0.55, h: 0.30, w: 0.16 }, { bx: 0.76, h: 0.42, w: 0.14 },
      { bx: 0.96, h: 0.36, w: 0.16 }, { bx: 1.14, h: 0.40, w: 0.15 },
    ];
    for (const p of pyramids) {
      const pyrX = p.bx * cw - px1 * 0.40;
      const topY = ch * (1 - p.h);
      const hw = p.w * cw * 0.5;
      ctx.beginPath(); ctx.moveTo(pyrX, topY);
      ctx.lineTo(pyrX - hw, ch * 0.88); ctx.lineTo(pyrX + hw, ch * 0.88);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    // Dune ridge silhouette
    ctx.save();
    ctx.fillStyle = "rgba(28,18,0,0.60)";
    ctx.beginPath(); ctx.moveTo(0, ch);
    const ridgePts = [0, 0.10, 0.20, 0.32, 0.44, 0.55, 0.67, 0.78, 0.90, 1.0, 1.0];
    const ridgeH   = [0.82, 0.52, 0.70, 0.40, 0.58, 0.36, 0.50, 0.44, 0.66, 0.54, 0.82];
    for (let i = 0; i < ridgePts.length; i++) ctx.lineTo(ridgePts[i] * cw - px2 * 0.38, ch * ridgeH[i]);
    ctx.lineTo(cw, ch); ctx.closePath(); ctx.fill();
    ctx.restore();

    // Dramatic sun rays (screen blend)
    ctx.save(); ctx.globalCompositeOperation = "screen";
    const sunX = cw * 0.70 - cameraX * 0.022;
    for (let r = 0; r < 6; r++) {
      const rAlpha = 0.022 + 0.013 * Math.sin(time * 0.52 + r * 1.3);
      const spreadL = cw * (0.26 + r * 0.06);
      const rayGrd = ctx.createLinearGradient(sunX, ch * 0.10, sunX - spreadL, ch * 0.78);
      rayGrd.addColorStop(0, `rgba(255,210,0,${rAlpha * 7})`);
      rayGrd.addColorStop(1, "rgba(255,175,0,0)");
      ctx.fillStyle = rayGrd;
      ctx.beginPath(); ctx.moveTo(sunX, ch * 0.10);
      ctx.lineTo(sunX - spreadL, ch * 0.78 + r * 11);
      ctx.lineTo(sunX - spreadL + cw * 0.055, ch * 0.78 + r * 11);
      ctx.closePath(); ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over"; ctx.restore();

    // Heat haze horizon glow
    const hazeGrd = ctx.createLinearGradient(0, ch * 0.54, 0, ch * 0.78);
    hazeGrd.addColorStop(0, `rgba(195,115,0,${0.09 + 0.04 * Math.sin(time * 0.62)})`);
    hazeGrd.addColorStop(1, "rgba(90,45,0,0)");
    ctx.fillStyle = hazeGrd; ctx.fillRect(0, ch * 0.54, cw, ch * 0.24);

    // Blowing sand particles
    for (let i = 0; i < 44; i++) {
      const sx = ((i * 167 + time * (22 + i % 5 * 4)) % (cw + 50) + cw + 50) % (cw + 50);
      const sy = ch * (0.60 + (i % 8) * 0.033) + Math.sin(time * 1.2 + i) * 7;
      const sa = 0.09 + 0.13 * Math.abs(Math.sin(time * 2.1 + i));
      ctx.beginPath(); ctx.arc(sx, sy, 0.7 + (i % 3) * 0.4, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(175,125,38,${sa})`; ctx.fill();
    }

    // Golden dust clouds
    for (let c = 0; c < 5; c++) {
      const dcx = ((c * 340 + 78 - cameraX * 0.08) % (cw + 270) + cw + 270) % (cw + 270) - 80;
      const dcy = ch * (0.17 + c * 0.056);
      const dcw2 = 88 + c * 22;
      const dca  = 0.048 + 0.032 * Math.sin(time * 0.43 + c);
      for (let b = 0; b < 4; b++) {
        ctx.beginPath(); ctx.arc(dcx + b * dcw2 * 0.28, dcy + (b % 2) * 8, dcw2 * 0.22 + b * 4, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(215,155,28,${dca})`; ctx.fill();
      }
    }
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
          hitFlash, checkpointFlash, lavaVents, fireballs, iceBalls, projectiles, glitchTimer,
          voiceLineTimer } = state;
  const voidVoiceTimer = state.voidVoiceTimer ?? 0;
  const godVoiceTimer  = state.godVoiceTimer  ?? 0;
  const glitchPhase = state.glitchPhase ?? 0;
  const crackProgress = state.crackProgress ?? 0;
  const theme: LevelTheme = THEMES[levelId] ?? THEMES[1];
  const cameraY = state.cameraY ?? 0;
  const gx = goalX(state.worldWidth);
  const gy = state.goalY ?? canvasHeight - 60;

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
    // Level-specific background layers (parallax, in screen space)
    drawLevelBackground(ctx, levelId, canvasWidth, canvasHeight, cameraX, cameraY, time);
  }

  ctx.save();
  ctx.translate(-cameraX, -cameraY);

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

  // ── Tutorial background text (drawn before platforms so it sits behind everything)
  {
    const levelDef = LEVELS.find((l) => l.id === levelId);
    if (levelDef?.tutorialHints && levelDef.tutorialHints.length > 0) {
      drawTutorialHints(ctx, levelDef.tutorialHints, cameraX, canvasWidth, canvasHeight, time);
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
      // Base fill
      ctx.fillStyle = theme.groundColor;
      ctx.fillRect(plat.x, plat.y, plat.width, plat.height);
      // Bottom depth shadow
      const shadowGrd = ctx.createLinearGradient(plat.x, plat.y, plat.x, plat.y + plat.height);
      shadowGrd.addColorStop(0, "rgba(0,0,0,0)");
      shadowGrd.addColorStop(0.4, "rgba(0,0,0,0)");
      shadowGrd.addColorStop(1, "rgba(0,0,0,0.42)");
      ctx.fillStyle = shadowGrd;
      ctx.fillRect(plat.x, plat.y, plat.width, plat.height);
      // Accent stripe — gradient fade
      const aGrd = ctx.createLinearGradient(plat.x, plat.y, plat.x, plat.y + 8);
      aGrd.addColorStop(0, theme.groundAccent);
      aGrd.addColorStop(1, theme.groundAccent + "00");
      ctx.fillStyle = aGrd;
      ctx.fillRect(plat.x, plat.y, plat.width, 8);
      // Ambient top glow
      ctx.save();
      ctx.shadowColor = theme.groundAccent;
      ctx.shadowBlur = 6;
      ctx.fillStyle = theme.groundAccent + "20";
      ctx.fillRect(plat.x, plat.y - 2, plat.width, 4);
      ctx.shadowBlur = 0;
      ctx.restore();
      // Level-specific surface details
      if (levelId === 0 || levelId === 1 || levelId === 6) {
        for (let gx = plat.x + 14; gx < plat.x + plat.width - 8; gx += 24) {
          const gh = 4 + ((Math.sin(gx * 0.035) * 1.5) | 0);
          ctx.fillStyle = "rgba(74,222,128,0.50)";
          ctx.fillRect(gx - 2, plat.y - gh, 2, gh);
          ctx.fillRect(gx + 2, plat.y - gh + 1, 2, gh - 1);
        }
      } else if (levelId === 4) {
        for (let cx2 = plat.x + 22; cx2 < plat.x + plat.width - 16; cx2 += 58) {
          const ca = 0.16 + 0.10 * Math.sin(time * 2.2 + cx2 * 0.04);
          ctx.save(); ctx.strokeStyle = `rgba(255,90,0,${ca})`; ctx.lineWidth = 1.1;
          ctx.beginPath(); ctx.moveTo(cx2, plat.y + 2); ctx.lineTo(cx2 + 7, plat.y + 13); ctx.lineTo(cx2 + 3, plat.y + 24); ctx.stroke(); ctx.restore();
        }
      } else if (levelId === 5) {
        for (let dx = plat.x + 9; dx < plat.x + plat.width - 6; dx += 16) {
          ctx.fillStyle = "rgba(180,130,40,0.13)";
          ctx.fillRect(dx, plat.y + 12, 2, 2); ctx.fillRect(dx + 7, plat.y + 22, 2, 2);
        }
      } else if (levelId === 2) {
        ctx.save(); ctx.globalAlpha = 0.10; ctx.fillStyle = "#bfdbfe";
        ctx.fillRect(plat.x, plat.y, plat.width, plat.height); ctx.restore();
      } else if (levelId === 3) {
        for (let cx2 = plat.x + 18; cx2 < plat.x + plat.width - 10; cx2 += 44) {
          const ca = 0.12 + 0.10 * Math.abs(Math.sin(time * 1.5 + cx2 * 0.02));
          ctx.fillStyle = `rgba(167,139,250,${ca})`;
          ctx.beginPath(); ctx.arc(cx2, plat.y + 3, 2, 0, Math.PI * 2); ctx.fill();
        }
      }
      // Icy ground: frost + crystal tips
      if (plat.isIcy) {
        ctx.save();
        ctx.globalAlpha = 0.22; ctx.fillStyle = "#bfdbfe";
        ctx.fillRect(plat.x, plat.y, plat.width, plat.height);
        ctx.globalAlpha = 0.55; ctx.fillStyle = "#e0f2fe";
        ctx.fillRect(plat.x, plat.y, plat.width, 5);
        ctx.globalAlpha = 0.7; ctx.fillStyle = "#7dd3fc";
        for (let ix = plat.x + 14; ix < plat.x + plat.width - 6; ix += 28) {
          ctx.beginPath(); ctx.moveTo(ix - 5, plat.y + 1); ctx.lineTo(ix, plat.y - 8); ctx.lineTo(ix + 5, plat.y + 1); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }
    } else {
      if (isMoving) {
        const pulse = 0.5 + 0.5 * Math.sin(time * 4 + plat.id * 0.8);
        ctx.shadowColor = plat.color ?? theme.platColor;
        ctx.shadowBlur = 8 + pulse * 10;
      } else if (levelId === -1) {
        const pulse = 0.5 + 0.5 * Math.sin(time * 2.2 + plat.id * 0.7);
        ctx.shadowColor = "#7c3aed";
        ctx.shadowBlur = 5 + pulse * 9;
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

      // Depth overlay
      const depthGrd = ctx.createLinearGradient(plat.x, plat.y, plat.x, plat.y + plat.height);
      depthGrd.addColorStop(0, "rgba(255,255,255,0.07)");
      depthGrd.addColorStop(0.35, "rgba(0,0,0,0)");
      depthGrd.addColorStop(1, "rgba(0,0,0,0.26)");
      ctx.fillStyle = depthGrd;
      ctx.fillRect(plat.x + 1, plat.y + 1, plat.width - 2, plat.height - 2);
      ctx.shadowBlur = 0;
      if (isMoving) {
        drawMovingPlatformArrows(ctx, plat, time);
      } else if (levelId === -1) {
        // Void energy edge — bright top stripe with purple shimmer
        const edgeGrd = ctx.createLinearGradient(plat.x, plat.y, plat.x, plat.y + 5);
        edgeGrd.addColorStop(0, `rgba(196,165,250,${0.55 + 0.30 * Math.sin(time * 2.2 + plat.id * 0.7)})`);
        edgeGrd.addColorStop(1, "rgba(124,58,237,0)");
        ctx.fillStyle = edgeGrd;
        ctx.fillRect(plat.x + rx, plat.y, plat.width - rx * 2, 5);
      } else {
        // Gradient highlight stripe
        const hlGrd = ctx.createLinearGradient(plat.x, plat.y, plat.x, plat.y + 6);
        hlGrd.addColorStop(0, "rgba(255,255,255,0.30)");
        hlGrd.addColorStop(1, "rgba(255,255,255,0.06)");
        ctx.fillStyle = hlGrd;
        ctx.fillRect(plat.x + rx, plat.y + 2, plat.width - rx * 2, 5);
        // Underside ambient glow
        ctx.save();
        ctx.shadowColor = plat.color ?? theme.platColor;
        ctx.shadowBlur = 9;
        ctx.fillStyle = `${(plat.color ?? theme.platColor)}28`;
        ctx.fillRect(plat.x + rx + 4, plat.y + plat.height - 2, plat.width - rx * 2 - 8, 2);
        ctx.shadowBlur = 0;
        ctx.restore();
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

  // Goal portal (skip in Void Castle boss level — no escape)
  if (levelId !== -2) {
    drawGoalPortal(ctx, gx, gy, time, theme, completed, completionTimer, false, 0);
  }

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

  // Enemies (ground) + flying enemies + projectiles — skip dead ones
  for (const e of enemies) {
    if (e.dead) continue;
    if (e.flying) drawFlyingEnemy(ctx, e, time, theme, levelId);
    else drawEnemy(ctx, e, time, theme, levelId);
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

  // God mode aura (drawn before player so it sits behind)
  if (player.godModeDuration > 0) {
    const px = player.x + player.width / 2 - cameraX;
    const py = player.y + player.height / 2 - (state.cameraY ?? 0);
    const pulse = 0.5 + 0.5 * Math.sin(time * 8);
    const outerR = player.width * 0.95 + pulse * 6;
    ctx.save();
    ctx.shadowColor = "#fbbf24";
    ctx.shadowBlur = 22 + pulse * 14;
    // Outer ring
    ctx.beginPath();
    ctx.arc(px, py, outerR, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(251,191,36,${0.55 + pulse * 0.35})`;
    ctx.lineWidth = 3;
    ctx.stroke();
    // Inner glow fill
    const auraGrad = ctx.createRadialGradient(px, py, 0, px, py, outerR);
    auraGrad.addColorStop(0, `rgba(254,249,195,${0.10 + pulse * 0.06})`);
    auraGrad.addColorStop(1, "rgba(251,191,36,0)");
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.arc(px, py, outerR, 0, Math.PI * 2);
    ctx.fill();
    // Cooldown ring (pie-arc draining clockwise)
    const godFrac = player.godModeDuration / 10.0;
    if (godFrac > 0) {
      ctx.beginPath();
      ctx.arc(px, py, outerR + 5, -Math.PI / 2, -Math.PI / 2 + godFrac * Math.PI * 2);
      ctx.strokeStyle = `rgba(254,240,138,${0.5 + pulse * 0.25})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }

  // Void Reaper boss (level -2 only) — drawn in world space, behind player.
  // Beam goes UNDER the boss so it appears to emanate from him; orbs go OVER
  // the boss so they read clearly against his silhouette.
  if (levelId === -2) {
    const reaperGroundY = canvasHeight - 60;

    // Boss world X — defaults to original spawn for phases before the fight
    // begins (so the idle/dialogue/intro silhouette stays in place).
    const bossDrawX =
      state.bossPhase === "fight" || state.bossPhase === "defeated"
        ? state.boss.x
        : 1100;

    // Energy beam (telegraph or firing). beamOriginX/beamDir are locked at
    // charge time so the beam doesn't snake around if the boss keeps moving.
    if (state.bossPhase === "fight" && state.boss.beamState !== "off") {
      const beamStartX = state.boss.beamOriginX + state.boss.beamDir * 55;
      const beamEndX = state.boss.beamDir < 0 ? 0 : state.worldWidth;
      const beamY = state.boss.beamY;
      ctx.save();
      if (state.boss.beamState === "charging") {
        const charge = 1 - state.boss.beamTimer / 1.2; // 0 → 1
        const pulse = 0.5 + 0.5 * Math.sin(time * 0.018);
        ctx.globalAlpha = 0.55 + 0.25 * pulse;
        ctx.strokeStyle = "#ef4444";
        ctx.shadowColor = "#dc2626"; ctx.shadowBlur = 12 + 8 * charge;
        ctx.lineWidth = 2 + charge * 2;
        ctx.setLineDash([14, 8]);
        ctx.beginPath();
        ctx.moveTo(beamStartX, beamY);
        ctx.lineTo(beamEndX, beamY);
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        const life = state.boss.beamTimer / 0.5; // 1 → 0
        const intensity = Math.min(1, life * 3);
        const flicker = 0.85 + 0.15 * Math.sin(time * 0.06);
        ctx.globalAlpha = 0.45 * flicker;
        ctx.strokeStyle = "#a855f7";
        ctx.shadowColor = "#c084fc"; ctx.shadowBlur = 32;
        ctx.lineWidth = 36 * intensity;
        ctx.beginPath(); ctx.moveTo(beamStartX, beamY); ctx.lineTo(beamEndX, beamY); ctx.stroke();
        ctx.globalAlpha = 0.85 * flicker;
        ctx.strokeStyle = "#d946ef";
        ctx.lineWidth = 18 * intensity;
        ctx.beginPath(); ctx.moveTo(beamStartX, beamY); ctx.lineTo(beamEndX, beamY); ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = "#fdf4ff";
        ctx.shadowColor = "#f0abfc"; ctx.shadowBlur = 18;
        ctx.lineWidth = 6 * intensity;
        ctx.beginPath(); ctx.moveTo(beamStartX, beamY); ctx.lineTo(beamEndX, beamY); ctx.stroke();
      }
      ctx.restore();
    }

    // Vanish animation: brighten for the first half, fade for the second.
    // Computed up here so we can use `vanishAlpha` to control boss draw alpha.
    const vanishing = state.boss.vanishTimer > 0;
    const vanishProgress = vanishing ? 1 - state.boss.vanishTimer / VOID_REAPER_VANISH_DURATION : 0; // 0 → 1
    const vanishFadeAlpha = vanishing
      ? (vanishProgress < 0.5 ? 1 : 1 - (vanishProgress - 0.5) * 2)
      : 1;
    const vanishGlowAlpha = vanishing
      ? (vanishProgress < 0.5 ? vanishProgress * 2 : 1 - (vanishProgress - 0.5) * 2)
      : 0;

    // Skip drawing the boss entirely once fully vanished.
    if (!state.boss.vanished) {
      if (vanishing && vanishFadeAlpha < 1) {
        ctx.save();
        ctx.globalAlpha = vanishFadeAlpha;
        drawVoidReaper(ctx, time, bossDrawX, reaperGroundY);
        ctx.restore();
      } else {
        drawVoidReaper(ctx, time, bossDrawX, reaperGroundY);
      }
    }

    // Mid-fight dialogue aura — calm pulsing purple glow while he's talking.
    if (state.bossPhase === "fight" && state.boss.midDialogueIndex >= 0) {
      const pulse = 0.55 + 0.45 * Math.sin(time * 0.005);
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = 0.35 * pulse;
      const aura = ctx.createRadialGradient(bossDrawX, reaperGroundY - 110, 20, bossDrawX, reaperGroundY - 110, 220);
      aura.addColorStop(0, "rgba(167,139,250,0.95)");
      aura.addColorStop(1, "rgba(76,29,149,0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.ellipse(bossDrawX, reaperGroundY - 110, 220, 240, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Vanish glow — explodes in brightness then collapses with the silhouette.
    if (vanishing) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = vanishGlowAlpha;
      const radius = 80 + vanishProgress * 320;
      const grad = ctx.createRadialGradient(bossDrawX, reaperGroundY - 110, 10, bossDrawX, reaperGroundY - 110, radius);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.35, "rgba(196,181,253,0.85)");
      grad.addColorStop(0.75, "rgba(124,58,237,0.4)");
      grad.addColorStop(1, "rgba(30,10,60,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(bossDrawX, reaperGroundY - 110, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Boss hit flash — bright magenta wash over the silhouette
    if (state.bossPhase === "fight" && state.boss.hitFlash > 0 && !state.boss.vanished) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = state.boss.hitFlash;
      ctx.fillStyle = "#fda4ff";
      ctx.shadowColor = "#f0abfc"; ctx.shadowBlur = 28;
      ctx.beginPath();
      ctx.ellipse(bossDrawX, reaperGroundY - 110, 72, 120, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Homing void orbs. Guard against non-finite coords as a defensive net —
    // createRadialGradient throws on NaN/Infinity inputs.
    if (state.voidOrbs.length > 0) {
      ctx.save();
      for (const orb of state.voidOrbs) {
        if (!Number.isFinite(orb.x) || !Number.isFinite(orb.y) || !Number.isFinite(orb.radius)) continue;
        const wobble = 0.85 + 0.15 * Math.sin(time * 0.012 + orb.id);
        const halo = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.radius * 2.8);
        halo.addColorStop(0, "rgba(192,132,252,0.55)");
        halo.addColorStop(1, "rgba(124,58,237,0)");
        ctx.fillStyle = halo;
        ctx.beginPath(); ctx.arc(orb.x, orb.y, orb.radius * 2.8, 0, Math.PI * 2); ctx.fill();
        ctx.shadowColor = "#a855f7"; ctx.shadowBlur = 22;
        ctx.fillStyle = "#7e22ce";
        ctx.beginPath(); ctx.arc(orb.x, orb.y, orb.radius * wobble, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#fdf4ff";
        ctx.globalAlpha = 0.95;
        ctx.beginPath(); ctx.arc(orb.x, orb.y, orb.radius * 0.35 * wobble, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    }
  }

  // ── Void Chase: throne (drawn BEFORE player so player can stand in front)
  if (levelId === -2 && state.bossPhase === "voidChase") {
    const throneX = 11380 + 380;
    const floorY = canvasHeight - 60;
    const seatY = floorY - 80;
    const backTopY = floorY - 260;
    ctx.save();
    // Soft purple halo behind the throne
    const halo = ctx.createRadialGradient(throneX, floorY - 130, 20, throneX, floorY - 130, 240);
    halo.addColorStop(0, "rgba(167,139,250,0.45)");
    halo.addColorStop(1, "rgba(76,29,149,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.ellipse(throneX, floorY - 130, 240, 260, 0, 0, Math.PI * 2);
    ctx.fill();
    // Backrest — tall jagged silhouette
    ctx.fillStyle = "#1e1b4b";
    ctx.strokeStyle = "#7c3aed";
    ctx.lineWidth = 3;
    ctx.shadowColor = "#7c3aed"; ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.moveTo(throneX - 80, seatY);
    ctx.lineTo(throneX - 80, backTopY + 40);
    ctx.lineTo(throneX - 50, backTopY);
    ctx.lineTo(throneX,      backTopY - 30);
    ctx.lineTo(throneX + 50, backTopY);
    ctx.lineTo(throneX + 80, backTopY + 40);
    ctx.lineTo(throneX + 80, seatY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Seat block
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#312e81";
    ctx.fillRect(throneX - 90, seatY, 180, 80);
    ctx.strokeRect(throneX - 90, seatY, 180, 80);
    ctx.restore();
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

  // ── Void Chase: mist wall (drawn AFTER player so it visually swallows them)
  if (levelId === -2 && state.bossPhase === "voidChase") {
    const mistRight = state.voidMistX;
    const mistLeft = mistRight - 2800;
    const mistTop = -200;
    const mistBottom = canvasHeight + 400;
    ctx.save();
    // Opaque pitch-black body that fades to transparent smoke at the leading edge.
    const grad = ctx.createLinearGradient(mistLeft, 0, mistRight, 0);
    grad.addColorStop(0,    "rgba(0,0,0,1.00)");
    grad.addColorStop(0.75, "rgba(0,0,0,0.98)");
    grad.addColorStop(0.92, "rgba(6,6,6,0.78)");
    grad.addColorStop(1,    "rgba(10,10,10,0.0)");
    ctx.fillStyle = grad;
    ctx.fillRect(mistLeft, mistTop, mistRight - mistLeft, mistBottom - mistTop);
    // Billowing smoke puffs at the leading edge — bigger, denser, more chaotic
    const tendrils = 22;
    for (let i = 0; i < tendrils; i++) {
      const seed = i * 37.13;
      const wobble = Math.sin(time * 0.0018 + seed) * 50 + Math.sin(time * 0.0009 + seed * 2.1) * 32;
      const ty = mistTop + (mistBottom - mistTop) * ((i + 0.5) / tendrils);
      const tx = mistRight + wobble;
      const r = 90 + Math.abs(Math.sin(time * 0.0012 + seed)) * 75;
      const ten = ctx.createRadialGradient(tx, ty, 4, tx, ty, r);
      ten.addColorStop(0,   "rgba(20,20,20,0.78)");
      ten.addColorStop(0.55, "rgba(8,8,8,0.42)");
      ten.addColorStop(1,   "rgba(0,0,0,0)");
      ctx.fillStyle = ten;
      ctx.beginPath();
      ctx.arc(tx, ty, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Smaller wisps flicking off ahead of the wall — sells the speed
    const wisps = 14;
    for (let i = 0; i < wisps; i++) {
      const seed = i * 91.7 + 13;
      const ahead = 30 + (Math.sin(time * 0.0024 + seed) * 0.5 + 0.5) * 120;
      const ty = mistTop + (mistBottom - mistTop) * ((i + 0.3) / wisps);
      const tx = mistRight + ahead;
      const r = 28 + Math.abs(Math.sin(time * 0.0015 + seed * 1.7)) * 30;
      const wisp = ctx.createRadialGradient(tx, ty, 1, tx, ty, r);
      wisp.addColorStop(0,   "rgba(12,12,12,0.45)");
      wisp.addColorStop(1,   "rgba(0,0,0,0)");
      ctx.fillStyle = wisp;
      ctx.beginPath();
      ctx.arc(tx, ty, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Slam shockwave spawn
  if (state.slamLanded) {
    spawnSlamEffects(state.slamImpactX, state.slamImpactY, theme);
  }

  // White-hole vanish: crumble each vanished enemy to dust
  for (const ve of state.vanishedEnemies ?? []) {
    spawnVanishParticles(ve.x, ve.y, ve.width, ve.height);
  }

  // Void blink: burst at origin (world space, converted to screen)
  if (state.blinkOrigin) {
    const bsx = state.blinkOrigin.x - cameraX;
    const bsy = state.blinkOrigin.y - (state.cameraY ?? 0);
    spawnBlinkParticles(bsx, bsy);
    // Also burst at new player position
    spawnBlinkParticles(player.x + player.width / 2 - cameraX, player.y + player.height / 2 - (state.cameraY ?? 0));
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

  // Boss health bar — Reaper during the fight, "Void's True Form" during chase.
  if (levelId === -2 && (state.bossPhase === "fight" || state.bossPhase === "defeated" || state.bossPhase === "voidChase")) {
    const isChase = state.bossPhase === "voidChase";
    const barW = 560, barH = 22;
    const bx = (canvasWidth - barW) / 2;
    const by = 18;
    // Chase bar is ALWAYS full (infinite HP). Pulses for menace.
    const fillFrac = isChase ? 1 : Math.max(0, Math.min(1, state.boss.hp));
    const pulse = isChase ? 0.85 + 0.15 * Math.sin(time * 0.006) : 1;
    ctx.save();
    ctx.fillStyle = "rgba(2,0,10,0.78)";
    ctx.beginPath(); ctx.roundRect(bx - 8, by - 8, barW + 16, barH + 34, 8); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.05)";
    ctx.fillRect(bx, by, barW, barH);
    const hpGrad = ctx.createLinearGradient(bx, by, bx + barW, by);
    if (isChase) {
      // Inky black-violet gradient for the Void's true form.
      hpGrad.addColorStop(0, "#0b0014");
      hpGrad.addColorStop(0.5, "#2e1065");
      hpGrad.addColorStop(1, "#0b0014");
      ctx.shadowColor = "#7c3aed"; ctx.shadowBlur = 14 * pulse;
    } else {
      hpGrad.addColorStop(0, "#7f1d1d");
      hpGrad.addColorStop(0.5, "#dc2626");
      hpGrad.addColorStop(1, "#7f1d1d");
      ctx.shadowColor = "#dc2626"; ctx.shadowBlur = 10;
    }
    ctx.fillStyle = hpGrad;
    ctx.fillRect(bx, by, barW * fillFrac, barH);
    ctx.shadowBlur = 0;
    ctx.strokeStyle = isChase ? "#7c3aed" : "#a78bfa"; ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, barW, barH);
    ctx.font = "bold 12px monospace";
    ctx.fillStyle = isChase ? "#ddd6fe" : "#e9d5ff";
    ctx.textAlign = "center";
    ctx.shadowColor = "#7c3aed"; ctx.shadowBlur = isChase ? 14 : 8;
    ctx.fillText(
      isChase ? "☠   THE  VOID'S  TRUE  FORM   ☠" : "⚔   REAPER  OF  THE  ABYSS   ⚔",
      bx + barW / 2, by + barH + 18,
    );
    ctx.shadowBlur = 0;
    ctx.textAlign = "left";
    ctx.restore();
  }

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
    ctx.translate(-cameraX, -cameraY);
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
    ctx.translate(-cameraX, -cameraY);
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

  // Voice line overlays are now rendered as React cutscene overlays in Game.tsx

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
    // Level 6: void-fall cinematic replaces normal completion UI
    if (levelId === 6) {
      const darkness = state.crackProgress ?? 0;
      // Full-screen darkness rising in
      if (darkness > 0) {
        ctx.save();
        ctx.globalAlpha = darkness;
        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);
        ctx.globalAlpha = 1;
        ctx.restore();
      }
      // "TELEPORT INTERRUPTED" text at mid-darkness
      if (darkness > 0.25 && darkness < 0.95) {
        const textAlpha = Math.min(1, (darkness - 0.25) / 0.25) * Math.min(1, (0.95 - darkness) / 0.2);
        ctx.save();
        ctx.globalAlpha = textAlpha;
        ctx.textAlign = "center";
        ctx.font = "bold 18px monospace";
        ctx.fillStyle = "#ff2244";
        ctx.shadowColor = "#ff2244"; ctx.shadowBlur = 14;
        ctx.fillText("TELEPORT INTERRUPTED", canvasWidth / 2, canvasHeight / 2 - 12);
        ctx.shadowBlur = 0;
        ctx.font = "12px monospace";
        ctx.fillStyle = "#ff8899";
        ctx.fillText("ERROR: DESTINATION CORRUPTED", canvasWidth / 2, canvasHeight / 2 + 14);
        ctx.globalAlpha = 1;
        ctx.restore();
      }
    } else {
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
  } // end else (normal levels)
  } // end if (completed)
}

function drawCheckpoints(
  ctx: CanvasRenderingContext2D,
  checkpoints: Checkpoint[],
  theme: LevelTheme,
  time: number
) {
  for (const cp of checkpoints) {
    const poleH = 58;
    const cx = cp.x;
    const baseY = cp.y;
    const topY = baseY - poleH;
    const pulse = cp.activated ? 0.5 + 0.5 * Math.sin(time * 4) : 0;

    // Pole
    ctx.save();
    if (cp.activated) { ctx.shadowColor = theme.groundAccent; ctx.shadowBlur = 16; }
    ctx.fillStyle = cp.activated ? theme.groundAccent : "#374151";
    ctx.fillRect(cx - 2, topY, 4, poleH);
    ctx.shadowBlur = 0;
    // Pole top cap
    ctx.beginPath(); ctx.arc(cx, topY, 4, 0, Math.PI * 2);
    ctx.fillStyle = cp.activated ? theme.groundAccent : "#6b7280"; ctx.fill();
    ctx.restore();

    // Flag — bezier wave
    const wave = cp.activated ? Math.sin(time * 5) * 4 : 0;
    const flagW = 26, flagH = 17;
    ctx.save();
    if (cp.activated) { ctx.shadowColor = theme.groundAccent; ctx.shadowBlur = 10; }
    ctx.fillStyle = cp.activated ? theme.cardAccent : "#4b5563";
    ctx.beginPath();
    ctx.moveTo(cx + 2, topY);
    ctx.bezierCurveTo(cx + flagW * 0.5 + wave, topY + flagH * 0.28, cx + flagW + wave * 0.5, topY + flagH * 0.5 + wave * 0.5, cx + flagW * 0.85, topY + flagH);
    ctx.bezierCurveTo(cx + flagW * 0.5, topY + flagH * 0.72 + wave * 0.8, cx + flagW * 0.3 + wave * 0.6, topY + flagH * 0.55, cx + 2, topY + flagH);
    ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0;
    if (cp.activated) {
      ctx.font = "bold 7px sans-serif";
      ctx.fillStyle = "rgba(0,0,0,0.65)";
      ctx.textAlign = "center";
      ctx.fillText("CP", cx + flagW * 0.5 + wave * 0.3, topY + flagH * 0.64);
      ctx.textAlign = "left";
    }
    ctx.restore();

    // Base orb + pulse ring
    ctx.save();
    if (cp.activated) {
      ctx.shadowColor = theme.groundAccent;
      ctx.shadowBlur = 8 + pulse * 10;
      ctx.strokeStyle = `${theme.groundAccent}${Math.round((0.35 + pulse * 0.30) * 255).toString(16).padStart(2, "0")}`;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cx, baseY, 8 + pulse * 6, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(cx, baseY, 6, 0, Math.PI * 2);
    ctx.fillStyle = cp.activated ? theme.groundAccent : "#6b7280"; ctx.fill();
    ctx.shadowBlur = 0;
    ctx.restore();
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
  const { x, y, radius: r, velX, velY, color } = proj;
  const angle = Math.atan2(velY, velX);
  const speed = Math.sqrt(velX * velX + velY * velY);
  const stretch = Math.min(2.5, speed / 140);
  const flicker = 0.9 + 0.1 * Math.sin(time * 22 + proj.id * 3.1);

  // Theme-derived colors: mid tone from platColor, dark tone darkened
  const mid = color ?? "#e879f9";
  const dark = color ?? "#7c3aed";
  const glow = color ?? "#c4b5fd";

  // For lava (red) build a red-orange feel; for gold build a warm yellow feel
  let stop1 = mid, stop2 = dark, stop3 = `rgba(60,0,120,0)`;
  if (color === "#f87171") {
    stop1 = "#ff8800"; stop2 = "#cc2200"; stop3 = "rgba(100,0,0,0)";
  } else if (color === "#fbbf24") {
    stop1 = "#ffe066"; stop2 = "#d97706"; stop3 = "rgba(80,40,0,0)";
  }

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  ctx.shadowColor = glow;
  ctx.shadowBlur = 18 * flicker;

  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.6);
  grad.addColorStop(0, "#ffffff");
  grad.addColorStop(0.25, stop1);
  grad.addColorStop(0.6, stop2);
  grad.addColorStop(1, stop3);

  ctx.save();
  ctx.scale(1 + stretch, 1);
  ctx.beginPath();
  ctx.arc(0, 0, r * flicker, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();

  ctx.beginPath();
  ctx.arc(0, 0, r * 0.28 * flicker, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.95)";
  ctx.fill();

  ctx.restore();
}

function drawFlyingEnemy(ctx: CanvasRenderingContext2D, e: Enemy, time: number, theme: LevelTheme, levelId: number) {
  if (e.chasing)  { drawChaserEnemy(ctx, e, time); return; }
  if (e.bombing)  { drawBomberEnemy(ctx, e, time); return; }
  if (levelId === 5) { drawEagleEnemy(ctx, e, time); return; }
  if (levelId === 4) { drawFireBatEnemy(ctx, e, time); return; }
  drawOrbEnemy(ctx, e, time, theme);
}

// ── Abyss chaser: crimson tracking eye ────────────────────────────────────────
function drawChaserEnemy(ctx: CanvasRenderingContext2D, e: Enemy, time: number) {
  const { x, y, width: w, height: h, id, shootTimer, shootInterval } = e;
  const cx = x + w / 2, cy = y + h / 2;
  const pulse = Math.sin(time * 4.5 + id * 0.9);
  const bob   = Math.sin(time * 3.2 + id * 1.3) * 3;
  const acy   = cy + bob;

  // Charge ring (flares orange before firing)
  if (shootInterval != null && shootTimer != null) {
    const charge = 1 - Math.max(0, Math.min(1, shootTimer / shootInterval));
    ctx.save();
    ctx.globalAlpha = 0.18 + charge * 0.52;
    ctx.shadowColor = "#f97316"; ctx.shadowBlur = 14 + charge * 22;
    ctx.beginPath(); ctx.arc(cx, acy, w * 0.55 + charge * w * 0.35, 0, Math.PI * 2);
    ctx.strokeStyle = "#f97316"; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }

  // Body — blood-red sphere
  ctx.save();
  ctx.shadowColor = "#ef4444"; ctx.shadowBlur = 14 + pulse * 6;
  const bg = ctx.createRadialGradient(cx - w * 0.2, acy - h * 0.2, w * 0.04, cx, acy, w * 0.5);
  bg.addColorStop(0, "#fca5a5"); bg.addColorStop(0.3, "#ef4444");
  bg.addColorStop(0.7, "#7f1d1d"); bg.addColorStop(1, "#2d0000");
  ctx.beginPath(); ctx.arc(cx, acy, w * 0.48, 0, Math.PI * 2);
  ctx.fillStyle = bg; ctx.fill(); ctx.restore();

  // Spinning tracking reticle spikes
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2 + time * 1.8;
    const r0 = w * 0.48, r1 = r0 + 8 + pulse * 3;
    ctx.save();
    ctx.strokeStyle = `rgba(252,165,165,${0.5 + 0.3 * Math.sin(time * 3 + i)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * r0, acy + Math.sin(ang) * r0);
    ctx.lineTo(cx + Math.cos(ang) * r1, acy + Math.sin(ang) * r1);
    ctx.stroke(); ctx.restore();
  }

  // Iris rings
  ctx.save();
  ctx.strokeStyle = "rgba(252,165,165,0.32)"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(cx, acy, w * 0.32, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, acy, w * 0.18, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();

  // Glowing pupil
  ctx.save();
  ctx.shadowColor = "#ff2020"; ctx.shadowBlur = 10;
  const pg = ctx.createRadialGradient(cx, acy, 0, cx, acy, w * 0.13);
  pg.addColorStop(0, "#ffffff"); pg.addColorStop(0.4, "#ef4444"); pg.addColorStop(1, "#7f1d1d");
  ctx.beginPath(); ctx.arc(cx, acy, w * 0.14, 0, Math.PI * 2);
  ctx.fillStyle = pg; ctx.fill(); ctx.restore();
}

// ── Void Reaper boss ──────────────────────────────────────────────────────────
// Grim Reaper made of pure abyss. Hooded, smoky purple-black robes, two
// glowing white eyes in the hood's void, long curved scythe in right hand.
// cx = world x of boss centre, groundY = world y of his feet.
function drawVoidReaper(ctx: CanvasRenderingContext2D, time: number, cx: number, groundY: number) {
  const H = 210;                       // total height of figure
  const W = 130;                       // width of robe at base
  const bob = Math.sin(time * 1.1) * 4;
  const feetY = groundY + bob;
  const topY = feetY - H;              // top of hood
  const headCy = topY + 38;            // centre of head/hood
  const bodyCy = topY + H * 0.55;      // centre of torso

  // ── Aura: pulsing dark-void halo (black with a bit of purple) ──────────────
  ctx.save();
  const auraR = 155 + Math.sin(time * 1.6) * 12;
  const aura = ctx.createRadialGradient(cx, bodyCy, 18, cx, bodyCy, auraR);
  aura.addColorStop(0,    "rgba(55,18,90,0.60)");
  aura.addColorStop(0.40, "rgba(22,6,42,0.45)");
  aura.addColorStop(0.75, "rgba(6,2,16,0.28)");
  aura.addColorStop(1,    "rgba(0,0,0,0)");
  ctx.fillStyle = aura;
  ctx.beginPath(); ctx.arc(cx, bodyCy, auraR, 0, Math.PI * 2); ctx.fill();
  // Inner near-black core that swallows nearby light
  const coreAura = ctx.createRadialGradient(cx, bodyCy, 0, cx, bodyCy, 60);
  coreAura.addColorStop(0,   "rgba(0,0,0,0.55)");
  coreAura.addColorStop(0.6, "rgba(15,4,30,0.30)");
  coreAura.addColorStop(1,   "rgba(0,0,0,0)");
  ctx.fillStyle = coreAura;
  ctx.beginPath(); ctx.arc(cx, bodyCy, 60, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // ── Rising smoke wisps from his base ───────────────────────────────────────
  for (let i = 0; i < 7; i++) {
    const phase = (time * 0.6 + i * 0.42) % 1;
    const wx = cx + Math.sin(time * 0.8 + i * 1.7) * 35 + (i - 3) * 8;
    const wy = feetY - phase * 140;
    const wr = 6 + phase * 14;
    const a  = (1 - phase) * 0.32;
    ctx.save();
    ctx.fillStyle = `rgba(30,8,55,${a * 1.4})`;
    ctx.shadowColor = "#3b0764"; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.arc(wx, wy, wr, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // ── Robe (tattered cloak — wide trapezoid with rough hem) ──────────────────
  ctx.save();
  ctx.shadowColor = "#1a0033"; ctx.shadowBlur = 24;
  const robeGrad = ctx.createLinearGradient(cx, topY + 30, cx, feetY);
  robeGrad.addColorStop(0,    "#1a0033");
  robeGrad.addColorStop(0.4,  "#0a0015");
  robeGrad.addColorStop(0.85, "#03000a");
  robeGrad.addColorStop(1,    "#000000");
  ctx.fillStyle = robeGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 28, topY + 30);                  // left shoulder
  ctx.quadraticCurveTo(cx - 55, topY + 70, cx - 60, topY + 130);
  ctx.lineTo(cx - W / 2, feetY - 4);               // left hem
  // Tattered hem
  const tatters = 9;
  for (let i = 0; i <= tatters; i++) {
    const tx = cx - W / 2 + (i / tatters) * W;
    const ty = feetY - 2 + Math.sin(time * 2.2 + i * 1.3) * 3 + (i % 2 === 0 ? 6 : 0);
    ctx.lineTo(tx, ty);
  }
  ctx.lineTo(cx + W / 2, feetY - 4);               // right hem
  ctx.quadraticCurveTo(cx + 55, topY + 70, cx + 28, topY + 30);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Cloak inner shadow (vertical seam down the middle)
  ctx.save();
  ctx.strokeStyle = "rgba(0,0,0,0.6)"; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(cx, topY + 50); ctx.lineTo(cx, feetY - 10); ctx.stroke();
  ctx.restore();

  // ── Hood (dome over head, hollow black void inside) ────────────────────────
  ctx.save();
  ctx.shadowColor = "#7c3aed"; ctx.shadowBlur = 18;
  ctx.fillStyle = "#05000d";
  ctx.beginPath();
  ctx.moveTo(cx - 42, topY + 50);
  ctx.quadraticCurveTo(cx - 48, topY - 6, cx, topY - 2);
  ctx.quadraticCurveTo(cx + 48, topY - 6, cx + 42, topY + 50);
  ctx.lineTo(cx + 28, topY + 50);
  ctx.quadraticCurveTo(cx, topY + 60, cx - 28, topY + 50);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Hollow void inside hood
  ctx.save();
  const voidGrad = ctx.createRadialGradient(cx, headCy + 4, 2, cx, headCy + 4, 32);
  voidGrad.addColorStop(0, "#000000");
  voidGrad.addColorStop(0.6, "#02000a");
  voidGrad.addColorStop(1, "#0a0015");
  ctx.fillStyle = voidGrad;
  ctx.beginPath(); ctx.ellipse(cx, headCy + 4, 30, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // ── Eyes — narrow angry slits glaring from beneath the hood ───────────────
  const eyeY = headCy + 2;
  const eyeFlicker = 0.88 + 0.12 * Math.sin(time * 6.3);
  // Occasional sharp twitch for unsettling menace
  const twitchActive = ((time * 0.27) % 1) > 0.94;
  const intensity = eyeFlicker * (twitchActive ? 1.55 : 1);

  for (const side of [-1, 1] as const) {
    const ex = cx + side * 12;
    // Outer halo — soft icy glow spilling from the slit
    ctx.save();
    ctx.shadowColor = "#bae6fd"; ctx.shadowBlur = 22 * intensity;
    ctx.fillStyle = `rgba(186,230,253,${0.16 * intensity})`;
    ctx.beginPath(); ctx.arc(ex, eyeY, 11, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // Angry slit — narrow capsule tilted so outer edge points DOWN (angry glare)
    ctx.save();
    ctx.translate(ex, eyeY);
    ctx.rotate(side * 0.24);
    ctx.shadowColor = "#ffffff"; ctx.shadowBlur = 14 * intensity;
    const slitGrad = ctx.createLinearGradient(-9, 0, 9, 0);
    slitGrad.addColorStop(0,    "rgba(125,211,252,0.55)");
    slitGrad.addColorStop(0.5,  "#ffffff");
    slitGrad.addColorStop(1,    "rgba(125,211,252,0.55)");
    ctx.fillStyle = slitGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 1.6 + 0.7 * intensity, 0, 0, Math.PI * 2);
    ctx.fill();
    // Hot pinpoint pupil — the bit that's actually staring at you
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(0, 0, 1.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Heavy hooded brow — peaked in the middle, sweeps down over the outer
  // corners of the eyes. Drawn AFTER the slits so it lids them slightly,
  // giving the passive-aggressive "I'm watching you and judging" look.
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.92)";
  ctx.beginPath();
  ctx.moveTo(cx - 26, eyeY - 1);                              // outer left, lid edge
  ctx.quadraticCurveTo(cx - 12, eyeY - 10, cx, eyeY - 11);    // up to peak
  ctx.quadraticCurveTo(cx + 12, eyeY - 10, cx + 26, eyeY - 1);// down to outer right
  ctx.lineTo(cx + 26, eyeY - 7);
  ctx.quadraticCurveTo(cx, eyeY - 16, cx - 26, eyeY - 7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Slim trailing tear-streaks of light dripping below each eye
  for (const side of [-1, 1] as const) {
    const ex = cx + side * 12;
    ctx.save();
    ctx.shadowColor = "#bae6fd"; ctx.shadowBlur = 8;
    const trail = ctx.createLinearGradient(ex, eyeY + 3, ex, eyeY + 18);
    trail.addColorStop(0, `rgba(186,230,253,${0.55 * intensity})`);
    trail.addColorStop(1, "rgba(186,230,253,0)");
    ctx.fillStyle = trail;
    ctx.fillRect(ex - 0.7, eyeY + 3, 1.4, 15);
    ctx.restore();
  }

  // ── Drifting embers/sparks rising around him ───────────────────────────────
  for (let i = 0; i < 5; i++) {
    const phase = (time * 0.45 + i * 0.31) % 1;
    const ex = cx + Math.sin(time * 1.1 + i * 2) * 70;
    const ey = feetY - phase * 200;
    const ea = (1 - phase) * 0.7;
    ctx.save();
    ctx.fillStyle = `rgba(232,121,249,${ea})`;
    ctx.shadowColor = "#e879f9"; ctx.shadowBlur = 8;
    ctx.beginPath(); ctx.arc(ex, ey, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

// ── Abyss bomber: toxic void jellyfish ────────────────────────────────────────
function drawBomberEnemy(ctx: CanvasRenderingContext2D, e: Enemy, time: number) {
  const { x, y, width: w, height: h, id, shootTimer, shootInterval } = e;
  const cx = x + w / 2, cy = y + h / 2;
  const bob   = Math.sin(time * 1.8 + id * 0.7) * 5;
  const pulse = Math.sin(time * 2.5 + id);
  const acy   = cy + bob;

  // Hanging tentacles (suggest dropping bombs)
  for (let i = 0; i < 5; i++) {
    const tx      = cx + (i / 4 - 0.5) * w * 0.78;
    const tenLen  = 12 + Math.sin(time * 2 + i * 0.8 + id) * 5;
    const sway    = Math.sin(time * 1.4 + i) * 5;
    ctx.save();
    ctx.strokeStyle = `rgba(52,211,153,${0.38 + 0.28 * Math.sin(time * 1.5 + i)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tx, acy + h * 0.35);
    ctx.quadraticCurveTo(tx + sway, acy + h * 0.35 + tenLen * 0.55, tx + sway * 0.4, acy + h * 0.35 + tenLen);
    ctx.stroke(); ctx.restore();
  }

  // Bomb-drop charge glow beneath bell
  if (shootInterval != null && shootTimer != null) {
    const charge = 1 - Math.max(0, Math.min(1, shootTimer / shootInterval));
    ctx.save();
    ctx.globalAlpha = 0.15 + charge * 0.55;
    ctx.shadowColor = "#34d399"; ctx.shadowBlur = 10 + charge * 18;
    ctx.beginPath();
    ctx.ellipse(cx, acy + h * 0.38, w * 0.28 + charge * w * 0.22, 5 + charge * 3, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#34d399"; ctx.fill(); ctx.restore();
  }

  // Bell body (dome cap)
  ctx.save();
  ctx.shadowColor = "#34d399"; ctx.shadowBlur = 12 + pulse * 6;
  const dg = ctx.createRadialGradient(cx - w * 0.15, acy - h * 0.2, w * 0.04, cx, acy, w * 0.5);
  dg.addColorStop(0, "#a7f3d0"); dg.addColorStop(0.35, "#34d399");
  dg.addColorStop(0.65, "#065f46"); dg.addColorStop(1, "#011f18");
  ctx.beginPath(); ctx.ellipse(cx, acy, w * 0.48, h * 0.38, 0, Math.PI, 0);
  ctx.fillStyle = dg; ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx, acy, w * 0.48, h * 0.12, 0, 0, Math.PI * 2);
  ctx.fillStyle = dg; ctx.fill();
  ctx.restore();

  // Eye pair
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.shadowColor = "#34d399"; ctx.shadowBlur = 5;
    ctx.beginPath(); ctx.arc(cx + side * w * 0.14, acy - h * 0.08, w * 0.07, 0, Math.PI * 2);
    ctx.fillStyle = "#ecfdf5"; ctx.fill();
    ctx.beginPath(); ctx.arc(cx + side * w * 0.14, acy - h * 0.08, w * 0.04, 0, Math.PI * 2);
    ctx.fillStyle = "#059669"; ctx.fill(); ctx.restore();
  }
}

// ── Level 3/default flying: dark orb with spike crown ─────────────────────────
function drawOrbEnemy(ctx: CanvasRenderingContext2D, e: Enemy, time: number, theme: LevelTheme) {
  const { x, y, width: w, height: h, facingRight, id, shootTimer, shootInterval } = e;
  const cx = x + w / 2, cy = y + h / 2;
  const bob = Math.sin(time * 2.8 + id * 1.7) * 4;
  const actualCy = cy + bob;

  // Shadow
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, y + h + 6 + bob * 0.5, w * 0.38, 4, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(0,0,0,0.22)"; ctx.fill();
  ctx.restore();

  // Charge ring
  if (shootInterval != null && shootTimer != null) {
    const charge = 1 - Math.max(0, Math.min(1, shootTimer / shootInterval));
    const ringR = w * 0.55 + charge * w * 0.4;
    ctx.save();
    ctx.globalAlpha = 0.18 + charge * 0.45;
    ctx.shadowColor = "#e879f9"; ctx.shadowBlur = 20 + charge * 24;
    ctx.beginPath(); ctx.arc(cx, actualCy, ringR, 0, Math.PI * 2);
    ctx.strokeStyle = "#e879f9"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.restore();
  }

  // Body
  ctx.save();
  ctx.shadowColor = theme.platColor; ctx.shadowBlur = 14 + Math.sin(time * 3 + id) * 6;
  const bodyGrad = ctx.createRadialGradient(cx - w * 0.18, actualCy - h * 0.18, w * 0.05, cx, actualCy, w * 0.52);
  bodyGrad.addColorStop(0, "#c4b5fd"); bodyGrad.addColorStop(0.35, "#7c3aed");
  bodyGrad.addColorStop(0.75, "#3b0764"); bodyGrad.addColorStop(1, "#1a0030");
  ctx.beginPath(); ctx.arc(cx, actualCy, w * 0.48, 0, Math.PI * 2);
  ctx.fillStyle = bodyGrad; ctx.fill(); ctx.restore();

  // Wings
  const wingSwing = Math.sin(time * 5 + id * 1.2) * 0.3;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(cx + side * w * 0.46, actualCy); ctx.rotate(side * (0.5 + wingSwing));
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.lineTo(side * w * 0.7, -h * 0.45); ctx.lineTo(side * w * 0.55, h * 0.2); ctx.closePath();
    ctx.fillStyle = `rgba(167,139,250,${0.55 + Math.abs(wingSwing) * 0.4})`;
    ctx.shadowColor = "#a78bfa"; ctx.shadowBlur = 8; ctx.fill(); ctx.restore();
  }

  // Eye + pupil
  const eyeOffX = facingRight ? w * 0.1 : -w * 0.1;
  ctx.beginPath(); ctx.arc(cx + eyeOffX, actualCy - h * 0.05, w * 0.16, 0, Math.PI * 2);
  ctx.fillStyle = "#fff"; ctx.fill();
  ctx.beginPath(); ctx.arc(cx + eyeOffX + (facingRight ? 2 : -2), actualCy - h * 0.05 + 1, w * 0.09, 0, Math.PI * 2);
  ctx.fillStyle = "#e879f9"; ctx.shadowColor = "#e879f9"; ctx.shadowBlur = 6; ctx.fill(); ctx.shadowBlur = 0;

  // Spike crown
  for (let i = 0; i < 5; i++) {
    const ang = -Math.PI * 0.8 + (i / 4) * Math.PI * 0.6;
    const sx = cx + Math.cos(ang) * w * 0.5, sy = actualCy + Math.sin(ang) * w * 0.5;
    const tipX = cx + Math.cos(ang) * (w * 0.5 + 8 + Math.sin(time * 4 + i) * 2);
    const tipY = actualCy + Math.sin(ang) * (w * 0.5 + 8 + Math.sin(time * 4 + i) * 2);
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(tipX, tipY);
    ctx.strokeStyle = `rgba(196,165,250,${0.7 + 0.3 * Math.sin(time * 3 + i)})`; ctx.lineWidth = 2; ctx.stroke();
  }
}

// ── Level 5 flying: golden storm eagle ────────────────────────────────────────
function drawEagleEnemy(ctx: CanvasRenderingContext2D, e: Enemy, time: number) {
  const { x, y, width: w, height: h, facingRight, id, shootTimer, shootInterval } = e;
  const cx = x + w / 2, cy = y + h / 2;
  const bob = Math.sin(time * 2.2 + id * 1.4) * 3;
  const actualCy = cy + bob;
  const dir = facingRight ? 1 : -1;

  // Shadow
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, y + h + 5 + bob * 0.4, w * 0.35, 3.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(0,0,0,0.20)"; ctx.fill(); ctx.restore();

  // Charge ring (gold)
  if (shootInterval != null && shootTimer != null) {
    const charge = 1 - Math.max(0, Math.min(1, shootTimer / shootInterval));
    ctx.save();
    ctx.globalAlpha = 0.15 + charge * 0.5;
    ctx.shadowColor = "#fbbf24"; ctx.shadowBlur = 18 + charge * 20;
    ctx.beginPath(); ctx.arc(cx, actualCy, w * 0.55 + charge * w * 0.38, 0, Math.PI * 2);
    ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
  }

  // Wings — large angular feathered triangles
  const wingFlap = Math.sin(time * 6 + id * 1.3);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(cx + side * w * 0.42, actualCy - h * 0.05);
    const tilt = side * (0.42 + wingFlap * 0.28);
    ctx.rotate(tilt);
    // Main wing panel
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(side * w * 0.85, -h * 0.55);
    ctx.lineTo(side * w * 0.70, h * 0.15);
    ctx.lineTo(side * w * 0.35, h * 0.22);
    ctx.closePath();
    const wGrad = ctx.createLinearGradient(0, -h * 0.55, side * w * 0.85, h * 0.22);
    wGrad.addColorStop(0, `rgba(251,191,36,${0.85 + Math.abs(wingFlap) * 0.12})`);
    wGrad.addColorStop(0.5, "rgba(180,100,0,0.75)");
    wGrad.addColorStop(1, "rgba(80,30,0,0.40)");
    ctx.fillStyle = wGrad;
    ctx.shadowColor = "#fbbf24"; ctx.shadowBlur = 10;
    ctx.fill();
    // Feather quill lines
    ctx.strokeStyle = "rgba(255,220,80,0.45)"; ctx.lineWidth = 1;
    for (let f = 0; f < 4; f++) {
      const t = (f + 1) / 5;
      ctx.beginPath();
      ctx.moveTo(side * w * 0.85 * t, -h * 0.55 * t);
      ctx.lineTo(side * w * (0.85 * t + 0.12), h * 0.15 * t + 5);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Body — golden orb
  ctx.save();
  ctx.shadowColor = "#f59e0b"; ctx.shadowBlur = 16 + Math.sin(time * 2.5 + id) * 5;
  const bodyGrad = ctx.createRadialGradient(cx - w * 0.15, actualCy - h * 0.15, w * 0.05, cx, actualCy, w * 0.46);
  bodyGrad.addColorStop(0, "#fef3c7");
  bodyGrad.addColorStop(0.3, "#fbbf24");
  bodyGrad.addColorStop(0.65, "#b45309");
  bodyGrad.addColorStop(1, "#451a03");
  ctx.beginPath(); ctx.arc(cx, actualCy, w * 0.44, 0, Math.PI * 2);
  ctx.fillStyle = bodyGrad; ctx.fill(); ctx.restore();

  // Beak
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx + dir * w * 0.42, actualCy + h * 0.04);
  ctx.lineTo(cx + dir * w * 0.68, actualCy + h * 0.10);
  ctx.lineTo(cx + dir * w * 0.42, actualCy + h * 0.18);
  ctx.closePath();
  ctx.fillStyle = "#f59e0b"; ctx.shadowColor = "#fbbf24"; ctx.shadowBlur = 4; ctx.fill(); ctx.restore();

  // Eyes
  const eyeX = cx + dir * w * 0.15;
  ctx.beginPath(); ctx.arc(eyeX, actualCy - h * 0.08, w * 0.13, 0, Math.PI * 2);
  ctx.fillStyle = "#fff"; ctx.fill();
  ctx.beginPath(); ctx.arc(eyeX + dir * 1.5, actualCy - h * 0.08 + 1, w * 0.07, 0, Math.PI * 2);
  ctx.fillStyle = "#78350f"; ctx.fill();
  // Fierce brow
  ctx.beginPath();
  ctx.moveTo(eyeX - dir * w * 0.12, actualCy - h * 0.20);
  ctx.lineTo(eyeX + dir * w * 0.10, actualCy - h * 0.14);
  ctx.strokeStyle = "#92400e"; ctx.lineWidth = 2; ctx.stroke();

  // Talons
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + side * w * 0.15, actualCy + h * 0.42);
    ctx.lineTo(cx + side * w * 0.22, actualCy + h * 0.56);
    ctx.lineTo(cx + side * w * 0.30, actualCy + h * 0.44);
    ctx.strokeStyle = "rgba(120,53,15,0.8)"; ctx.lineWidth = 2; ctx.stroke();
  }
}

// ── Level 4 flying: fire bat / lava demon ─────────────────────────────────────
function drawFireBatEnemy(ctx: CanvasRenderingContext2D, e: Enemy, time: number) {
  const { x, y, width: w, height: h, facingRight, id, shootTimer, shootInterval } = e;
  const cx = x + w / 2, cy = y + h / 2;
  const bob = Math.sin(time * 3.2 + id * 1.9) * 3.5;
  const actualCy = cy + bob;
  const dir = facingRight ? 1 : -1;
  const wingFlap = Math.sin(time * 7 + id * 1.5);

  // Shadow
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, y + h + 5 + bob * 0.4, w * 0.34, 3.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(80,0,0,0.22)"; ctx.fill(); ctx.restore();

  // Charge ring (red/orange)
  if (shootInterval != null && shootTimer != null) {
    const charge = 1 - Math.max(0, Math.min(1, shootTimer / shootInterval));
    ctx.save();
    ctx.globalAlpha = 0.18 + charge * 0.48;
    ctx.shadowColor = "#ff6000"; ctx.shadowBlur = 18 + charge * 22;
    ctx.beginPath(); ctx.arc(cx, actualCy, w * 0.55 + charge * w * 0.42, 0, Math.PI * 2);
    ctx.strokeStyle = "#ff6000"; ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore();
  }

  // Bat wings — leathery, dark red with membrane details
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(cx + side * w * 0.40, actualCy);
    const tilt = side * (0.55 + wingFlap * 0.35);
    ctx.rotate(tilt);
    // Outer wing panel
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(side * w * 0.95, -h * 0.50);
    ctx.lineTo(side * w * 1.00, h * 0.05);
    ctx.lineTo(side * w * 0.72, h * 0.28);
    ctx.lineTo(side * w * 0.38, h * 0.20);
    ctx.closePath();
    const wGrad = ctx.createLinearGradient(0, -h * 0.50, side * w * 0.95, h * 0.28);
    wGrad.addColorStop(0, `rgba(185,28,28,${0.80 + Math.abs(wingFlap) * 0.15})`);
    wGrad.addColorStop(0.4, "rgba(120,10,10,0.70)");
    wGrad.addColorStop(1, "rgba(50,0,0,0.35)");
    ctx.fillStyle = wGrad;
    ctx.shadowColor = "#dc2626"; ctx.shadowBlur = 8; ctx.fill();
    // Wing membrane vein lines
    ctx.strokeStyle = "rgba(239,68,68,0.30)"; ctx.lineWidth = 0.8;
    for (let v = 1; v <= 3; v++) {
      const t = v / 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(side * w * 0.95 * t, -h * 0.50 * t);
      ctx.stroke();
    }
    // Wing claw tip
    ctx.beginPath();
    ctx.arc(side * w * 0.95, -h * 0.50, 3, 0, Math.PI * 2);
    ctx.fillStyle = "#7f1d1d"; ctx.fill();
    ctx.restore();
  }

  // Body — fiery orb
  ctx.save();
  ctx.shadowColor = "#dc2626"; ctx.shadowBlur = 16 + Math.sin(time * 3.5 + id) * 6;
  const bodyGrad = ctx.createRadialGradient(cx - w * 0.14, actualCy - h * 0.14, w * 0.04, cx, actualCy, w * 0.50);
  bodyGrad.addColorStop(0, "#fef9c3");
  bodyGrad.addColorStop(0.22, "#fb923c");
  bodyGrad.addColorStop(0.55, "#be123c");
  bodyGrad.addColorStop(1, "#450a0a");
  ctx.beginPath(); ctx.arc(cx, actualCy, w * 0.46, 0, Math.PI * 2);
  ctx.fillStyle = bodyGrad; ctx.fill(); ctx.restore();

  // Flame wisps around body
  for (let f = 0; f < 4; f++) {
    const ang = (f / 4) * Math.PI * 2 + time * 2.5 + id;
    const fr = w * 0.48 + 3;
    const fx = cx + Math.cos(ang) * fr;
    const fy = actualCy + Math.sin(ang) * fr;
    const flicker = 0.4 + 0.4 * Math.abs(Math.sin(time * 9 + f * 2.3));
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx + Math.cos(ang) * 5, fy + Math.sin(ang) * 5 - 4);
    ctx.lineTo(fx + Math.cos(ang + 0.3) * 3, fy + Math.sin(ang + 0.3) * 3);
    ctx.closePath();
    ctx.fillStyle = `rgba(251,146,60,${flicker * 0.7})`; ctx.fill();
  }

  // Fangs
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + side * w * 0.14, actualCy + h * 0.32);
    ctx.lineTo(cx + side * w * 0.12, actualCy + h * 0.46);
    ctx.lineTo(cx + side * w * 0.20, actualCy + h * 0.33);
    ctx.closePath();
    ctx.fillStyle = "#fef3c7"; ctx.fill();
  }

  // Eyes — glowing orange
  const eyeOff = w * 0.16, eyeY = actualCy - h * 0.10;
  for (const side of [-1, 1]) {
    const ex = cx + side * eyeOff + dir * 1.5;
    ctx.beginPath(); ctx.arc(ex, eyeY, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#fff7ed"; ctx.shadowBlur = 0; ctx.fill();
    ctx.beginPath(); ctx.arc(ex + dir * 1.2, eyeY + 1, 3, 0, Math.PI * 2);
    ctx.fillStyle = "#ea580c"; ctx.shadowColor = "#ff6000"; ctx.shadowBlur = 6; ctx.fill();
    // Angry brow
    ctx.beginPath();
    ctx.moveTo(ex - side * 5.5, eyeY - 7);
    ctx.lineTo(ex + side * 2.5, eyeY - 4);
    ctx.strokeStyle = "#7f1d1d"; ctx.lineWidth = 2; ctx.shadowBlur = 0; ctx.stroke();
  }

  // Horns
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + side * w * 0.25, actualCy - h * 0.38);
    ctx.lineTo(cx + side * w * 0.38, actualCy - h * 0.58);
    ctx.lineTo(cx + side * w * 0.18, actualCy - h * 0.36);
    ctx.closePath();
    ctx.fillStyle = "#7f1d1d"; ctx.fill();
  }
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

function drawEnemy(ctx: CanvasRenderingContext2D, e: Enemy, time: number, _theme: LevelTheme, levelId: number) {
  switch (levelId) {
    case 2: drawFrostEnemy(ctx, e, time); break;
    case 3: drawWraithEnemy(ctx, e, time); break;
    case 4: drawFireImpEnemy(ctx, e, time); break;
    case 6: drawGlitchEnemy(ctx, e, time); break;
    default: drawSlimeEnemy(ctx, e, time); break; // Level 1 + fallback
  }
}

// ── Level 1: Wobbly green slime ───────────────────────────────────────────────
function drawSlimeEnemy(ctx: CanvasRenderingContext2D, e: Enemy, time: number) {
  const { x, y, width: w, height: h, facingRight, id } = e;
  const cx = x + w / 2, cy = y + h / 2;
  const squish = Math.sin(time * 5 + id * 1.4);
  const scaleX = 1 + squish * 0.06, scaleY = 1 - squish * 0.06;
  const dir = facingRight ? 1 : -1;

  // Shadow
  ctx.beginPath();
  ctx.ellipse(cx, y + h + 3, w * 0.42 * scaleX, 4, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(0,0,0,0.28)"; ctx.fill();

  // Body
  ctx.save();
  ctx.translate(cx, cy); ctx.scale(scaleX, scaleY);
  ctx.shadowColor = "#4ade80"; ctx.shadowBlur = 10 + squish * 4;
  const g = ctx.createRadialGradient(-w * 0.15, -h * 0.15, w * 0.04, 0, 0, w * 0.55);
  g.addColorStop(0, "#bbf7d0"); g.addColorStop(0.35, "#4ade80");
  g.addColorStop(0.70, "#16a34a"); g.addColorStop(1, "#052e16");
  ctx.beginPath(); ctx.ellipse(0, 0, w * 0.50, h * 0.46, 0, 0, Math.PI * 2);
  ctx.fillStyle = g; ctx.fill(); ctx.restore();

  // Antennae blobs on top
  for (const side of [-1, 1]) {
    const ax = cx + side * w * 0.22;
    const ay = cy - h * 0.38 - 6;
    ctx.beginPath();
    ctx.moveTo(ax, cy - h * 0.38);
    ctx.quadraticCurveTo(ax + side * 5, ay - 6, ax + side * 3, ay - 14);
    ctx.strokeStyle = "#15803d"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(ax + side * 3, ay - 16, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#86efac"; ctx.shadowColor = "#4ade80"; ctx.shadowBlur = 6; ctx.fill();
  }

  // Eyes
  const eyeOff = w * 0.16, eyeY = cy - h * 0.10;
  for (const side of [-1, 1]) {
    const ex = cx + side * eyeOff;
    ctx.beginPath(); ctx.arc(ex, eyeY, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = "#fff"; ctx.shadowBlur = 0; ctx.fill();
    ctx.beginPath(); ctx.arc(ex + dir * 1.5, eyeY + 1, 3, 0, Math.PI * 2);
    ctx.fillStyle = "#052e16"; ctx.fill();
    // Highlight dot
    ctx.beginPath(); ctx.arc(ex + dir * 0.5 - 1, eyeY - 1, 1.2, 0, Math.PI * 2);
    ctx.fillStyle = "#fff"; ctx.fill();
  }

  // Smile
  ctx.beginPath();
  ctx.arc(cx + dir * 2, cy + h * 0.08, w * 0.18, 0.15, Math.PI - 0.15);
  ctx.strokeStyle = "#052e16"; ctx.lineWidth = 2; ctx.stroke();

  // Rim
  ctx.save(); ctx.translate(cx, cy); ctx.scale(scaleX, scaleY);
  ctx.beginPath(); ctx.ellipse(0, 0, w * 0.50, h * 0.46, 0, 0, Math.PI * 2);
  ctx.strokeStyle = "#15803d"; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore();
}

// ── Level 2: Frost / ice chunk creature ───────────────────────────────────────
function drawFrostEnemy(ctx: CanvasRenderingContext2D, e: Enemy, time: number) {
  const { x, y, width: w, height: h, facingRight, id } = e;
  const cx = x + w / 2, cy = y + h / 2;
  const bob = Math.sin(time * 4.5 + id * 1.2) * 1.2;
  const dir = facingRight ? 1 : -1;

  // Shadow
  ctx.beginPath();
  ctx.ellipse(cx, y + h + 3, w * 0.40, 4, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(0,40,80,0.28)"; ctx.fill();

  // Frost aura
  ctx.save();
  ctx.shadowColor = "#38bdf8"; ctx.shadowBlur = 14 + Math.sin(time * 2.2 + id) * 4;
  const g = ctx.createRadialGradient(cx - w * 0.16, cy - h * 0.16 + bob, w * 0.04, cx, cy + bob, w * 0.56);
  g.addColorStop(0, "#e0f2fe"); g.addColorStop(0.28, "#7dd3fc");
  g.addColorStop(0.60, "#0284c7"); g.addColorStop(1, "#0c4a6e");
  ctx.beginPath(); ctx.ellipse(cx, cy + bob, w * 0.50, h * 0.47, 0, 0, Math.PI * 2);
  ctx.fillStyle = g; ctx.fill(); ctx.restore();

  // Icicle crown (3 spikes)
  const icicleOffsets = [-w * 0.24, 0, w * 0.24];
  for (let i = 0; i < 3; i++) {
    const ix = cx + icicleOffsets[i];
    const iy = cy + bob - h * 0.38;
    const ih = 10 + (i === 1 ? 5 : 0);
    const iciGrad = ctx.createLinearGradient(ix, iy - ih, ix, iy);
    iciGrad.addColorStop(0, "#ffffff"); iciGrad.addColorStop(1, "#7dd3fc");
    ctx.beginPath();
    ctx.moveTo(ix - 4, iy);
    ctx.lineTo(ix, iy - ih);
    ctx.lineTo(ix + 4, iy);
    ctx.closePath();
    ctx.fillStyle = iciGrad; ctx.shadowColor = "#bae6fd"; ctx.shadowBlur = 5; ctx.fill();
  }

  // Eyes (cold, squinting)
  const eyeOff = w * 0.17, eyeY = cy + bob - h * 0.08;
  for (const side of [-1, 1]) {
    const ex = cx + side * eyeOff;
    ctx.beginPath(); ctx.arc(ex, eyeY, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#e0f2fe"; ctx.shadowBlur = 0; ctx.fill();
    ctx.beginPath(); ctx.arc(ex + dir * 1.2, eyeY + 1, 2.8, 0, Math.PI * 2);
    ctx.fillStyle = "#0c4a6e"; ctx.fill();
    // Scowl brow (thick line angled inward)
    ctx.beginPath();
    ctx.moveTo(ex - side * 5.5, eyeY - 6.5);
    ctx.lineTo(ex + side * 2.5, eyeY - 4.5);
    ctx.strokeStyle = "#0284c7"; ctx.lineWidth = 2.2; ctx.stroke();
  }

  // Frost crack lines on body
  ctx.save(); ctx.globalAlpha = 0.30;
  ctx.strokeStyle = "#bae6fd"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(cx - 4, cy + bob - 8); ctx.lineTo(cx + 2, cy + bob + 4); ctx.lineTo(cx + 8, cy + bob + 1); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - 10, cy + bob + 2); ctx.lineTo(cx - 4, cy + bob + 8); ctx.stroke();
  ctx.restore();

  // Rim
  ctx.beginPath(); ctx.ellipse(cx, cy + bob, w * 0.50, h * 0.47, 0, 0, Math.PI * 2);
  ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 1.5; ctx.stroke();
}

// ── Level 3: Shadow wraith / ghost ────────────────────────────────────────────
function drawWraithEnemy(ctx: CanvasRenderingContext2D, e: Enemy, time: number) {
  const { x, y, width: w, height: h, facingRight, id } = e;
  const cx = x + w / 2, cy = y + h / 2;
  const bob = Math.sin(time * 1.8 + id * 2.1) * 5;
  const dir = facingRight ? 1 : -1;

  // Wispy tail tendrils
  ctx.save(); ctx.globalAlpha = 0.30;
  for (let t = 0; t < 3; t++) {
    const tx = cx + (t - 1) * w * 0.22;
    const waveAmp = 5 + t * 2;
    ctx.beginPath(); ctx.moveTo(tx, cy + bob + h * 0.30);
    for (let seg = 1; seg <= 6; seg++) {
      const sy2 = cy + bob + h * 0.30 + seg * 7;
      const sx2 = tx + Math.sin(time * 3 + t * 1.4 + seg) * waveAmp;
      ctx.lineTo(sx2, sy2);
    }
    ctx.strokeStyle = "#7c3aed"; ctx.lineWidth = 3 - t * 0.5; ctx.stroke();
  }
  ctx.restore();

  // Body glow
  ctx.save();
  ctx.shadowColor = "#7c3aed"; ctx.shadowBlur = 18 + Math.sin(time * 2.2 + id) * 6;
  ctx.globalAlpha = 0.82;
  const g = ctx.createRadialGradient(cx - w * 0.14, cy + bob - h * 0.18, w * 0.04, cx, cy + bob, w * 0.52);
  g.addColorStop(0, "#c4b5fd"); g.addColorStop(0.30, "#6d28d9");
  g.addColorStop(0.65, "#2e1065"); g.addColorStop(1, "rgba(10,0,30,0)");
  ctx.beginPath(); ctx.arc(cx, cy + bob, w * 0.48, 0, Math.PI * 2);
  ctx.fillStyle = g; ctx.fill(); ctx.restore();

  // Glowing eyes (no pupils — hollow stare)
  const eyeOff = w * 0.17, eyeY = cy + bob - h * 0.10;
  for (const side of [-1, 1]) {
    const ex = cx + side * eyeOff + dir * 2;
    // Outer glow
    ctx.beginPath(); ctx.arc(ex, eyeY, 6, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(196,165,250,${0.18 + 0.12 * Math.sin(time * 4 + id + side)})`; ctx.fill();
    // Core
    ctx.beginPath(); ctx.arc(ex, eyeY, 4, 0, Math.PI * 2);
    ctx.fillStyle = "#ddd6fe"; ctx.shadowColor = "#c4b5fd"; ctx.shadowBlur = 8; ctx.fill();
    ctx.beginPath(); ctx.arc(ex, eyeY, 2, 0, Math.PI * 2);
    ctx.fillStyle = "#1a0030"; ctx.shadowBlur = 0; ctx.fill();
  }

  // Jagged lower edge
  ctx.save(); ctx.globalAlpha = 0.55;
  ctx.beginPath(); ctx.moveTo(cx - w * 0.46, cy + bob + h * 0.15);
  for (let j = 0; j < 6; j++) {
    const jx = cx - w * 0.46 + j * (w * 0.92 / 5);
    const jy = j % 2 === 0 ? cy + bob + h * 0.28 : cy + bob + h * 0.18;
    ctx.lineTo(jx, jy);
  }
  ctx.lineTo(cx + w * 0.46, cy + bob + h * 0.15);
  ctx.strokeStyle = "#6d28d9"; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}

// ── Level 4: Fire imp ─────────────────────────────────────────────────────────
function drawFireImpEnemy(ctx: CanvasRenderingContext2D, e: Enemy, time: number) {
  const { x, y, width: w, height: h, facingRight, id } = e;
  const cx = x + w / 2, cy = y + h / 2;
  const wobble = Math.sin(time * 7 + id * 1.5) * 1.8;
  const dir = facingRight ? 1 : -1;

  // Shadow
  ctx.beginPath();
  ctx.ellipse(cx, y + h + 3, w * 0.40, 4, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(80,0,0,0.30)"; ctx.fill();

  // Fire aura
  ctx.save();
  ctx.shadowColor = "#ff6000"; ctx.shadowBlur = 18 + Math.sin(time * 4 + id) * 8;
  const g = ctx.createRadialGradient(cx - w * 0.14, cy - h * 0.14 + wobble, w * 0.04, cx, cy + wobble, w * 0.58);
  g.addColorStop(0, "#fef9c3"); g.addColorStop(0.22, "#fb923c");
  g.addColorStop(0.55, "#be123c"); g.addColorStop(1, "#7f1d1d");
  ctx.beginPath(); ctx.ellipse(cx, cy + wobble, w * 0.50, h * 0.47, 0, 0, Math.PI * 2);
  ctx.fillStyle = g; ctx.fill(); ctx.restore();

  // Flame spikes on top (animated)
  const flameColors = ["#fef08a", "#fb923c", "#dc2626"];
  for (let i = 0; i < 3; i++) {
    const fx = cx + (i - 1) * w * 0.26;
    const fy = cy + wobble - h * 0.34;
    const flicker = Math.sin(time * 10 + id * 2 + i * 1.8) * 3;
    const fh = 14 + (i === 1 ? 5 : 0) + flicker;
    for (let f = 0; f < 3; f++) {
      ctx.beginPath();
      ctx.moveTo(fx - 4 + f * 2, fy);
      ctx.bezierCurveTo(fx - 6 + f, fy - fh * 0.5, fx + 2 + f, fy - fh * 0.7, fx, fy - fh);
      ctx.bezierCurveTo(fx - 2 + f, fy - fh * 0.6, fx + 5 - f, fy - fh * 0.3, fx + 4 - f, fy);
      ctx.closePath();
      ctx.fillStyle = flameColors[f];
      ctx.globalAlpha = 0.6 + f * 0.15; ctx.fill(); ctx.globalAlpha = 1;
    }
  }

  // Horns
  for (const side of [-1, 1]) {
    const hx = cx + side * w * 0.30;
    const hy = cy + wobble - h * 0.35;
    ctx.beginPath();
    ctx.moveTo(hx - side * 4, hy + 2);
    ctx.lineTo(hx + side * 8, hy - 12);
    ctx.lineTo(hx + side * 2, hy - 1);
    ctx.closePath();
    ctx.fillStyle = "#7f1d1d"; ctx.fill();
  }

  // Eyes (fierce orange glow)
  const eyeOff = w * 0.17, eyeY = cy + wobble - h * 0.09;
  for (const side of [-1, 1]) {
    const ex = cx + side * eyeOff;
    ctx.beginPath(); ctx.arc(ex, eyeY, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = "#fff7ed"; ctx.fill();
    ctx.beginPath(); ctx.arc(ex + dir * 1.5, eyeY + 1, 3, 0, Math.PI * 2);
    ctx.fillStyle = "#c2410c"; ctx.shadowColor = "#ff6000"; ctx.shadowBlur = 5; ctx.fill();
    // Angry brow (V-shape inward)
    ctx.beginPath();
    ctx.moveTo(ex - side * 6, eyeY - 7);
    ctx.lineTo(ex + side * 3, eyeY - 4);
    ctx.strokeStyle = "#7f1d1d"; ctx.lineWidth = 2.2; ctx.shadowBlur = 0; ctx.stroke();
  }

  // Rim
  ctx.beginPath(); ctx.ellipse(cx, cy + wobble, w * 0.50, h * 0.47, 0, 0, Math.PI * 2);
  ctx.strokeStyle = "#7f1d1d"; ctx.lineWidth = 1.5; ctx.stroke();
}

// ── Level 6 / dimension: glitch entity ────────────────────────────────────────
function drawGlitchEnemy(ctx: CanvasRenderingContext2D, e: Enemy, time: number) {
  const { x, y, width: w, height: h, facingRight, id } = e;
  const cx = x + w / 2, cy = y + h / 2;
  const dir = facingRight ? 1 : -1;
  const glitch = Math.sin(time * 18 + id * 3.7);

  // Shadow
  ctx.beginPath();
  ctx.ellipse(cx, y + h + 3, w * 0.38, 4, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(80,0,80,0.28)"; ctx.fill();

  // Glitch offset fragment copies
  ctx.save();
  for (let g2 = 0; g2 < 3; g2++) {
    const offX = (Math.sin(time * 22 + id + g2 * 1.7) > 0.6) ? (g2 % 2 === 0 ? -8 : 8) : 0;
    const offY = (Math.sin(time * 17 + id + g2 * 2.3) > 0.5) ? (g2 === 1 ? -4 : 3) : 0;
    if (offX === 0 && offY === 0) continue;
    ctx.globalAlpha = 0.28;
    ctx.beginPath(); ctx.ellipse(cx + offX, cy + offY, w * 0.46, h * 0.44, 0, 0, Math.PI * 2);
    ctx.fillStyle = g2 % 2 === 0 ? "#cc00ff" : "#00ffcc"; ctx.fill();
  }
  ctx.globalAlpha = 1; ctx.restore();

  // Body
  ctx.save();
  ctx.shadowColor = "#9333ea"; ctx.shadowBlur = 12 + glitch * 5;
  const bg = ctx.createRadialGradient(cx - w * 0.15, cy - h * 0.15, w * 0.04, cx, cy, w * 0.52);
  bg.addColorStop(0, "#e9d5ff"); bg.addColorStop(0.28, "#7c3aed");
  bg.addColorStop(0.60, "#1a0030"); bg.addColorStop(1, "#0a0010");
  ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.50, h * 0.47, 0, 0, Math.PI * 2);
  ctx.fillStyle = bg; ctx.fill(); ctx.restore();

  // Pixel scan-line tears across body
  ctx.save(); ctx.globalAlpha = 0.35;
  for (let scan = 0; scan < 4; scan++) {
    const scanY = cy - h * 0.30 + scan * h * 0.20;
    if (Math.sin(time * 14 + id + scan * 2.2) > 0.3) {
      const offX2 = (scan % 2 === 0 ? 1 : -1) * 6;
      ctx.fillStyle = scan % 2 === 0 ? "#cc44ff" : "#44ffee";
      ctx.fillRect(cx - w * 0.40 + offX2, scanY, w * 0.80, 3);
    }
  }
  ctx.globalAlpha = 1; ctx.restore();

  // Eyes: red X marks
  const eyeOff = w * 0.17, eyeY = cy - h * 0.09;
  for (const side of [-1, 1]) {
    const ex = cx + side * eyeOff + dir * 1.5;
    ctx.save();
    ctx.translate(ex, eyeY);
    ctx.strokeStyle = "#ff2244"; ctx.lineWidth = 2.5;
    ctx.shadowColor = "#ff0000"; ctx.shadowBlur = 6;
    ctx.beginPath(); ctx.moveTo(-4, -4); ctx.lineTo(4, 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, -4); ctx.lineTo(-4, 4); ctx.stroke();
    ctx.restore();
  }

  // Corrupted rim
  ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.50, h * 0.47, 0, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(${glitch > 0 ? "204,0,255" : "0,255,204"},0.55)`; ctx.lineWidth = 1.5; ctx.stroke();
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
  const cy2 = y - 44;
  const shakeX = glitchTimer > 0 ? (Math.random() - 0.5) * 10 * (glitchTimer / 1.4) : 0;
  const cx2 = x + portalW / 2 + shakeX;
  const pulse = completed ? Math.max(0, 1 - completionTimer / 0.5) : 0.5 + 0.5 * Math.sin(time * 3);
  const outerR = 30 + pulse * 12;

  const portalColor = broken ? "#ff2244" : theme.platColor;
  const accentColor = broken ? "#ff6688" : theme.groundAccent;

  // ── Outer atmosphere halo
  ctx.save();
  const haloGrd = ctx.createRadialGradient(cx2, cy2, 0, cx2, cy2, outerR * 3.4);
  haloGrd.addColorStop(0, `${portalColor}30`);
  haloGrd.addColorStop(0.42, `${portalColor}12`);
  haloGrd.addColorStop(1, `${portalColor}00`);
  ctx.fillStyle = haloGrd;
  ctx.beginPath(); ctx.arc(cx2, cy2, outerR * 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // ── Three concentric rotating rings
  for (let ring = 0; ring < 3; ring++) {
    const ringR = outerR * (1.0 + ring * 0.30);
    const ringRot = time * (1.2 - ring * 0.35) * (ring % 2 === 0 ? 1 : -1.3);
    const ringA = 0.42 - ring * 0.08 + pulse * 0.16;
    ctx.save();
    ctx.translate(cx2, cy2); ctx.rotate(ringRot);
    if (ring === 1) ctx.setLineDash([ringR * 0.38, ringR * 0.20]);
    ctx.shadowColor = portalColor; ctx.shadowBlur = 8 + pulse * 7;
    ctx.strokeStyle = `rgba(255,255,255,${ringA * 0.12})`;
    ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.ellipse(0, 0, ringR, ringR * 0.50, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = `${portalColor}${Math.round(ringA * 255).toString(16).padStart(2, "0")}`;
    ctx.lineWidth = 2.5 - ring * 0.45;
    ctx.beginPath(); ctx.ellipse(0, 0, ringR, ringR * 0.50, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]); ctx.shadowBlur = 0;
    ctx.restore();
  }

  // ── Inner void
  const voidGrd = ctx.createRadialGradient(cx2, cy2 - outerR * 0.08, 3, cx2, cy2, outerR * 0.58);
  voidGrd.addColorStop(0, `rgba(255,255,255,${0.75 + 0.22 * pulse})`);
  voidGrd.addColorStop(0.12, `${portalColor}ee`);
  voidGrd.addColorStop(0.45, `${portalColor}88`);
  voidGrd.addColorStop(0.75, `${portalColor}28`);
  voidGrd.addColorStop(1, "rgba(0,0,0,0.55)");
  ctx.beginPath(); ctx.ellipse(cx2, cy2, outerR * 0.58, outerR * 0.66, 0, 0, Math.PI * 2);
  ctx.fillStyle = voidGrd; ctx.fill();

  if (completed) {
    ctx.beginPath(); ctx.ellipse(cx2, cy2, outerR * 0.58, outerR * 0.66, 0, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${Math.max(0, 1 - completionTimer * 2)})`; ctx.fill();
  }

  // Glitch scan slices
  if (broken && glitchTimer > 0) {
    ctx.save();
    const slices = 6;
    for (let i = 0; i < slices; i++) {
      const sy = cy2 - outerR * 0.66 + (i / slices) * outerR * 1.32;
      const sh = outerR * 1.32 / slices;
      const offsetX = (Math.random() - 0.5) * 20 * (glitchTimer / 1.4);
      ctx.globalAlpha = 0.55 * (glitchTimer / 1.4);
      ctx.drawImage(ctx.canvas, cx2 - outerR * 0.58, sy, outerR * 1.16, sh, cx2 - outerR * 0.58 + offsetX, sy, outerR * 1.16, sh);
    }
    ctx.globalAlpha = 1; ctx.restore();
  }

  // ── Orbiting energy nodes
  const nodeCount = broken ? 3 : 5;
  for (let i = 0; i < nodeCount; i++) {
    const speed = broken ? 6.0 : 2.6;
    const a = time * speed + (i * Math.PI * 2) / nodeCount;
    const ox = cx2 + Math.cos(a) * outerR * 0.96;
    const oy = cy2 + Math.sin(a) * outerR * 0.44;
    if (!broken && i < nodeCount - 1) {
      const na = time * speed + ((i + 1) * Math.PI * 2) / nodeCount;
      const nx = cx2 + Math.cos(na) * outerR * 0.96;
      const ny = cy2 + Math.sin(na) * outerR * 0.44;
      ctx.save(); ctx.strokeStyle = `${accentColor}38`; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(nx, ny); ctx.stroke(); ctx.restore();
    }
    ctx.save(); ctx.shadowColor = accentColor; ctx.shadowBlur = 10 + pulse * 6;
    ctx.beginPath(); ctx.arc(ox, oy, 3.5 + pulse * 1.5, 0, Math.PI * 2);
    ctx.fillStyle = accentColor; ctx.fill(); ctx.shadowBlur = 0; ctx.restore();
  }

  // ── Label
  ctx.save(); ctx.textAlign = "center"; ctx.font = "bold 10px monospace";
  const labelText = broken ? "ERROR" : "GOAL";
  const lw = ctx.measureText(labelText).width + 10;
  const ly = y + 14;
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fillRect(cx2 - lw / 2, ly - 9, lw, 13);
  ctx.fillStyle = accentColor; ctx.shadowColor = accentColor; ctx.shadowBlur = 5;
  ctx.fillText(labelText, cx2, ly);
  ctx.shadowBlur = 0; ctx.textAlign = "left"; ctx.restore();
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

// ── Tutorial background text ──────────────────────────────────────────────────
// Renders large semi-transparent zone-label text in world space, behind all
// gameplay elements.  Each hint fades in as the player approaches and out as
// they leave, so it never clutters the current action.
function drawTutorialHints(
  ctx: CanvasRenderingContext2D,
  hints: { x: number; text: string; subtext?: string }[],
  cameraX: number,
  canvasWidth: number,
  canvasHeight: number,
  time: number,
) {
  // Vertical center of the "background canvas" — upper-mid area feels readable
  const centerY = canvasHeight * 0.38;
  // Fade window: text is fully opaque when the hint x is within this many px of
  // the screen centre, and invisible beyond 2× this distance.
  const fadeHalf = canvasWidth * 0.55;

  for (const hint of hints) {
    // World-space x → screen-space x (we're already translated by -cameraX)
    const wx = hint.x;                     // world position of the hint anchor
    const screenX = wx - cameraX;          // screen x of the anchor

    // Distance from screen centre — drive opacity
    const screenCentre = canvasWidth * 0.5;
    const dist = Math.abs(screenX - screenCentre);
    if (dist > fadeHalf * 2) continue;     // fully off-screen, skip

    const rawAlpha = Math.max(0, 1 - dist / fadeHalf);
    // Smooth the ramp with a cubic ease
    const alpha = rawAlpha * rawAlpha * (3 - 2 * rawAlpha);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = "center";

    // ── Main label ────────────────────────────────────────────────────────────
    const mainSize = Math.round(canvasHeight * 0.165); // ~99 px at 600 height
    ctx.font = `900 ${mainSize}px 'Segoe UI', system-ui, sans-serif`;

    // Soft green glow behind the text
    ctx.shadowColor = "rgba(74,222,128,0.18)";
    ctx.shadowBlur = 40;

    // Gradient fill: top slightly lighter, bottom slightly darker
    const grad = ctx.createLinearGradient(wx, centerY - mainSize, wx, centerY + 12);
    grad.addColorStop(0, "rgba(255,255,255,0.11)");
    grad.addColorStop(1, "rgba(255,255,255,0.06)");
    ctx.fillStyle = grad;

    ctx.fillText(hint.text.toUpperCase(), wx, centerY);

    // ── Subtext ───────────────────────────────────────────────────────────────
    if (hint.subtext) {
      ctx.shadowBlur = 0;
      const subSize = Math.round(canvasHeight * 0.038); // ~23 px
      ctx.font = `500 ${subSize}px 'Segoe UI', system-ui, sans-serif`;
      ctx.fillStyle = "rgba(74,222,128,0.28)";
      // Slight pulse to draw the eye without being distracting
      const pulse = 0.85 + 0.15 * Math.sin(time * 1.8);
      ctx.globalAlpha = alpha * pulse;
      ctx.fillText(hint.subtext, wx, centerY + mainSize * 0.58);
    }

    ctx.restore();
  }
}
