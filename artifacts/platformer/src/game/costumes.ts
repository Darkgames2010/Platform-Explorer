import type { Skin } from "./skins";

// ── Helpers ──────────────────────────────────────────────────────────────────

function rrPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y); ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr); ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr); ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

/** Returns a walk-cycle stride value: positive = left leg forward, negative = right leg forward */
function getStride(velX: number, onGround: boolean, time: number): number {
  if (!onGround || Math.abs(velX) < 12) return 0;
  return Math.sin(time * 11) * 8;
}

/**
 * Draw two animated legs. stride > 0 = left leg higher (stepping forward).
 * Legs fill the bottom legFrac of bh.
 */
function drawLegs(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, bw: number, bh: number,
  color: string, stride: number,
  legFrac = 0.38,
  shoeColor?: string
) {
  const lw = 11;
  const legBase = y + bh * (1 - legFrac);
  const fullH = bh * legFrac;
  const lx = x + 3;
  const rx = x + bw - 3 - lw;

  // Left leg rises when stride > 0
  const lOff = Math.max(0, stride);
  const lY = legBase + lOff * 0.6;
  const lH = Math.max(fullH - lOff * 0.6, 6);
  rrPath(ctx, lx, lY, lw, lH, 3);
  ctx.fillStyle = color; ctx.fill();

  // Right leg rises when stride < 0
  const rOff = Math.max(0, -stride);
  const rY = legBase + rOff * 0.6;
  const rH = Math.max(fullH - rOff * 0.6, 6);
  rrPath(ctx, rx, rY, lw, rH, 3);
  ctx.fillStyle = color; ctx.fill();

  // Shoes / foot tips
  if (shoeColor) {
    rrPath(ctx, lx - 2, lY + lH - 4, lw + 5, 8, 3);
    ctx.fillStyle = shoeColor; ctx.fill();
    rrPath(ctx, rx - 2, rY + rH - 4, lw + 5, 8, 3);
    ctx.fillStyle = shoeColor; ctx.fill();
  }
}

/** Small arm nubs on the sides of the body. Swings opposite to legs. */
function drawArms(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, bw: number, bh: number,
  color: string, stride: number,
  bodyFrac = 0.62
) {
  const armY = y + bh * bodyFrac * 0.45;
  const armH = bh * bodyFrac * 0.28;
  const armW = 7;
  // Left arm swings forward when right leg steps (stride < 0)
  const lSwing = stride * 0.5;
  const rSwing = -stride * 0.5;

  ctx.save();
  // Left arm
  ctx.translate(x - 1, armY + lSwing);
  rrPath(ctx, 0, 0, armW, armH, 3);
  ctx.fillStyle = color; ctx.fill();
  ctx.restore();

  ctx.save();
  // Right arm
  ctx.translate(x + bw - armW + 1, armY + rSwing);
  rrPath(ctx, 0, 0, armW, armH, 3);
  ctx.fillStyle = color; ctx.fill();
  ctx.restore();
}

// ── Main dispatcher ───────────────────────────────────────────────────────────

export function drawPlayerSkin(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, bw: number, bh: number,
  facingRight: boolean, isDashing: boolean, time: number, skin: Skin,
  velX = 0, onGround = true
) {
  const stride = getStride(velX, onGround, time);
  switch (skin.id) {
    case "vampire": drawVampire(ctx, x, y, bw, bh, facingRight, isDashing, time, stride); break;
    case "zombie":  drawZombie(ctx, x, y, bw, bh, facingRight, isDashing, time, stride); break;
    case "mummy":   drawMummy(ctx, x, y, bw, bh, facingRight, isDashing, time, stride); break;
    case "knight":  drawKnight(ctx, x, y, bw, bh, facingRight, isDashing, stride); break;
    case "ghost":   drawGhost(ctx, x, y, bw, bh, facingRight, time); break;
    case "ninja":   drawNinja(ctx, x, y, bw, bh, facingRight, isDashing, time, stride); break;
    case "pirate":  drawPirate(ctx, x, y, bw, bh, facingRight, isDashing, stride); break;
    case "robot":   drawRobot(ctx, x, y, bw, bh, facingRight, isDashing, time, stride); break;
    case "void":    drawVoid(ctx, x, y, bw, bh, facingRight, isDashing, time, stride, velX); break;
    case "crown":   drawCrown(ctx, x, y, bw, bh, facingRight, isDashing, time, stride, velX); break;
    default:        drawClassic(ctx, x, y, bw, bh, facingRight, isDashing, time, skin, stride); break;
  }
}

// Body fraction constants (body uses top portion; legs fill the rest)
const BODY_F = 0.62;  // body in top 62% of bh
const LEG_F  = 0.38;  // legs in bottom 38% of bh

// ── Classic / Custom ──────────────────────────────────────────────────────────
function drawClassic(
  ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number,
  facingRight: boolean, isDashing: boolean, time: number, skin: Skin, stride: number
) {
  const bodyH = bh * BODY_F;

  // Legs
  drawLegs(ctx, x, y, bw, bh, skin.bodyColor, stride, LEG_F, "#374151");
  // Arms
  drawArms(ctx, x, y, bw, bh, skin.bodyColor, stride, BODY_F);

  // Body
  rrPath(ctx, x, y, bw, bodyH, 8);
  ctx.fillStyle = skin.bodyColor; ctx.fill();

  // Shading stripe
  ctx.fillStyle = "rgba(0,0,0,0.12)";
  ctx.fillRect(x + 4, y + bodyH * 0.5, bw - 8, bodyH * 0.45);

  // Eye
  const eyeX = x + (facingRight ? bw * 0.62 : bw * 0.38 - 8);
  const eyeY = y + bodyH * 0.3;
  const eyeR = 6;
  ctx.beginPath(); ctx.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2);
  ctx.fillStyle = skin.eyeColor; ctx.fill();
  ctx.beginPath(); ctx.arc(eyeX + (facingRight ? 2 : -2), eyeY + 1, eyeR * 0.5, 0, Math.PI * 2);
  ctx.fillStyle = skin.pupilColor; ctx.fill();
  // Blink
  if (!isDashing && Math.sin(time * 0.7) > 0.97) {
    ctx.fillStyle = skin.bodyColor; ctx.fillRect(eyeX - eyeR, eyeY - 2, eyeR * 2, 4);
  }
  // Specular
  ctx.beginPath(); ctx.arc(eyeX - 2, eyeY - 2, 2, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.75)"; ctx.fill();
}

