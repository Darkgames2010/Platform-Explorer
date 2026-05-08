import type { GameState, Enemy, Platform, Checkpoint, Player, Fireball, Projectile } from "./types";
import type { Skin } from "./skins";
import { PLAYER_WIDTH, PLAYER_HEIGHT, goalX, COMPLETION_DURATION, DASH_COOLDOWN, DASH_DURATION } from "./engine";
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
    // Rolling hills + lollipop trees
    const px1 = cameraX * 0.12, px2 = cameraX * 0.22;
    ctx.save();
    ctx.fillStyle = "rgba(8,28,8,0.72)";
    ctx.beginPath();
    ctx.moveTo(0, ch);
    for (let x = 0; x <= cw; x += 6) {
      const w = x + px1;
      ctx.lineTo(x, ch * 0.58 + Math.sin(w * 0.0025 + 0.8) * ch * 0.10 + Math.sin(w * 0.006) * ch * 0.05);
    }
    ctx.lineTo(cw, ch); ctx.closePath(); ctx.fill();

    ctx.fillStyle = "rgba(12,40,12,0.70)";
    ctx.beginPath();
    ctx.moveTo(0, ch);
    for (let x = 0; x <= cw; x += 6) {
      const w = x + px2;
      ctx.lineTo(x, ch * 0.65 + Math.sin(w * 0.0035 + 2.1) * ch * 0.07 + Math.sin(w * 0.009) * ch * 0.035);
    }
    ctx.lineTo(cw, ch); ctx.closePath(); ctx.fill();
    ctx.restore();

    // Trees
    for (let i = 0; i < 18; i++) {
      const wp = i * 317 + 80;
      const sx = ((wp - cameraX * 0.18) % (cw + 300) + cw + 300) % (cw + 300) - 50;
      if (sx < -30 || sx > cw + 30) continue;
      const th = 28 + (i * 7) % 22;
      const ty = ch * 0.66 - th;
      ctx.fillStyle = "rgba(25,12,4,0.45)";
      ctx.fillRect(sx - 3, ty + th * 0.55, 6, th * 0.45);
      ctx.beginPath();
      ctx.arc(sx, ty + th * 0.38, 13 + (i * 5) % 9, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(8,36,8,0.50)";
      ctx.fill();
    }
  }

  if (levelId === 2) {
    // Mountain silhouettes
    const px = cameraX * 0.14;
    const peaks = [
      { bx: 0.05, peak: 0.28, w: 0.22 }, { bx: 0.20, peak: 0.18, w: 0.18 },
      { bx: 0.40, peak: 0.24, w: 0.20 }, { bx: 0.60, peak: 0.15, w: 0.16 },
      { bx: 0.75, peak: 0.22, w: 0.19 }, { bx: 0.90, peak: 0.20, w: 0.17 },
      { bx: 1.08, peak: 0.26, w: 0.21 },
    ];
    ctx.save();
    ctx.fillStyle = "rgba(14,30,55,0.80)";
    ctx.beginPath();
    ctx.moveTo(0, ch);
    for (const p of peaks) {
      const bx = p.bx * cw - px * 0.5;
      const hw = p.w * cw * 0.5;
      ctx.lineTo(bx - hw, ch * 0.78);
      ctx.lineTo(bx, ch * p.peak);
      ctx.lineTo(bx + hw, ch * 0.78);
    }
    ctx.lineTo(cw, ch * 0.78); ctx.lineTo(cw, ch); ctx.lineTo(0, ch);
    ctx.closePath(); ctx.fill();
    ctx.restore();

    // Snow caps on mountains
    ctx.save();
    ctx.fillStyle = "rgba(220,240,255,0.22)";
    ctx.beginPath();
    for (const p of peaks) {
      const bx = p.bx * cw - px * 0.5;
      const hw = p.w * cw * 0.35;
      const peakY = ch * p.peak;
      ctx.moveTo(bx, peakY);
      ctx.lineTo(bx - hw * 0.45, peakY + ch * 0.04);
      ctx.lineTo(bx + hw * 0.45, peakY + ch * 0.04);
      ctx.closePath();
    }
    ctx.fill();
    ctx.restore();

    // Aurora borealis bands at top
    for (let b = 0; b < 3; b++) {
      const aAlpha = (0.06 + 0.04 * Math.sin(time * 0.7 + b * 1.4)) * (1 - b * 0.25);
      const aGrad = ctx.createLinearGradient(0, ch * (0.04 + b * 0.06), 0, ch * (0.10 + b * 0.07));
      aGrad.addColorStop(0, `rgba(100,220,220,${aAlpha})`);
      aGrad.addColorStop(0.5, `rgba(56,189,248,${aAlpha * 1.4})`);
      aGrad.addColorStop(1, "rgba(56,189,248,0)");
      ctx.fillStyle = aGrad;
      ctx.fillRect(0, ch * (0.04 + b * 0.06), cw, ch * 0.10);
    }

    // Drifting snow
    for (let i = 0; i < 48; i++) {
      const sx = ((i * 197 + time * (12 + (i % 5) * 2.5)) % (cw + 40) + cw + 40) % (cw + 40);
      const sy = ((i * 83 + time * (22 + (i % 4) * 6)) % (ch + 10) + ch + 10) % (ch + 10);
      const sr = 1 + (i % 3) * 0.7;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(220,240,255,${0.35 + 0.25 * Math.sin(time * 2 + i)})`;
      ctx.fill();
    }
  }

  if (levelId === 3) {
    // Tall crystal spires
    const px = cameraX * 0.10;
    const spires = [
      { bx: 0.08, h: 0.42, w: 14 }, { bx: 0.22, h: 0.55, w: 10 }, { bx: 0.35, h: 0.38, w: 16 },
      { bx: 0.50, h: 0.62, w: 9  }, { bx: 0.65, h: 0.44, w: 13 }, { bx: 0.80, h: 0.50, w: 11 },
      { bx: 0.93, h: 0.40, w: 15 }, { bx: 1.05, h: 0.58, w: 10 },
    ];
    for (const s of spires) {
      const sx = s.bx * cw - px * 0.6;
      if (sx < -40 || sx > cw + 40) continue;
      const topY = ch * (1 - s.h);
      const grd = ctx.createLinearGradient(sx, topY, sx, ch * 0.85);
      grd.addColorStop(0, "rgba(88,28,135,0.55)");
      grd.addColorStop(0.5, "rgba(59,7,100,0.40)");
      grd.addColorStop(1, "rgba(30,5,50,0.15)");
      ctx.beginPath();
      ctx.moveTo(sx, topY);
      ctx.lineTo(sx - s.w, ch * 0.85);
      ctx.lineTo(sx + s.w, ch * 0.85);
      ctx.closePath();
      ctx.fillStyle = grd; ctx.fill();
      // Glowing tip
      ctx.beginPath();
      ctx.arc(sx, topY + 3, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(196,165,250,${0.4 + 0.3 * Math.sin(time * 2 + s.bx * 10)})`;
      ctx.fill();
    }

    // Floating sparkles
    for (let i = 0; i < 30; i++) {
      const fx = ((i * 211 + time * (8 + i % 5)) % (cw + 60)) - 30;
      const fy = ((i * 137 + time * (4 + i % 3) * (i % 2 === 0 ? 1 : -1)) % ch + ch) % ch;
      const fa = 0.15 + 0.2 * Math.abs(Math.sin(time * 1.5 + i));
      ctx.beginPath();
      ctx.arc(fx, fy, 1.2 + (i % 3) * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(196,165,250,${fa})`;
      ctx.fill();
    }
  }

  if (levelId === 4) {
    // Volcanic cone silhouettes
    const px = cameraX * 0.11;
    const volcs = [
      { bx: 0.10, h: 0.40, w: 0.14 }, { bx: 0.30, h: 0.55, w: 0.12 },
      { bx: 0.52, h: 0.38, w: 0.13 }, { bx: 0.72, h: 0.50, w: 0.11 },
      { bx: 0.90, h: 0.42, w: 0.12 }, { bx: 1.07, h: 0.48, w: 0.13 },
    ];
    for (const v of volcs) {
      const vx = v.bx * cw - px * 0.55;
      const vPeak = ch * (1 - v.h);
      const vBase = v.w * cw;
      const grd = ctx.createLinearGradient(vx, vPeak, vx, ch * 0.85);
      grd.addColorStop(0, "rgba(60,8,8,0.75)");
      grd.addColorStop(1, "rgba(25,2,2,0.30)");
      ctx.beginPath();
      ctx.moveTo(vx, vPeak);
      ctx.lineTo(vx - vBase, ch * 0.85);
      ctx.lineTo(vx + vBase, ch * 0.85);
      ctx.closePath();
      ctx.fillStyle = grd; ctx.fill();
      // Crater glow
      const cGlow = 0.20 + 0.15 * Math.sin(time * 1.8 + v.bx * 5);
      ctx.beginPath();
      ctx.arc(vx, vPeak + 4, 7, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,80,0,${cGlow})`; ctx.fill();
    }
    // Horizon glow
    const hGrad = ctx.createLinearGradient(0, ch * 0.60, 0, ch * 0.80);
    hGrad.addColorStop(0, `rgba(180,30,0,${0.12 + 0.06 * Math.sin(time * 0.8)})`);
    hGrad.addColorStop(1, "rgba(100,10,0,0)");
    ctx.fillStyle = hGrad; ctx.fillRect(0, ch * 0.60, cw, ch * 0.20);

    // Smoke particles drifting up
    for (let i = 0; i < 24; i++) {
      const sBase = volcs[i % volcs.length];
      const sx = sBase.bx * cw - px * 0.55 + (i % 3 - 1) * 6;
      const drift = ((i * 61 + time * (18 + i % 4 * 5)) % (ch * 0.7) + ch * 0.7) % (ch * 0.7);
      const sy = ch * (1 - sBase.h) - drift * 0.9;
      if (sy < 0) continue;
      const sa = (1 - drift / (ch * 0.7)) * 0.18;
      ctx.beginPath();
      ctx.arc(sx, sy, 3 + drift * 0.01, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(80,20,0,${sa})`; ctx.fill();
    }
  }

  if (levelId === 5) {
    // Mountain ridges
    const px = cameraX * 0.13;
    ctx.save();
    ctx.fillStyle = "rgba(30,22,8,0.65)";
    ctx.beginPath();
    ctx.moveTo(0, ch);
    const ridgePts = [0, 0.12, 0.22, 0.32, 0.44, 0.55, 0.67, 0.78, 0.90, 1.0, 1.0];
    const ridgeH   = [0.82, 0.55, 0.72, 0.42, 0.60, 0.38, 0.52, 0.45, 0.68, 0.55, 0.82];
    for (let i = 0; i < ridgePts.length; i++) {
      ctx.lineTo(ridgePts[i] * cw - px * 0.4, ch * ridgeH[i]);
    }
    ctx.lineTo(cw, ch); ctx.closePath(); ctx.fill();
    ctx.restore();

    // Golden light rays from top
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let r = 0; r < 4; r++) {
      const rAlpha = (0.03 + 0.015 * Math.sin(time * 0.6 + r * 1.5));
      const rayGrd = ctx.createLinearGradient(cw * (0.6 + r * 0.1), 0, cw * (0.3 + r * 0.15), ch * 0.7);
      rayGrd.addColorStop(0, `rgba(251,191,36,${rAlpha * 4})`);
      rayGrd.addColorStop(1, "rgba(251,191,36,0)");
      ctx.fillStyle = rayGrd;
      ctx.beginPath();
      ctx.moveTo(cw * (0.6 + r * 0.1), 0);
      ctx.lineTo(cw * (0.55 + r * 0.12), 0);
      ctx.lineTo(cw * (0.2 + r * 0.18), ch * 0.7);
      ctx.lineTo(cw * (0.25 + r * 0.16), ch * 0.7);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.restore();

    // Clouds
    for (let c = 0; c < 5; c++) {
      const cx2 = ((c * 340 + 80 - cameraX * 0.09) % (cw + 280) + cw + 280) % (cw + 280) - 80;
      const cy2 = ch * (0.15 + c * 0.06);
      const cw2 = 80 + c * 20;
      const ca  = 0.08 + 0.04 * Math.sin(time * 0.4 + c);
      for (let b = 0; b < 4; b++) {
        ctx.beginPath();
        ctx.arc(cx2 + b * cw2 * 0.28, cy2 + (b % 2) * 8, cw2 * 0.22 + b * 4, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(251,191,36,${ca})`; ctx.fill();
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
  drawGoalPortal(ctx, gx, gy, time, theme, completed, completionTimer, false, 0);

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

  // White-hole vanish: crumble each vanished enemy to dust
  for (const ve of state.vanishedEnemies ?? []) {
    spawnVanishParticles(ve.x, ve.y, ve.width, ve.height);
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

  // White-hole voice line overlay
  const wvlt = voiceLineTimer ?? 0;
  if (wvlt > 0) {
    const fadeIn  = wvlt > 2.5 ? (3.0 - wvlt) / 0.5 : 1;
    const fadeOut = wvlt < 0.8 ? wvlt / 0.8 : 1;
    const alpha   = Math.min(fadeIn, fadeOut);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const lineH = 52;
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.beginPath();
    ctx.roundRect(canvasWidth / 2 - 240, canvasHeight / 2 - lineH / 2 - 6, 480, lineH + 12, 10);
    ctx.fill();
    ctx.shadowColor = "#e0f9ff";
    ctx.shadowBlur = 22;
    ctx.font = "italic bold 19px sans-serif";
    ctx.fillStyle = "#f0faff";
    ctx.fillText("\"Aren't you tired of fighting?\"", canvasWidth / 2, canvasHeight / 2);
    ctx.shadowBlur = 0;
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    ctx.restore();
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
  if (levelId === 5) { drawEagleEnemy(ctx, e, time); return; }
  if (levelId === 4) { drawFireBatEnemy(ctx, e, time); return; }
  drawOrbEnemy(ctx, e, time, theme);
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