// ── Vampire ───────────────────────────────────────────────────────────────────
function drawVampire(
  ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number,
  facingRight: boolean, _isDashing: boolean, time: number, stride: number
) {
  const bodyH = bh * BODY_F;

  // Dark trouser legs
  drawLegs(ctx, x, y, bw, bh, "#1e1b4b", stride, LEG_F, "#312e81");

  // Cape wings (behind body)
  ctx.fillStyle = "#1e1b4b";
  ctx.beginPath(); ctx.moveTo(x - 4, y + bodyH * 0.2);
  ctx.quadraticCurveTo(x - 10, y + bodyH * 0.6, x - 5, y + bh * 0.7);
  ctx.lineTo(x + 2, y + bodyH * 0.45); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + bw + 4, y + bodyH * 0.2);
  ctx.quadraticCurveTo(x + bw + 10, y + bodyH * 0.6, x + bw + 5, y + bh * 0.7);
  ctx.lineTo(x + bw - 2, y + bodyH * 0.45); ctx.closePath(); ctx.fill();
  // Wing membrane veins
  ctx.strokeStyle = "#312e81"; ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.moveTo(x, y + bodyH * 0.4); ctx.lineTo(x - 6, y + bodyH * 0.65); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + bw, y + bodyH * 0.4); ctx.lineTo(x + bw + 6, y + bodyH * 0.65); ctx.stroke();

  // Body (dark purple)
  rrPath(ctx, x, y, bw, bodyH, 8);
  const bG = ctx.createLinearGradient(x, y, x, y + bodyH);
  bG.addColorStop(0, "#4c1d95"); bG.addColorStop(1, "#2e1065");
  ctx.fillStyle = bG; ctx.fill();

  // Pale face panel (top 45%)
  ctx.save();
  rrPath(ctx, x, y, bw, bodyH, 8); ctx.clip();
  const faceG = ctx.createLinearGradient(x, y, x, y + bodyH * 0.45);
  faceG.addColorStop(0, "#ddd6fe"); faceG.addColorStop(1, "#c4b5fd");
  ctx.fillStyle = faceG;
  ctx.fillRect(x, y, bw, bodyH * 0.48);
  ctx.restore();

  // Collar / lapels
  ctx.fillStyle = "#f0fdf4";
  ctx.beginPath();
  ctx.moveTo(x + bw * 0.3, y + bodyH * 0.47);
  ctx.lineTo(x + bw * 0.5, y + bodyH * 0.58);
  ctx.lineTo(x + bw * 0.7, y + bodyH * 0.47);
  ctx.lineTo(x + bw * 0.6, y + bodyH * 0.47);
  ctx.lineTo(x + bw * 0.5, y + bodyH * 0.54);
  ctx.lineTo(x + bw * 0.4, y + bodyH * 0.47);
  ctx.closePath(); ctx.fill();

  // Dark hair tufts
  ctx.fillStyle = "#1e1b4b";
  ctx.beginPath(); ctx.moveTo(x + bw * 0.15, y); ctx.lineTo(x + bw * 0.32, y - 7); ctx.lineTo(x + bw * 0.5, y); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + bw * 0.5, y); ctx.lineTo(x + bw * 0.68, y - 7); ctx.lineTo(x + bw * 0.85, y); ctx.closePath(); ctx.fill();

  // Glowing red eyes (both)
  for (const ex of [x + bw * 0.28, x + bw * 0.68]) {
    ctx.save();
    ctx.shadowColor = "#ef4444"; ctx.shadowBlur = 9;
    ctx.beginPath(); ctx.arc(ex, y + bodyH * 0.22, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = "#ef4444"; ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.arc(ex + (facingRight ? 1 : -1), y + bodyH * 0.22, 2, 0, Math.PI * 2);
    ctx.fillStyle = "#7f1d1d"; ctx.fill();
    ctx.beginPath(); ctx.arc(ex - 1.5, y + bodyH * 0.2, 1.2, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.5)"; ctx.fill();
  }

  // Fangs
  const fangY = y + bodyH * 0.5;
  for (const fx of [x + bw * 0.34, x + bw * 0.56]) {
    ctx.beginPath(); ctx.moveTo(fx - 3, fangY); ctx.lineTo(fx, fangY + 9); ctx.lineTo(fx + 3, fangY);
    ctx.fillStyle = "#f1f5f9"; ctx.fill();
    ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 0.5; ctx.stroke();
  }

  // Floating particles when dashing
  const pulse = Math.sin(time * 8) * 0.5 + 0.5;
  ctx.save();
  ctx.shadowColor = "#a78bfa"; ctx.shadowBlur = 6 + pulse * 6;
  ctx.strokeStyle = "#7c3aed"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x - 2, y + bodyH * 0.45); ctx.lineTo(x - 5, y + bodyH * 0.7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + bw + 2, y + bodyH * 0.45); ctx.lineTo(x + bw + 5, y + bodyH * 0.7); ctx.stroke();
  ctx.restore();
}

// ── Zombie ────────────────────────────────────────────────────────────────────
function drawZombie(
  ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number,
  facingRight: boolean, _isDashing: boolean, _time: number, stride: number
) {
  const bodyH = bh * BODY_F;

  // Ragged zombie legs (dark green, uneven)
  drawLegs(ctx, x, y, bw, bh, "#3d6b41", stride, LEG_F, "#1a2e1a");

  // Jagged body
  ctx.beginPath();
  ctx.moveTo(x + 8, y);
  ctx.lineTo(x + bw - 8, y); ctx.quadraticCurveTo(x + bw, y, x + bw, y + 8);
  ctx.lineTo(x + bw, y + bodyH - 4);
  for (let i = 5; i >= 0; i--) {
    ctx.lineTo(x + (i / 5) * bw, y + bodyH - (i % 2 === 0 ? 0 : 8));
  }
  ctx.lineTo(x, y + bodyH - 4); ctx.lineTo(x, y + 8);
  ctx.quadraticCurveTo(x, y, x + 8, y); ctx.closePath();

  const zG = ctx.createLinearGradient(x, y, x, y + bodyH);
  zG.addColorStop(0, "#4a7a4e"); zG.addColorStop(1, "#2d5730");
  ctx.fillStyle = zG; ctx.fill();

  // Rot patches
  ctx.fillStyle = "rgba(50,60,30,0.5)";
  ctx.fillRect(x + 4, y + bodyH * 0.28, 13, 10);
  ctx.fillRect(x + bw - 14, y + bodyH * 0.5, 10, 8);

  // Stitches
  ctx.strokeStyle = "#1a2e1a"; ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) {
    const sx = x + 5 + i * 10; const sy = y + bodyH * 0.35 + i * 2;
    ctx.beginPath(); ctx.moveTo(sx - 3, sy); ctx.lineTo(sx + 3, sy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sx - 1, sy - 2); ctx.lineTo(sx + 1, sy + 2); ctx.stroke();
  }

  // Arms (outstretched zombie arms)
  const armDir = facingRight ? 1 : -1;
  const armBase = facingRight ? x + bw : x;
  ctx.fillStyle = "#4a7a4e";
  rrPath(ctx, armBase, y + bodyH * 0.35, armDir * 11, 8, 3); ctx.fill();
  // Finger claws
  ctx.strokeStyle = "#1a2e1a"; ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(armBase + armDir * 11, y + bodyH * 0.32 + i * 3.5);
    ctx.lineTo(armBase + armDir * 16, y + bodyH * 0.30 + i * 3.5 - 3); ctx.stroke();
  }

  // X (dead) eye
  const eyeY = y + bodyH * 0.24;
  const xeX = x + (facingRight ? bw * 0.3 : bw * 0.7);
  ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(xeX - 4, eyeY - 4); ctx.lineTo(xeX + 4, eyeY + 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(xeX + 4, eyeY - 4); ctx.lineTo(xeX - 4, eyeY + 4); ctx.stroke();

  // Bloodshot eye
  const bsX = x + (facingRight ? bw * 0.65 : bw * 0.35 - 8);
  ctx.beginPath(); ctx.arc(bsX, eyeY, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = "#fecaca"; ctx.fill();
  ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 0.8;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(bsX + Math.cos(a) * 2, eyeY + Math.sin(a) * 2);
    ctx.lineTo(bsX + Math.cos(a) * 5, eyeY + Math.sin(a) * 5); ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(bsX + (facingRight ? 1 : -1), eyeY, 2.5, 0, Math.PI * 2);
  ctx.fillStyle = "#1e293b"; ctx.fill();

  // Mouth (open groan)
  ctx.beginPath(); ctx.ellipse(x + bw / 2, y + bodyH * 0.44, 6, 4, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#0f1f0f"; ctx.fill();
  ctx.strokeStyle = "#1a2e1a"; ctx.lineWidth = 1; ctx.stroke();
}

// ── Mummy ─────────────────────────────────────────────────────────────────────
function drawMummy(
  ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number,
  facingRight: boolean, _isDashing: boolean, time: number, stride: number
) {
  const bodyH = bh * BODY_F;

  // Bandaged legs
  drawLegs(ctx, x, y, bw, bh, "#e8d5b0", stride, LEG_F, "#d5b98e");
  // Leg bandage lines
  ctx.strokeStyle = "#c9a96e"; ctx.lineWidth = 1.5;
  for (let i = 0; i < 2; i++) {
    const sy = y + bh * (0.62 + i * 0.15);
    ctx.beginPath(); ctx.moveTo(x + 2, sy); ctx.lineTo(x + 13, sy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + bw - 2, sy); ctx.lineTo(x + bw - 13, sy); ctx.stroke();
  }

  // Bandaged arms
  drawArms(ctx, x, y, bw, bh, "#e8d5b0", stride, BODY_F);

  // Body
  rrPath(ctx, x, y, bw, bodyH, 8);
  ctx.fillStyle = "#fef3c7"; ctx.fill();

  // Bandage strips across body
  ctx.fillStyle = "#d5b98e";
  for (let i = 0; i < 7; i++) {
    const sy = y + (i / 6) * (bodyH * 0.88) + 2;
    const offset = (i % 2) * 3;
    ctx.fillRect(x + offset, sy, bw - offset, 5);
  }

  // Clip strips to body shape
  ctx.save();
  rrPath(ctx, x, y, bw, bodyH, 8); ctx.clip();
  ctx.fillStyle = "#fef3c7"; ctx.fillRect(x, y, 0, 0); // no-op, just ensures clip active
  ctx.restore();

  // Head wrap band (top 18%)
  ctx.fillStyle = "#c9a96e";
  ctx.fillRect(x, y, bw, bodyH * 0.18);
  ctx.fillStyle = "#e8d5b0";
  ctx.fillRect(x, y + 3, bw, 4);

  // Glowing yellow eye
  const eyeX = x + (facingRight ? bw * 0.64 : bw * 0.36 - 8);
  const eyeY = y + bodyH * 0.25;
  ctx.save();
  ctx.shadowColor = "#fbbf24"; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.arc(eyeX, eyeY, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = "#fbbf24"; ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.arc(eyeX + (facingRight ? 1 : -1), eyeY + 1, 2.5, 0, Math.PI * 2);
  ctx.fillStyle = "#78350f"; ctx.fill();
  ctx.beginPath(); ctx.arc(eyeX - 1.5, eyeY - 1.5, 1.2, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.fill();

  // Dangling bandage end
  const bx = facingRight ? x + bw - 3 : x + 3;
  const wave = Math.sin(time * 4) * 4;
  ctx.strokeStyle = "#e8d5b0"; ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(bx, y + bodyH * 0.65);
  ctx.quadraticCurveTo(bx + (facingRight ? 9 : -9) + wave, y + bodyH * 0.88, bx + (facingRight ? 3 : -3), y + bodyH + 4);
  ctx.stroke();
}

// ── Knight ────────────────────────────────────────────────────────────────────
function drawKnight(
  ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number,
  facingRight: boolean, _isDashing: boolean, stride: number
) {
  const bodyH = bh * BODY_F;

  // Armored greaves (leg armor)
  drawLegs(ctx, x, y, bw, bh, "#94a3b8", stride, LEG_F, "#64748b");
  // Greave highlights
  ctx.fillStyle = "rgba(255,255,255,0.2)";
  ctx.fillRect(x + 5, y + bh * 0.67, 7, 4);
  ctx.fillRect(x + bw - 14, y + bh * 0.67, 7, 4);
  // Gold boot trim
  ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x + 1, y + bh - 9); ctx.lineTo(x + 14, y + bh - 9); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + bw - 2, y + bh - 9); ctx.lineTo(x + bw - 15, y + bh - 9); ctx.stroke();

  // Armored arm gauntlets
  drawArms(ctx, x, y, bw, bh, "#94a3b8", stride, BODY_F);
  // Gauntlet gold trim
  ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x - 2, y + bodyH * 0.48); ctx.lineTo(x + 6, y + bodyH * 0.48); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + bw + 2, y + bodyH * 0.48); ctx.lineTo(x + bw - 6, y + bodyH * 0.48); ctx.stroke();

  // Main body armor
  rrPath(ctx, x, y, bw, bodyH, 5);
  const bodyG = ctx.createLinearGradient(x, y, x + bw, y + bodyH);
  bodyG.addColorStop(0, "#e2e8f0"); bodyG.addColorStop(0.55, "#94a3b8"); bodyG.addColorStop(1, "#64748b");
  ctx.fillStyle = bodyG; ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.15)"; ctx.lineWidth = 1; ctx.stroke();

  // Helmet (upper 56%)
  rrPath(ctx, x + 1, y + 1, bw - 2, bodyH * 0.56, 7);
  const helmG = ctx.createLinearGradient(x, y, x + bw, y + bodyH * 0.5);
  helmG.addColorStop(0, "#f8fafc"); helmG.addColorStop(0.4, "#e2e8f0"); helmG.addColorStop(1, "#94a3b8");
  ctx.fillStyle = helmG; ctx.fill();

  // Visor slit
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(x + 4, y + bodyH * 0.29, bw - 8, 7);

  // Gold trim lines
  ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 2, y + 2); ctx.lineTo(x + bw - 2, y + 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 2, y + bodyH * 0.57); ctx.lineTo(x + bw - 2, y + bodyH * 0.57); ctx.stroke();

  // Eye glow in visor
  const eyeDx = facingRight ? bw * 0.16 : -bw * 0.16;
  ctx.save();
  ctx.shadowColor = "#38bdf8"; ctx.shadowBlur = 6;
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(x + bw / 2 + eyeDx - 6, y + bodyH * 0.31, 12, 2.5);
  ctx.shadowBlur = 0; ctx.restore();

  // Chest cross emblem
  const ex = x + bw / 2; const ey = y + bodyH * 0.75;
  ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(ex - 6, ey); ctx.lineTo(ex + 6, ey); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ex, ey - 6); ctx.lineTo(ex, ey + 6); ctx.stroke();

  // Shoulder pauldrons
  const pG = ctx.createLinearGradient(x - 5, y, x, y + bodyH * 0.24);
  pG.addColorStop(0, "#e2e8f0"); pG.addColorStop(1, "#94a3b8");
  ctx.fillStyle = pG;
  rrPath(ctx, x - 5, y + bodyH * 0.07, 9, 16, 3); ctx.fill();
  rrPath(ctx, x + bw - 4, y + bodyH * 0.07, 9, 16, 3); ctx.fill();
  ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 1;
  ctx.strokeRect(x - 5, y + bodyH * 0.07, 9, 16);
  ctx.strokeRect(x + bw - 4, y + bodyH * 0.07, 9, 16);

  // Armor highlight sheen
  ctx.fillStyle = "rgba(255,255,255,0.2)";
  ctx.fillRect(x + 4, y + bodyH * 0.59, bw - 8, 4);
}

// ── Ghost ──────────────────────────────────────────────────────────────────────
function drawGhost(
  ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number,
  facingRight: boolean, time: number
) {
  // Ghost has no legs — wavy bottom with a subtle bob
  const bob = Math.sin(time * 2.2) * 3;
  const gy = y + bob;
  const wAmp = 7;

  // Outer glow aura
  ctx.save();
  ctx.shadowColor = "rgba(199,210,254,0.95)"; ctx.shadowBlur = 20;
  ctx.beginPath();
  ctx.moveTo(x + 8, gy);
  ctx.lineTo(x + bw - 8, gy); ctx.quadraticCurveTo(x + bw, gy, x + bw, gy + 8);
  ctx.lineTo(x + bw, gy + bh * 0.72);
  for (let i = 4; i >= 0; i--) {
    ctx.lineTo(x + (i / 4) * bw, gy + bh * 0.72 + Math.sin(time * 3 + i * Math.PI * 0.7) * wAmp + wAmp);
  }
  ctx.lineTo(x, gy + bh * 0.72); ctx.lineTo(x, gy + 8);
  ctx.quadraticCurveTo(x, gy, x + 8, gy); ctx.closePath();

  const gG = ctx.createLinearGradient(x, gy, x, gy + bh);
  gG.addColorStop(0, "rgba(240,244,255,0.96)");
  gG.addColorStop(0.5, "rgba(220,228,255,0.88)");
  gG.addColorStop(1, "rgba(199,210,254,0.65)");
  ctx.fillStyle = gG; ctx.fill();
  ctx.shadowBlur = 0; ctx.restore();

  // Inner shimmer
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.beginPath(); ctx.ellipse(x + bw * 0.35, gy + bh * 0.22, bw * 0.18, bh * 0.12, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  const eyeX = x + (facingRight ? bw * 0.62 : bw * 0.38 - 8);
  const eyeY = gy + bh * 0.28;
  ctx.beginPath(); ctx.ellipse(eyeX, eyeY, 5, 7, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#312e81"; ctx.fill();
  ctx.beginPath(); ctx.ellipse(eyeX - 1.5, eyeY - 2, 2, 2.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fill();

  // Small sad/neutral mouth
  ctx.beginPath(); ctx.ellipse(x + bw / 2, gy + bh * 0.5, 5, 4, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#312e81"; ctx.fill();

  // Small side ghost hands
  const hY = gy + bh * 0.45;
  ctx.save();
  ctx.shadowColor = "rgba(199,210,254,0.7)"; ctx.shadowBlur = 8;
  ctx.fillStyle = "rgba(230,236,255,0.85)";
  ctx.beginPath(); ctx.ellipse(x - 7, hY, 6, 8, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + bw + 7, hY, 6, 8, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// ── Ninja ──────────────────────────────────────────────────────────────────────
function drawNinja(
  ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number,
  facingRight: boolean, _isDashing: boolean, time: number, stride: number
) {
  const bodyH = bh * BODY_F;

  // Dark hakama pants / legs
  drawLegs(ctx, x, y, bw, bh, "#1e293b", stride, LEG_F, "#0f172a");
  // Leg wrap accent
  ctx.strokeStyle = "#334155"; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x + 3, y + bh * 0.76); ctx.lineTo(x + 13, y + bh * 0.78); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + bw - 3, y + bh * 0.76); ctx.lineTo(x + bw - 13, y + bh * 0.78); ctx.stroke();

  // Arm sleeves
  drawArms(ctx, x, y, bw, bh, "#1e293b", stride, BODY_F);

  // Body
  rrPath(ctx, x, y, bw, bodyH, 8);
  const nG = ctx.createLinearGradient(x, y, x, y + bodyH);
  nG.addColorStop(0, "#1e293b"); nG.addColorStop(1, "#0f172a");
  ctx.fillStyle = nG; ctx.fill();

  // Red headband
  ctx.fillStyle = "#dc2626";
  ctx.fillRect(x, y + bodyH * 0.09, bw, bodyH * 0.12);
  // Headband highlight
  ctx.fillStyle = "rgba(255,100,100,0.3)";
  ctx.fillRect(x, y + bodyH * 0.09, bw, 3);
  // Knot / tail
  const tailX = facingRight ? x - 3 : x + bw - 3;
  ctx.fillStyle = "#dc2626";
  ctx.fillRect(tailX, y + bodyH * 0.09, 6, bodyH * 0.22);
  // Tail wave
  const tw = Math.sin(time * 5) * 2;
  ctx.beginPath();
  ctx.moveTo(tailX, y + bodyH * 0.31);
  ctx.quadraticCurveTo(tailX + (facingRight ? -5 : 5) + tw, y + bodyH * 0.4, tailX + tw, y + bodyH * 0.46);
  ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 3; ctx.stroke();

  // Eye slit gap
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(x + 2, y + bodyH * 0.28, bw - 4, 10);

  // Glowing red eye slit
  const eyeX = x + (facingRight ? bw * 0.6 : bw * 0.4 - 10);
  const eyeY = y + bodyH * 0.28 + 5;
  ctx.save();
  ctx.shadowColor = "#ef4444"; ctx.shadowBlur = 7;
  ctx.fillStyle = "#f87171";
  ctx.fillRect(eyeX - 6, eyeY - 2, 12, 4);
  ctx.shadowBlur = 0; ctx.restore();

  // Crossed body wrap / gi pattern
  ctx.strokeStyle = "#334155"; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x + 3, y + bodyH * 0.5); ctx.lineTo(x + bw - 3, y + bodyH * 0.72); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + bw - 3, y + bodyH * 0.5); ctx.lineTo(x + 3, y + bodyH * 0.72); ctx.stroke();

  // Belt
  ctx.fillStyle = "#7f1d1d";
  ctx.fillRect(x + 1, y + bodyH * 0.56, bw - 2, 5);
  // Belt buckle
  ctx.fillStyle = "#cbd5e1";
  rrPath(ctx, x + bw / 2 - 5, y + bodyH * 0.555, 10, 6, 2); ctx.fill();
  ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 1; ctx.stroke();
}

// ── Pirate ─────────────────────────────────────────────────────────────────────
function drawPirate(
  ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number,
  facingRight: boolean, _isDashing: boolean, stride: number
) {
  const bodyH = bh * BODY_F;

  // Boot legs
  drawLegs(ctx, x, y, bw, bh, "#7c3e14", stride, LEG_F, "#451f06");
  // Boot cuffs
  ctx.fillStyle = "#a16207";
  ctx.fillRect(x + 1, y + bh * 0.72, 14, 4);
  ctx.fillRect(x + bw - 15, y + bh * 0.72, 14, 4);

  // Coat arms
  drawArms(ctx, x, y, bw, bh, "#c07a4c", stride, BODY_F);
  // Gold cuff trim on arms
  ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(x - 2, y + bodyH * 0.5); ctx.lineTo(x + 6, y + bodyH * 0.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + bw + 2, y + bodyH * 0.5); ctx.lineTo(x + bw - 6, y + bodyH * 0.5); ctx.stroke();

  // Body
  rrPath(ctx, x, y, bw, bodyH, 8);
  const pG = ctx.createLinearGradient(x, y, x, y + bodyH);
  pG.addColorStop(0, "#d08850"); pG.addColorStop(1, "#a86030");
  ctx.fillStyle = pG; ctx.fill();

  // Striped shirt
  ctx.save();
  rrPath(ctx, x, y, bw, bodyH, 8); ctx.clip();
  ctx.fillStyle = "#92400e";
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(x, y + bodyH * 0.44 + i * 8, bw, 4);
  }
  ctx.restore();

  // Coat lapels
  ctx.fillStyle = "#7c2d12";
  ctx.beginPath();
  ctx.moveTo(x + bw * 0.15, y); ctx.lineTo(x + bw * 0.4, y + bodyH * 0.42);
  ctx.lineTo(x + bw * 0.15, y + bodyH * 0.42); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + bw * 0.85, y); ctx.lineTo(x + bw * 0.6, y + bodyH * 0.42);
  ctx.lineTo(x + bw * 0.85, y + bodyH * 0.42); ctx.closePath(); ctx.fill();

  // Tricorn hat (above body)
  ctx.fillStyle = "#1e1b4b";
  ctx.beginPath();
  ctx.moveTo(x - 4, y + 4);
  ctx.lineTo(x + bw + 4, y + 4);
  ctx.lineTo(x + bw * 0.78, y - bodyH * 0.12);
  ctx.lineTo(x + bw * 0.5, y - bodyH * 0.28);
  ctx.lineTo(x + bw * 0.22, y - bodyH * 0.12);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 1.8; ctx.stroke();

  // Skull on hat
  ctx.font = `${Math.round(bodyH * 0.16)}px sans-serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffffff";
  ctx.fillText("☠", x + bw / 2, y - bodyH * 0.1 + 1);
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";

  // Good eye
  const goodX = x + (facingRight ? bw * 0.64 : bw * 0.36 - 8);
  const eyeY = y + bodyH * 0.28;
  ctx.beginPath(); ctx.arc(goodX, eyeY, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = "#fff"; ctx.fill();
  ctx.beginPath(); ctx.arc(goodX + (facingRight ? 1 : -1), eyeY + 1, 2.5, 0, Math.PI * 2);
  ctx.fillStyle = "#1e293b"; ctx.fill();
  ctx.beginPath(); ctx.arc(goodX - 1.5, eyeY - 1.5, 1.2, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.fill();

  // Eyepatch
  const patchX = x + (facingRight ? bw * 0.3 : bw * 0.7);
  ctx.fillStyle = "#1e1b4b";
  ctx.beginPath(); ctx.ellipse(patchX, eyeY, 5.5, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#92400e"; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(patchX - 4, eyeY - 4); ctx.lineTo(patchX - 7, eyeY - 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(patchX + 4, eyeY - 4); ctx.lineTo(patchX + 7, eyeY - 8); ctx.stroke();

  // Gold earring
  const earX = facingRight ? x - 1 : x + bw + 1;
  ctx.save();
  ctx.shadowColor = "#fbbf24"; ctx.shadowBlur = 5;
  ctx.fillStyle = "#fbbf24";
  ctx.beginPath(); ctx.arc(earX, eyeY + 5, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0; ctx.restore();
}

// ── Robot ──────────────────────────────────────────────────────────────────────
function drawRobot(
  ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number,
  facingRight: boolean, _isDashing: boolean, time: number, stride: number
) {
  const bodyH = bh * BODY_F;

  // Mechanical legs with piston detail
  drawLegs(ctx, x, y, bw, bh, "#475569", stride, LEG_F, "#334155");
  // Piston cylinders on legs
  ctx.fillStyle = "#64748b";
  ctx.fillRect(x + 5, y + bh * 0.64, 5, 5);
  ctx.fillRect(x + bw - 12, y + bh * 0.64, 5, 5);
  ctx.fillStyle = "#22d3ee";
  ctx.fillRect(x + 6, y + bh * 0.64, 3, 2);
  ctx.fillRect(x + bw - 11, y + bh * 0.64, 3, 2);

  // Arm hydraulics
  drawArms(ctx, x, y, bw, bh, "#64748b", stride, BODY_F);
  // Arm joint bolts
  ctx.fillStyle = "#94a3b8";
  ctx.beginPath(); ctx.arc(x + 3, y + bodyH * 0.41, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + bw - 3, y + bodyH * 0.41, 2.5, 0, Math.PI * 2); ctx.fill();

  // Main body
  rrPath(ctx, x, y, bw, bodyH, 4);
  const bodyG = ctx.createLinearGradient(x, y, x + bw, y + bodyH);
  bodyG.addColorStop(0, "#cbd5e1"); bodyG.addColorStop(0.4, "#64748b"); bodyG.addColorStop(1, "#334155");
  ctx.fillStyle = bodyG; ctx.fill();
  ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 1; ctx.stroke();

  // Face plate
  ctx.fillStyle = "#e2e8f0";
  ctx.fillRect(x + 3, y + 3, bw - 6, bodyH * 0.46);
  ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 0.8;
  ctx.strokeRect(x + 3, y + 3, bw - 6, bodyH * 0.46);

  // Antenna
  const antX = x + bw / 2;
  ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(antX, y); ctx.lineTo(antX, y - 12); ctx.stroke();
  ctx.save();
  const blinkAlpha = 0.6 + 0.4 * Math.abs(Math.sin(time * 5.5));
  ctx.globalAlpha = blinkAlpha;
  ctx.shadowColor = "#22d3ee"; ctx.shadowBlur = 8;
  ctx.fillStyle = "#22d3ee";
  ctx.beginPath(); ctx.arc(antX, y - 13, 4, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0; ctx.restore();

  // LED eye panels (square, glowing)
  const eyeX = x + (facingRight ? bw * 0.62 : bw * 0.38 - 11);
  const eyeY = y + bodyH * 0.17;
  ctx.save();
  ctx.shadowColor = "#22d3ee"; ctx.shadowBlur = 10;
  ctx.fillStyle = "#22d3ee";
  ctx.fillRect(eyeX - 5.5, eyeY - 4, 11, 8);
  ctx.shadowBlur = 0; ctx.restore();
  // LED scan line
  ctx.fillStyle = "#0e7490";
  ctx.fillRect(eyeX - 5.5, eyeY, 11, 2.5);

  // Speaker grill
  ctx.fillStyle = "#334155";
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(x + 4 + i * 6, y + bodyH * 0.39, 4, 6);
  }

  // Center seam
  ctx.strokeStyle = "#475569"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x + bw / 2, y + bodyH * 0.5); ctx.lineTo(x + bw / 2, y + bodyH - 4); ctx.stroke();

  // Power bar panel
  ctx.fillStyle = "#1e293b";
  rrPath(ctx, x + 4, y + bodyH * 0.54, bw - 8, bodyH * 0.32, 3); ctx.fill();
  // Charge bars
  ctx.fillStyle = "#22d3ee";
  ctx.fillRect(x + 7, y + bodyH * 0.58, (bw - 14) * 0.75, 4);
  ctx.fillStyle = "#67e8f9";
  ctx.fillRect(x + 7, y + bodyH * 0.64, (bw - 14) * 0.48, 3);
  ctx.fillStyle = "#06b6d4";
  ctx.fillRect(x + 7, y + bodyH * 0.70, (bw - 14) * 0.28, 3);

  // Corner rivets
  ctx.fillStyle = "#94a3b8";
  for (const [rx, ry] of [[x + 4, y + 4], [x + bw - 4, y + 4], [x + 4, y + bodyH - 4], [x + bw - 4, y + bodyH - 4]] as [number, number][]) {
    ctx.beginPath(); ctx.arc(rx, ry, 2.5, 0, Math.PI * 2); ctx.fill();
  }
}

// ── Void Entity ───────────────────────────────────────────────────────────────
function drawVoid(
  ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number,
  facingRight: boolean, isDashing: boolean, time: number, stride: number, velX: number
) {
  const bodyH = bh * BODY_F;
  const cx = x + bw / 2;
  const cy = y + bodyH / 2;
  const pulse = Math.sin(time * 2.8) * 0.5 + 0.5;
  const fastPulse = Math.sin(time * 6.0) * 0.5 + 0.5;

  // Outer void aura
  ctx.save();
  const aura = ctx.createRadialGradient(cx, cy, 2, cx, cy, bw * 1.05);
  aura.addColorStop(0,   `rgba(180,0,255,${0.28 + pulse * 0.12})`);
  aura.addColorStop(0.5, `rgba(100,0,200,${0.12 + pulse * 0.06})`);
  aura.addColorStop(1,   "rgba(0,0,0,0)");
  ctx.fillStyle = aura;
  ctx.shadowColor = "#aa00ff";
  ctx.shadowBlur = 18 + pulse * 12;
  ctx.beginPath();
  ctx.ellipse(cx, cy - bodyH * 0.05, bw * 0.92, bodyH * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Legs — near-black with purple shimmer
  drawLegs(ctx, x, y, bw, bh, "#0a0015", stride, LEG_F, "#1a0030");
  ctx.save();
  ctx.globalAlpha = 0.35 + pulse * 0.2;
  drawLegs(ctx, x, y, bw, bh, "#7700cc", stride, LEG_F);
  ctx.globalAlpha = 1;
  ctx.restore();

  // Arms
  drawArms(ctx, x, y, bw, bh, "#0a0015", stride, BODY_F);

  // Body — void black with purple/magenta gradient
  rrPath(ctx, x, y, bw, bodyH, 8);
  const bG = ctx.createLinearGradient(x, y, x + bw, y + bodyH);
  bG.addColorStop(0,   "#1a0035");
  bG.addColorStop(0.5, "#060012");
  bG.addColorStop(1,   "#100020");
  ctx.save();
  ctx.shadowColor = "#9900ff";
  ctx.shadowBlur = 10 + pulse * 10;
  ctx.fillStyle = bG;
  ctx.fill();
  ctx.restore();

  // Void rift cracks on body
  ctx.save();
  const crackAlpha = 0.25 + pulse * 0.35;
  ctx.strokeStyle = `rgba(210,80,255,${crackAlpha})`;
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(x + bw * 0.18, y + bodyH * 0.28); ctx.lineTo(x + bw * 0.48, y + bodyH * 0.72); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + bw * 0.72, y + bodyH * 0.22); ctx.lineTo(x + bw * 0.38, y + bodyH * 0.68); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + bw * 0.3, y + bodyH * 0.48); ctx.lineTo(x + bw * 0.7, y + bodyH * 0.55); ctx.stroke();
  // Glow on cracks
  ctx.shadowColor = "#dd44ff"; ctx.shadowBlur = 6;
  ctx.strokeStyle = `rgba(230,130,255,${crackAlpha * 0.6})`;
  ctx.lineWidth = 0.5;
  ctx.beginPath(); ctx.moveTo(x + bw * 0.18, y + bodyH * 0.28); ctx.lineTo(x + bw * 0.48, y + bodyH * 0.72); ctx.stroke();
  ctx.restore();

  // Primary glowing eye
  const eyeX = x + (facingRight ? bw * 0.63 : bw * 0.37 - 8);
  const eyeY = y + bodyH * 0.27;
  ctx.save();
  ctx.shadowColor = "#ff00ff";
  ctx.shadowBlur = 16 + fastPulse * 10;
  ctx.beginPath(); ctx.arc(eyeX, eyeY, 6.5, 0, Math.PI * 2);
  ctx.fillStyle = "#cc00ff"; ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.arc(eyeX + (facingRight ? 1.5 : -1.5), eyeY + 1, 2.8, 0, Math.PI * 2);
  ctx.fillStyle = "#0a0015"; ctx.fill();
  ctx.beginPath(); ctx.arc(eyeX - 2, eyeY - 2, 1.5, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,200,255,0.8)"; ctx.fill();

  // Secondary eye (void entities have two)
  const eye2X = x + (facingRight ? bw * 0.34 : bw * 0.66);
  ctx.save();
  ctx.shadowColor = "#ff00ff";
  ctx.shadowBlur = 10 + fastPulse * 7;
  ctx.beginPath(); ctx.arc(eye2X, eyeY + 2, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = "#9900cc"; ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.arc(eye2X, eyeY + 2, 1.8, 0, Math.PI * 2);
  ctx.fillStyle = "#0a0015"; ctx.fill();

  // Orbiting void particles
  const numP = isDashing ? 10 : 6;
  for (let i = 0; i < numP; i++) {
    const angle = time * (isDashing ? 4.5 : 2.5) + (i / numP) * Math.PI * 2;
    const orbitR = bw * (0.68 + Math.sin(time * 1.5 + i) * 0.08);
    const orbitY = bodyH * (0.38 + Math.sin(time * 1.2 + i * 0.7) * 0.08);
    const px = cx + Math.cos(angle) * orbitR;
    const py = (y + orbitY) + Math.sin(angle) * (bodyH * 0.34);
    const ps = 1.5 + (i % 3) * 0.7;
    const alpha = 0.45 + 0.45 * Math.sin(time * 3.2 + i);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.shadowColor = "#cc00ff"; ctx.shadowBlur = 7;
    ctx.fillStyle = i % 2 === 0 ? "#cc00ff" : "#ff55ff";
    ctx.beginPath(); ctx.arc(px, py, ps, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Void motion streaks when running
  if (Math.abs(velX) > 30) {
    const dir = velX > 0 ? -1 : 1;
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const alpha = 0.08 + 0.08 * i;
      const len = 16 + i * 14;
      ctx.globalAlpha = alpha;
      const streak = ctx.createLinearGradient(cx, 0, cx + dir * len, 0);
      streak.addColorStop(0, "rgba(180,0,255,0.7)");
      streak.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = streak;
      ctx.fillRect(cx, y + bodyH * (0.18 + i * 0.16), dir * len, 4 - i * 0.5);
    }
    ctx.restore();
  }

  // Dash burst — void explosion ring
  if (isDashing) {
    ctx.save();
    ctx.globalAlpha = 0.55 + fastPulse * 0.25;
    ctx.shadowColor = "#ff00ff"; ctx.shadowBlur = 22;
    ctx.strokeStyle = "#cc00ff"; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy - bodyH * 0.05, bw * 0.72 + fastPulse * 8, bodyH * 0.52 + fastPulse * 5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

// ── Champion / Crown ──────────────────────────────────────────────────────────
function drawCrown(
  ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number,
  facingRight: boolean, isDashing: boolean, time: number, stride: number, velX: number
) {
  const bodyH = bh * BODY_F;
  const cx = x + bw / 2;
  const pulse = Math.sin(time * 2.2) * 0.5 + 0.5;
  const fastPulse = Math.sin(time * 5.5) * 0.5 + 0.5;

  // Golden outer aura
  ctx.save();
  const aura = ctx.createRadialGradient(cx, y + bodyH * 0.5, 2, cx, y + bodyH * 0.5, bw * 1.1);
  aura.addColorStop(0,   `rgba(250,204,21,${0.22 + pulse * 0.1})`);
  aura.addColorStop(0.5, `rgba(234,179,8,${0.1 + pulse * 0.05})`);
  aura.addColorStop(1,   "rgba(0,0,0,0)");
  ctx.fillStyle = aura;
  ctx.shadowColor = "#fbbf24"; ctx.shadowBlur = 20 + pulse * 12;
  ctx.beginPath();
  ctx.ellipse(cx, y + bodyH * 0.5, bw * 0.95, bodyH * 0.7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Legs — rich amber/gold
  drawLegs(ctx, x, y, bw, bh, "#b45309", stride, LEG_F, "#92400e");
  // Gold trim on legs
  ctx.save();
  ctx.globalAlpha = 0.45 + pulse * 0.2;
  drawLegs(ctx, x, y, bw, bh, "#fbbf24", stride, LEG_F);
  ctx.globalAlpha = 1;
  ctx.restore();

  // Arms — amber
  drawArms(ctx, x, y, bw, bh, "#b45309", stride, BODY_F);

  // Body — golden gradient
  rrPath(ctx, x, y, bw, bodyH, 8);
  const bG = ctx.createLinearGradient(x, y, x + bw, y + bodyH);
  bG.addColorStop(0,   "#fde68a");
  bG.addColorStop(0.35, "#facc15");
  bG.addColorStop(0.75, "#d97706");
  bG.addColorStop(1,   "#b45309");
  ctx.save();
  ctx.shadowColor = "#fbbf24"; ctx.shadowBlur = 12 + pulse * 10;
  ctx.fillStyle = bG; ctx.fill();
  ctx.restore();

  // Sheen highlight on upper body
  ctx.save();
  rrPath(ctx, x, y, bw, bodyH, 8); ctx.clip();
  const sheen = ctx.createLinearGradient(x, y, x + bw * 0.6, y + bodyH * 0.4);
  sheen.addColorStop(0, "rgba(255,255,255,0.28)");
  sheen.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = sheen;
  ctx.fillRect(x, y, bw, bodyH * 0.55);
  ctx.restore();

  // Star/sparkle accent on chest
  const starX = cx; const starY = y + bodyH * 0.62;
  const starR = 4.5 + pulse * 1.5;
  ctx.save();
  ctx.shadowColor = "#fef08a"; ctx.shadowBlur = 14 + pulse * 8;
  ctx.fillStyle = "#fef08a";
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + time * 1.2;
    const r = i % 2 === 0 ? starR : starR * 0.42;
    ctx.lineTo(starX + Math.cos(a) * r, starY + Math.sin(a) * r);
  }
  ctx.closePath(); ctx.fill();
  ctx.restore();

  // Glowing amber eyes
  const eyeX = x + (facingRight ? bw * 0.63 : bw * 0.37 - 8);
  const eyeY = y + bodyH * 0.28;
  ctx.save();
  ctx.shadowColor = "#fef08a"; ctx.shadowBlur = 14 + fastPulse * 8;
  ctx.beginPath(); ctx.arc(eyeX, eyeY, 6, 0, Math.PI * 2);
  ctx.fillStyle = "#fef08a"; ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.arc(eyeX + (facingRight ? 1.5 : -1.5), eyeY + 1, 2.6, 0, Math.PI * 2);
  ctx.fillStyle = "#78350f"; ctx.fill();
  ctx.beginPath(); ctx.arc(eyeX - 1.8, eyeY - 1.8, 1.4, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.85)"; ctx.fill();

  // Floating gold sparkle particles
  for (let i = 0; i < 7; i++) {
    const angle = time * 1.8 + (i / 7) * Math.PI * 2;
    const r = bw * (0.7 + Math.sin(time * 1.3 + i) * 0.09);
    const px = cx + Math.cos(angle) * r;
    const py = (y + bodyH * 0.42) + Math.sin(angle) * (bodyH * 0.36);
    const ps = 1.5 + (i % 3) * 0.8;
    const alpha = 0.4 + 0.5 * Math.sin(time * 2.8 + i);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.shadowColor = "#fbbf24"; ctx.shadowBlur = 8;
    ctx.fillStyle = i % 3 === 0 ? "#fef08a" : i % 3 === 1 ? "#fbbf24" : "#f59e0b";
    ctx.beginPath(); ctx.arc(px, py, ps, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Motion gold streaks when running
  if (Math.abs(velX) > 30) {
    const dir = velX > 0 ? -1 : 1;
    ctx.save();
    for (let i = 0; i < 4; i++) {
      ctx.globalAlpha = 0.07 + 0.07 * i;
      const len = 14 + i * 13;
      const streak = ctx.createLinearGradient(cx, 0, cx + dir * len, 0);
      streak.addColorStop(0, "rgba(251,191,36,0.8)");
      streak.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = streak;
      ctx.fillRect(cx, y + bodyH * (0.2 + i * 0.15), dir * len, 4 - i * 0.5);
    }
    ctx.restore();
  }

  // Dash burst — golden ring
  if (isDashing) {
    ctx.save();
    ctx.globalAlpha = 0.6 + fastPulse * 0.25;
    ctx.shadowColor = "#fbbf24"; ctx.shadowBlur = 24;
    ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(cx, y + bodyH * 0.5, bw * 0.74 + fastPulse * 8, bodyH * 0.54 + fastPulse * 5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // ── Crown on top ─────────────────────────────────────────────────────────────
  const crownY = y - 18;          // sits above the body
  const crownW = bw - 4;
  const crownX = x + 2;
  const crownH = 16;
  const bob = Math.sin(time * 2.5) * 1.5; // gentle float

  ctx.save();
  ctx.translate(0, bob);
  ctx.shadowColor = "#fbbf24"; ctx.shadowBlur = 18 + pulse * 10;

  // Crown band (base)
  const bandG = ctx.createLinearGradient(crownX, crownY + crownH - 5, crownX, crownY + crownH + 1);
  bandG.addColorStop(0, "#fbbf24");
  bandG.addColorStop(1, "#b45309");
  ctx.fillStyle = bandG;
  rrPath(ctx, crownX, crownY + crownH - 5, crownW, 8, 2);
  ctx.fill();

  // Crown main shape (three peaks via path)
  const peakTip = crownY - 2;
  const midPeakX = crownX + crownW / 2;
  const leftPeakX = crownX + crownW * 0.12;
  const rightPeakX = crownX + crownW * 0.88;
  const valleyY = crownY + crownH * 0.55;

  ctx.beginPath();
  ctx.moveTo(crownX, crownY + crownH + 2);
  ctx.lineTo(crownX, valleyY);
  ctx.lineTo(leftPeakX, peakTip + 4);           // left peak
  ctx.lineTo(crownX + crownW * 0.33, valleyY);
  ctx.lineTo(midPeakX, peakTip);                 // center peak (tallest)
  ctx.lineTo(crownX + crownW * 0.67, valleyY);
  ctx.lineTo(rightPeakX, peakTip + 4);           // right peak
  ctx.lineTo(crownX + crownW, valleyY);
  ctx.lineTo(crownX + crownW, crownY + crownH + 2);
  ctx.closePath();

  const crownG = ctx.createLinearGradient(crownX, peakTip, crownX, crownY + crownH + 2);
  crownG.addColorStop(0,   "#fef08a");
  crownG.addColorStop(0.4, "#facc15");
  crownG.addColorStop(1,   "#d97706");
  ctx.fillStyle = crownG; ctx.fill();

  // Crown outline
  ctx.strokeStyle = "#b45309"; ctx.lineWidth = 1.2; ctx.stroke();

  // Inner sheen on crown
  ctx.save();
  ctx.globalAlpha = 0.3;
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.fillRect(crownX + 3, valleyY + 1, crownW - 6, 4);
  ctx.restore();

  // Gems on peak tips: center=red, sides=blue
  const gems: [number, number, string, string][] = [
    [midPeakX,   peakTip + 1,   "#ef4444", "#7f1d1d"],
    [leftPeakX,  peakTip + 5,   "#3b82f6", "#1e3a8a"],
    [rightPeakX, peakTip + 5,   "#3b82f6", "#1e3a8a"],
  ];
  for (const [gx, gy, fill, dark] of gems) {
    ctx.save();
    ctx.shadowColor = fill; ctx.shadowBlur = 8 + fastPulse * 5;
    ctx.beginPath(); ctx.arc(gx, gy, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = fill; ctx.fill();
    ctx.restore();
    ctx.beginPath(); ctx.arc(gx - 0.8, gy - 0.8, 1.2, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.7)"; ctx.fill();
    ctx.beginPath(); ctx.arc(gx + 0.6, gy + 0.6, 0.8, 0, Math.PI * 2);
    ctx.fillStyle = dark; ctx.fill();
  }

  // Small dots on crown band
  ctx.fillStyle = "#92400e";
  for (let i = 0; i < 5; i++) {
    const dx = crownX + crownW * (0.15 + i * 0.175);
    ctx.beginPath(); ctx.arc(dx, crownY + crownH - 1, 1.5, 0, Math.PI * 2); ctx.fill();
  }

  ctx.restore();
}
