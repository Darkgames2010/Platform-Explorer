import type { Skin } from "./skins";

// ── Low-level helpers ─────────────────────────────────────────────────────────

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

/** Soft blob shape: 1 px inset, nicely rounded corners. */
function blobPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  rrPath(ctx, x + 1, y + 1, w - 2, h - 2, Math.min(w * 0.28, h * 0.2, 9));
}

/** Bottom-shadow strip clipped inside the blob shape. */
function shadowStrip(ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number, alpha = 0.18) {
  ctx.save();
  blobPath(ctx, x, y, bw, bh); ctx.clip();
  ctx.fillStyle = `rgba(0,0,0,${alpha})`;
  ctx.fillRect(x, y + bh * 0.72, bw, bh * 0.28);
  ctx.restore();
}

/** Returns a walk-cycle stride value. */
function getStride(velX: number, onGround: boolean, time: number): number {
  if (!onGround || Math.abs(velX) < 12) return 0;
  return Math.sin(time * 11) * 8;
}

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
  const lOff = Math.max(0, stride);
  const lY = legBase + lOff * 0.6;
  const lH = Math.max(fullH - lOff * 0.6, 6);
  rrPath(ctx, lx, lY, lw, lH, 3);
  ctx.fillStyle = color; ctx.fill();
  const rOff = Math.max(0, -stride);
  const rY = legBase + rOff * 0.6;
  const rH = Math.max(fullH - rOff * 0.6, 6);
  rrPath(ctx, rx, rY, lw, rH, 3);
  ctx.fillStyle = color; ctx.fill();
  if (shoeColor) {
    rrPath(ctx, lx - 2, lY + lH - 4, lw + 5, 8, 3);
    ctx.fillStyle = shoeColor; ctx.fill();
    rrPath(ctx, rx - 2, rY + rH - 4, lw + 5, 8, 3);
    ctx.fillStyle = shoeColor; ctx.fill();
  }
}

function drawArms(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, bw: number, bh: number,
  color: string, stride: number,
  bodyFrac = 0.62
) {
  const armY = y + bh * bodyFrac * 0.45;
  const armH = bh * bodyFrac * 0.28;
  const armW = 7;
  ctx.save();
  ctx.translate(x - 1, armY + stride * 0.5);
  rrPath(ctx, 0, 0, armW, armH, 3); ctx.fillStyle = color; ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(x + bw - armW + 1, armY - stride * 0.5);
  rrPath(ctx, 0, 0, armW, armH, 3); ctx.fillStyle = color; ctx.fill();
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
    case "knight":  drawKnight(ctx, x, y, bw, bh, facingRight, isDashing, time, stride); break;
    case "ghost":   drawGhost(ctx, x, y, bw, bh, facingRight, time); break;
    case "ninja":   drawNinja(ctx, x, y, bw, bh, facingRight, isDashing, time, stride); break;
    case "pirate":  drawPirate(ctx, x, y, bw, bh, facingRight, isDashing, time, stride); break;
    case "robot":   drawRobot(ctx, x, y, bw, bh, facingRight, isDashing, time, stride); break;
    case "void":       drawVoid(ctx, x, y, bw, bh, facingRight, isDashing, time, stride, velX); break;
    case "crown":      drawCrown(ctx, x, y, bw, bh, facingRight, isDashing, time, stride, velX); break;
    case "white_hole": drawWhiteHole(ctx, x, y, bw, bh, facingRight, time); break;
    case "speedrun":   drawSpeedrun(ctx, x, y, bw, bh, facingRight, isDashing, time, skin, stride); break;
    default:           drawClassic(ctx, x, y, bw, bh, facingRight, isDashing, time, skin, stride); break;
  }
}

const BODY_F = 0.62;
const LEG_F  = 0.38;

// ── Classic / Custom ──────────────────────────────────────────────────────────
function drawClassic(
  ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number,
  facingRight: boolean, isDashing: boolean, time: number, skin: Skin, _stride: number
) {
  const breathe = Math.sin(time * 1.8) * 0.7;
  ctx.save(); ctx.translate(0, breathe);

  blobPath(ctx, x, y, bw, bh);
  ctx.fillStyle = skin.bodyColor; ctx.fill();
  shadowStrip(ctx, x, y, bw, bh);

  const eyeX = x + (facingRight ? bw * 0.65 : bw * 0.35 - 6);
  const eyeY = y + bh * 0.28;
  const eyeR = 5;
  ctx.beginPath(); ctx.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2);
  ctx.fillStyle = skin.eyeColor; ctx.fill();
  ctx.beginPath(); ctx.arc(eyeX + (facingRight ? 1.5 : -1.5), eyeY + 1, eyeR * 0.45, 0, Math.PI * 2);
  ctx.fillStyle = skin.pupilColor; ctx.fill();
  if (!isDashing && Math.sin(time * 0.7) > 0.97) {
    ctx.fillStyle = skin.bodyColor; ctx.fillRect(eyeX - eyeR, eyeY - 2, eyeR * 2, 4);
  }
  ctx.beginPath(); ctx.arc(eyeX - 1.5, eyeY - 1.5, 1.8, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.fill();

  ctx.restore();
}

// ── Vampire ───────────────────────────────────────────────────────────────────
function drawVampire(
  ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number,
  facingRight: boolean, _isDashing: boolean, time: number, _stride: number
) {
  const breathe = Math.sin(time * 1.8) * 0.7;
  ctx.save(); ctx.translate(0, breathe);

  blobPath(ctx, x, y, bw, bh);
  ctx.fillStyle = "#3b0764"; ctx.fill();
  shadowStrip(ctx, x, y, bw, bh);

  ctx.fillStyle = "#f0fdf4";
  ctx.fillRect(x + bw * 0.25, y + bh * 0.5, bw * 0.5, bh * 0.1);

  for (const fx of [x + bw * 0.36, x + bw * 0.56]) {
    ctx.beginPath(); ctx.moveTo(fx - 2.5, y + bh * 0.56); ctx.lineTo(fx, y + bh * 0.68); ctx.lineTo(fx + 2.5, y + bh * 0.56);
    ctx.fillStyle = "#f1f5f9"; ctx.closePath(); ctx.fill();
  }

  for (const ex of [x + bw * 0.3, x + bw * 0.68]) {
    ctx.save();
    ctx.shadowColor = "#ef4444"; ctx.shadowBlur = 8;
    ctx.beginPath(); ctx.arc(ex, y + bh * 0.28, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = "#ef4444"; ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.arc(ex, y + bh * 0.28, 1.8, 0, Math.PI * 2);
    ctx.fillStyle = "#7f1d1d"; ctx.fill();
    ctx.beginPath(); ctx.arc(ex - 1.5, y + bh * 0.27, 1.2, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.fill();
  }

  ctx.restore();
}

// ── Zombie ────────────────────────────────────────────────────────────────────
function drawZombie(
  ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number,
  facingRight: boolean, _isDashing: boolean, time: number, _stride: number
) {
  const breathe = Math.sin(time * 1.4) * 0.6;
  ctx.save(); ctx.translate(0, breathe);

  blobPath(ctx, x, y, bw, bh);
  ctx.fillStyle = "#3d6b41"; ctx.fill();
  shadowStrip(ctx, x, y, bw, bh);

  ctx.fillStyle = "rgba(30,50,20,0.55)";
  ctx.fillRect(x + 4, y + bh * 0.28, 12, 9);
  ctx.fillRect(x + bw - 14, y + bh * 0.5, 10, 7);

  ctx.strokeStyle = "#1a2e1a"; ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) {
    const sx = x + 5 + i * 9; const sy = y + bh * 0.34 + i * 2;
    ctx.beginPath(); ctx.moveTo(sx - 2, sy); ctx.lineTo(sx + 2, sy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sx, sy - 2); ctx.lineTo(sx, sy + 2); ctx.stroke();
  }

  const xeX = x + (facingRight ? bw * 0.3 : bw * 0.7);
  const zombEyeY = y + bh * 0.26;
  ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(xeX - 4, zombEyeY - 4); ctx.lineTo(xeX + 4, zombEyeY + 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(xeX + 4, zombEyeY - 4); ctx.lineTo(xeX - 4, zombEyeY + 4); ctx.stroke();

  const bsX = x + (facingRight ? bw * 0.65 : bw * 0.35 - 6);
  ctx.beginPath(); ctx.arc(bsX, zombEyeY, 5, 0, Math.PI * 2);
  ctx.fillStyle = "#fecaca"; ctx.fill();
  ctx.beginPath(); ctx.arc(bsX + (facingRight ? 1 : -1), zombEyeY + 1, 2.2, 0, Math.PI * 2);
  ctx.fillStyle = "#1e293b"; ctx.fill();
  ctx.beginPath(); ctx.arc(bsX - 1.2, zombEyeY - 1.2, 1.2, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.7)"; ctx.fill();

  ctx.restore();
}

// ── Mummy ─────────────────────────────────────────────────────────────────────
function drawMummy(
  ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number,
  facingRight: boolean, _isDashing: boolean, time: number, _stride: number
) {
  const breathe = Math.sin(time * 1.8) * 0.7;
  ctx.save(); ctx.translate(0, breathe);

  blobPath(ctx, x, y, bw, bh);
  ctx.fillStyle = "#fef3c7"; ctx.fill();

  ctx.save();
  blobPath(ctx, x, y, bw, bh); ctx.clip();
  ctx.fillStyle = "#d5b98e";
  for (let i = 0; i < 6; i++) ctx.fillRect(x, y + bh * 0.1 + i * bh * 0.14, bw, 4);
  ctx.fillStyle = "#c9a96e";
  ctx.fillRect(x, y, bw, bh * 0.16);
  ctx.restore();

  shadowStrip(ctx, x, y, bw, bh, 0.12);

  const mEyeX = x + (facingRight ? bw * 0.64 : bw * 0.36 - 8);
  const mEyeY = y + bh * 0.24;
  ctx.save();
  ctx.shadowColor = "#fbbf24"; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.arc(mEyeX, mEyeY, 5, 0, Math.PI * 2);
  ctx.fillStyle = "#fbbf24"; ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.arc(mEyeX + (facingRight ? 1 : -1), mEyeY + 1, 2.2, 0, Math.PI * 2);
  ctx.fillStyle = "#78350f"; ctx.fill();
  ctx.beginPath(); ctx.arc(mEyeX - 1.5, mEyeY - 1.5, 1.2, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.fill();

  const bxEnd = facingRight ? x + bw - 3 : x + 3;
  const wave = Math.sin(time * 4) * 3;
  ctx.strokeStyle = "#e8d5b0"; ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(bxEnd, y + bh * 0.65);
  ctx.quadraticCurveTo(bxEnd + (facingRight ? 8 : -8) + wave, y + bh * 0.84, bxEnd + wave * 0.4, y + bh + 4);
  ctx.stroke();

  ctx.restore();
}

// ── Knight ────────────────────────────────────────────────────────────────────
function drawKnight(
  ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number,
  facingRight: boolean, _isDashing: boolean, time: number, _stride: number
) {
  const breathe = Math.sin(time * 1.8) * 0.7;
  ctx.save(); ctx.translate(0, breathe);

  blobPath(ctx, x, y, bw, bh);
  ctx.fillStyle = "#94a3b8"; ctx.fill();

  ctx.save();
  blobPath(ctx, x, y, bw, bh); ctx.clip();
  ctx.fillStyle = "rgba(255,255,255,0.2)";
  ctx.fillRect(x + 3, y + 3, bw - 6, bh * 0.22);
  ctx.restore();

  shadowStrip(ctx, x, y, bw, bh);

  ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(x + 3, y + 3); ctx.lineTo(x + bw - 3, y + 3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 3, y + bh * 0.57); ctx.lineTo(x + bw - 3, y + bh * 0.57); ctx.stroke();

  ctx.fillStyle = "#0f172a";
  ctx.fillRect(x + 4, y + bh * 0.29, bw - 8, 6);

  const kEyeDx = facingRight ? bw * 0.14 : -bw * 0.14;
  ctx.save();
  ctx.shadowColor = "#38bdf8"; ctx.shadowBlur = 6;
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(x + bw / 2 + kEyeDx - 5, y + bh * 0.305, 10, 2.5);
  ctx.restore();

  const kEx = x + bw / 2; const kEy = y + bh * 0.74;
  ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(kEx - 5, kEy); ctx.lineTo(kEx + 5, kEy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(kEx, kEy - 5); ctx.lineTo(kEx, kEy + 5); ctx.stroke();

  ctx.restore();
}

// ── Ghost ──────────────────────────────────────────────────────────────────────
function drawGhost(
  ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number,
  facingRight: boolean, time: number
) {
  const bob = Math.sin(time * 2.2) * 3;
  ctx.save(); ctx.translate(0, bob);

  ctx.save();
  ctx.shadowColor = "rgba(199,210,254,0.9)"; ctx.shadowBlur = 18;
  blobPath(ctx, x, y, bw, bh);
  ctx.fillStyle = "rgba(235,240,255,0.92)"; ctx.fill();
  ctx.restore();

  ctx.save();
  blobPath(ctx, x, y, bw, bh); ctx.clip();
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.fillRect(x + 4, y + 4, bw * 0.45, bh * 0.22);
  ctx.restore();

  const gEyeX = x + (facingRight ? bw * 0.62 : bw * 0.38 - 8);
  const gEyeY = y + bh * 0.28;
  ctx.beginPath(); ctx.ellipse(gEyeX, gEyeY, 5, 6.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#312e81"; ctx.fill();
  ctx.beginPath(); ctx.ellipse(gEyeX - 1.5, gEyeY - 2, 2, 2.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fill();

  ctx.beginPath(); ctx.ellipse(x + bw / 2, y + bh * 0.5, 4.5, 3.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#312e81"; ctx.fill();

  ctx.restore();
}

// ── Ninja ──────────────────────────────────────────────────────────────────────
function drawNinja(
  ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number,
  facingRight: boolean, _isDashing: boolean, time: number, _stride: number
) {
  const breathe = Math.sin(time * 1.8) * 0.7;
  ctx.save(); ctx.translate(0, breathe);

  blobPath(ctx, x, y, bw, bh);
  ctx.fillStyle = "#0f172a"; ctx.fill();
  shadowStrip(ctx, x, y, bw, bh, 0.25);

  ctx.save();
  blobPath(ctx, x, y, bw, bh); ctx.clip();
  ctx.fillStyle = "#dc2626";
  ctx.fillRect(x, y + bh * 0.09, bw, bh * 0.11);
  ctx.fillStyle = "rgba(255,100,100,0.35)";
  ctx.fillRect(x, y + bh * 0.09, bw, 3);
  ctx.restore();

  const tailX = facingRight ? x - 3 : x + bw - 3;
  const tw = Math.sin(time * 5) * 2;
  ctx.fillStyle = "#dc2626";
  ctx.fillRect(tailX, y + bh * 0.09, 6, bh * 0.18);
  ctx.beginPath();
  ctx.moveTo(tailX + 3, y + bh * 0.27);
  ctx.quadraticCurveTo(tailX + (facingRight ? -4 : 4) + tw, y + bh * 0.38, tailX + tw, y + bh * 0.44);
  ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 3; ctx.stroke();

  ctx.fillStyle = "#1e293b";
  ctx.fillRect(x + 2, y + bh * 0.26, bw - 4, 9);

  const nEyeX = x + (facingRight ? bw * 0.58 : bw * 0.42 - 10);
  ctx.save();
  ctx.shadowColor = "#ef4444"; ctx.shadowBlur = 7;
  ctx.fillStyle = "#f87171";
  ctx.fillRect(nEyeX - 5, y + bh * 0.28, 10, 3.5);
  ctx.restore();

  ctx.fillStyle = "#7f1d1d";
  ctx.fillRect(x + 1, y + bh * 0.55, bw - 2, 5);

  ctx.restore();
}

// ── Pirate ─────────────────────────────────────────────────────────────────────
function drawPirate(
  ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number,
  facingRight: boolean, _isDashing: boolean, time: number, _stride: number
) {
  const breathe = Math.sin(time * 1.8) * 0.7;
  ctx.save(); ctx.translate(0, breathe);

  blobPath(ctx, x, y, bw, bh);
  ctx.fillStyle = "#c07a4c"; ctx.fill();

  ctx.save();
  blobPath(ctx, x, y, bw, bh); ctx.clip();
  ctx.fillStyle = "#92400e";
  for (let i = 0; i < 3; i++) ctx.fillRect(x, y + bh * 0.44 + i * 8, bw, 4);
  ctx.restore();

  shadowStrip(ctx, x, y, bw, bh);

  ctx.fillStyle = "#1e1b4b";
  ctx.beginPath();
  ctx.moveTo(x - 3, y + 4);
  ctx.lineTo(x + bw + 3, y + 4);
  ctx.lineTo(x + bw * 0.78, y - bh * 0.1);
  ctx.lineTo(x + bw * 0.5, y - bh * 0.24);
  ctx.lineTo(x + bw * 0.22, y - bh * 0.1);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 1.5; ctx.stroke();

  ctx.font = `${Math.round(bh * 0.13)}px sans-serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffffff";
  ctx.fillText("☠", x + bw / 2, y - bh * 0.07);
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";

  const pGoodX = x + (facingRight ? bw * 0.64 : bw * 0.36 - 8);
  const pEyeY = y + bh * 0.27;
  ctx.beginPath(); ctx.arc(pGoodX, pEyeY, 5, 0, Math.PI * 2);
  ctx.fillStyle = "#fff"; ctx.fill();
  ctx.beginPath(); ctx.arc(pGoodX + (facingRight ? 1 : -1), pEyeY + 1, 2.2, 0, Math.PI * 2);
  ctx.fillStyle = "#1e293b"; ctx.fill();
  ctx.beginPath(); ctx.arc(pGoodX - 1.5, pEyeY - 1.5, 1.2, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.fill();

  const patchX = x + (facingRight ? bw * 0.3 : bw * 0.7);
  ctx.fillStyle = "#1e1b4b";
  ctx.beginPath(); ctx.ellipse(patchX, pEyeY, 5, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#92400e"; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(patchX - 4, pEyeY - 4); ctx.lineTo(patchX - 6, pEyeY - 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(patchX + 4, pEyeY - 4); ctx.lineTo(patchX + 6, pEyeY - 7); ctx.stroke();

  const earX = facingRight ? x - 1 : x + bw + 1;
  ctx.save();
  ctx.shadowColor = "#fbbf24"; ctx.shadowBlur = 5;
  ctx.fillStyle = "#fbbf24";
  ctx.beginPath(); ctx.arc(earX, pEyeY + 5, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  ctx.restore();
}

// ── Robot ──────────────────────────────────────────────────────────────────────
function drawRobot(
  ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number,
  facingRight: boolean, _isDashing: boolean, time: number, _stride: number
) {
  const breathe = Math.sin(time * 1.8) * 0.7;
  ctx.save(); ctx.translate(0, breathe);

  blobPath(ctx, x, y, bw, bh);
  ctx.fillStyle = "#64748b"; ctx.fill();

  ctx.save();
  blobPath(ctx, x, y, bw, bh); ctx.clip();
  ctx.fillStyle = "rgba(255,255,255,0.15)";
  ctx.fillRect(x + 3, y + 3, bw - 6, bh * 0.22);
  ctx.fillStyle = "#334155";
  ctx.fillRect(x + 3, y + bh * 0.08, bw - 6, bh * 0.52);
  ctx.restore();

  shadowStrip(ctx, x, y, bw, bh, 0.2);

  const scan = Math.sin(time * 3.5) * 0.5 + 0.5;
  const rEyeX = x + (facingRight ? bw * 0.48 + scan * bw * 0.18 : bw * 0.52 - scan * bw * 0.18);
  ctx.save();
  ctx.shadowColor = "#22d3ee"; ctx.shadowBlur = 8;
  ctx.fillStyle = "#22d3ee";
  ctx.fillRect(x + 5, y + bh * 0.26, bw - 10, 4);
  ctx.fillStyle = "#67e8f9";
  ctx.fillRect(rEyeX - 4, y + bh * 0.255, 8, 5);
  ctx.restore();

  for (let i = 0; i < 4; i++) {
    const alpha = Math.sin(time * 4 + i) * 0.5 + 0.5;
    ctx.globalAlpha = 0.5 + alpha * 0.5;
    ctx.fillStyle = "#22d3ee";
    ctx.fillRect(x + 6 + i * 6, y + bh * 0.44, 4, 4);
  }
  ctx.globalAlpha = 1;

  ctx.fillStyle = "#94a3b8";
  for (const [rx, ry] of [[x + 5, y + 5], [x + bw - 5, y + 5], [x + 5, y + bh - 5], [x + bw - 5, y + bh - 5]] as [number, number][]) {
    ctx.beginPath(); ctx.arc(rx, ry, 2.5, 0, Math.PI * 2); ctx.fill();
  }

  ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x + bw * 0.5, y + 1); ctx.lineTo(x + bw * 0.5, y - 9); ctx.stroke();
  ctx.save();
  ctx.shadowColor = "#22d3ee"; ctx.shadowBlur = 6;
  ctx.fillStyle = "#22d3ee";
  ctx.beginPath(); ctx.arc(x + bw * 0.5, y - 10, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  ctx.restore();
}

// ── Void Entity ───────────────────────────────────────────────────────────────
function drawVoid(
  ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number,
  facingRight: boolean, _isDashing: boolean, time: number, _stride: number, _velX: number
) {
  const pulse     = Math.sin(time * 2.8) * 0.5 + 0.5;
  const fastPulse = Math.sin(time * 6.0) * 0.5 + 0.5;
  const cx = x + bw / 2;
  const cy = y + bh / 2;
  const breathe = Math.sin(time * 1.8) * 0.7;
  ctx.save(); ctx.translate(0, breathe);

  // 1 ── Outer pulsing aura rings
  for (let r = 0; r < 3; r++) {
    const rx = bw * (0.72 + r * 0.28) + pulse * 4;
    const ry = bh * (0.58 + r * 0.22) + pulse * 3;
    const alpha = (0.16 - r * 0.04) * (0.6 + pulse * 0.4);
    ctx.save();
    ctx.shadowColor = "#aa00ff"; ctx.shadowBlur = 14 - r * 3;
    ctx.strokeStyle = `rgba(170,0,255,${alpha})`;
    ctx.lineWidth = 1.8 - r * 0.4;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, time * 0.18 + r * 0.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 2 ── Void tendrils (5 swirling arms)
  for (let t = 0; t < 5; t++) {
    const baseAngle = (t / 5) * Math.PI * 2 + time * 0.9;
    const endX = cx + Math.cos(baseAngle) * bw * 0.75;
    const endY = cy + Math.sin(baseAngle) * bh * 0.62;
    const cpX  = cx + Math.cos(baseAngle + 1.1) * bw * 0.45;
    const cpY  = cy + Math.sin(baseAngle + 1.1) * bh * 0.38;
    const alpha = 0.13 + 0.09 * Math.sin(time * 2.2 + t);
    ctx.save();
    ctx.shadowColor = "#bb00ff"; ctx.shadowBlur = 8;
    ctx.strokeStyle = `rgba(190,0,255,${alpha})`;
    ctx.lineWidth = 1.4 + pulse * 0.6;
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(cpX, cpY, endX, endY);
    ctx.stroke();
    ctx.restore();
  }

  // 3 ── Main glowing blob
  ctx.save();
  ctx.shadowColor = "#aa00ff"; ctx.shadowBlur = 26 + pulse * 18;
  blobPath(ctx, x, y, bw, bh);
  ctx.fillStyle = "#0a0015"; ctx.fill();
  ctx.restore();

  // 4 ── Inner void shimmer
  ctx.save();
  blobPath(ctx, x, y, bw, bh); ctx.clip();
  ctx.fillStyle = `rgba(130,0,220,${0.07 + pulse * 0.07})`;
  ctx.fillRect(x, y, bw, bh);
  ctx.restore();

  shadowStrip(ctx, x, y, bw, bh, 0.22);

  // 5 ── Rift cracks + lightning micro-arcs
  const crackAlpha = 0.35 + pulse * 0.35;
  ctx.save();
  ctx.strokeStyle = `rgba(210,80,255,${crackAlpha})`; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.moveTo(x + bw * 0.18, y + bh * 0.2); ctx.lineTo(x + bw * 0.48, y + bh * 0.7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + bw * 0.72, y + bh * 0.18); ctx.lineTo(x + bw * 0.38, y + bh * 0.65); ctx.stroke();
  ctx.shadowColor = "#ff88ff"; ctx.shadowBlur = 5;
  ctx.strokeStyle = `rgba(255,150,255,${crackAlpha * 0.65})`; ctx.lineWidth = 0.5;
  ctx.beginPath(); ctx.moveTo(x + bw * 0.18, y + bh * 0.2); ctx.lineTo(x + bw * 0.48, y + bh * 0.7); ctx.stroke();
  // jagged lightning sparks along first crack
  for (let j = 0; j < 3; j++) {
    const t2 = (j + 1) / 4;
    const jx = x + bw * (0.18 + t2 * 0.3) + Math.sin(time * 10 + j * 2.1) * 2.5;
    const jy = y + bh * (0.2  + t2 * 0.5);
    ctx.beginPath();
    ctx.moveTo(jx, jy);
    ctx.lineTo(jx + Math.sin(time * 14 + j) * 4, jy + bh * 0.07);
    ctx.stroke();
  }
  ctx.restore();

  // 6 ── Eyes
  const vEyeX = x + (facingRight ? bw * 0.63 : bw * 0.37 - 8);
  const vEyeY = y + bh * 0.27;
  ctx.save();
  ctx.shadowColor = "#ff00ff"; ctx.shadowBlur = 18 + fastPulse * 12;
  ctx.beginPath(); ctx.arc(vEyeX, vEyeY, 6, 0, Math.PI * 2);
  ctx.fillStyle = "#cc00ff"; ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.arc(vEyeX + (facingRight ? 1.5 : -1.5), vEyeY + 1, 2.5, 0, Math.PI * 2);
  ctx.fillStyle = "#0a0015"; ctx.fill();
  ctx.beginPath(); ctx.arc(vEyeX - 2, vEyeY - 2, 1.5, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,200,255,0.8)"; ctx.fill();

  const vEye2X = x + (facingRight ? bw * 0.34 : bw * 0.66);
  ctx.save();
  ctx.shadowColor = "#ff00ff"; ctx.shadowBlur = 12 + fastPulse * 8;
  ctx.beginPath(); ctx.arc(vEye2X, vEyeY + 2, 4, 0, Math.PI * 2);
  ctx.fillStyle = "#9900cc"; ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.arc(vEye2X, vEyeY + 2, 1.6, 0, Math.PI * 2);
  ctx.fillStyle = "#0a0015"; ctx.fill();

  // 7 ── Inner fast-orbit ring (5 particles)
  for (let i = 0; i < 5; i++) {
    const angle = time * 3.6 + (i / 5) * Math.PI * 2;
    const px = cx + Math.cos(angle) * bw * 0.62;
    const py = cy + Math.sin(angle) * bh * 0.5;
    ctx.save();
    ctx.globalAlpha = 0.65 + 0.3 * Math.sin(time * 4.5 + i);
    ctx.shadowColor = "#cc00ff"; ctx.shadowBlur = 9;
    ctx.fillStyle = "#ff55ff";
    ctx.beginPath(); ctx.arc(px, py, 1.6 + fastPulse * 0.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // 8 ── Outer slow-orbit ring (4 larger particles)
  for (let i = 0; i < 4; i++) {
    const angle = time * 1.9 + (i / 4) * Math.PI * 2;
    const px = cx + Math.cos(angle) * bw * 0.92;
    const py = cy + Math.sin(angle) * bh * 0.72;
    ctx.save();
    ctx.globalAlpha = 0.42 + 0.3 * Math.sin(time * 2.5 + i);
    ctx.shadowColor = "#9900cc"; ctx.shadowBlur = 12;
    ctx.fillStyle = i % 2 === 0 ? "#cc00ff" : "#ff00ff";
    ctx.beginPath(); ctx.arc(px, py, 2.8 + pulse * 0.9, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // 9 ── Scattered void energy sparks
  for (let i = 0; i < 7; i++) {
    const angle = time * 1.3 + (i / 7) * Math.PI * 2;
    const r = bw * 0.32 + Math.sin(time * 2.8 + i * 1.2) * bw * 0.18;
    const sx = cx + Math.cos(angle) * r;
    const sy = cy + Math.sin(angle * 1.4) * r * 0.75;
    ctx.save();
    ctx.globalAlpha = 0.25 + 0.3 * Math.sin(time * 5.5 + i);
    ctx.fillStyle = "#ee00ff";
    ctx.beginPath(); ctx.arc(sx, sy, 1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

// ── Champion / Crown ──────────────────────────────────────────────────────────
function drawCrown(
  ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number,
  facingRight: boolean, _isDashing: boolean, time: number, _stride: number, _velX: number
) {
  const pulse     = Math.sin(time * 2.2) * 0.5 + 0.5;
  const fastPulse = Math.sin(time * 5.5) * 0.5 + 0.5;
  const cx = x + bw / 2;
  const cy = y + bh / 2;
  const breathe = Math.sin(time * 1.8) * 0.7;
  ctx.save(); ctx.translate(0, breathe);

  // 1 ── Rotating golden radiant rays (behind blob)
  ctx.save();
  ctx.shadowColor = "#fbbf24"; ctx.shadowBlur = 22;
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + time * 0.45;
    const rayLen = bw * 0.68 + pulse * bw * 0.22;
    const alpha = 0.10 + 0.07 * Math.sin(time * 3.2 + i);
    ctx.strokeStyle = `rgba(251,191,36,${alpha})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * rayLen, cy + Math.sin(angle) * rayLen * 0.85);
    ctx.stroke();
  }
  ctx.restore();

  // 2 ── Main golden blob
  ctx.save();
  ctx.shadowColor = "#fbbf24"; ctx.shadowBlur = 24 + pulse * 16;
  blobPath(ctx, x, y, bw, bh);
  ctx.fillStyle = "#d97706"; ctx.fill();
  ctx.restore();

  // 3 ── Rainbow prismatic shimmer + top highlight
  ctx.save();
  blobPath(ctx, x, y, bw, bh); ctx.clip();
  const hue = (time * 45) % 360;
  const shimG = ctx.createLinearGradient(x, y, x + bw, y + bh);
  shimG.addColorStop(0,   `hsla(${hue},           100%,75%,0.13)`);
  shimG.addColorStop(0.5, `hsla(${(hue+120)%360}, 100%,75%,0.08)`);
  shimG.addColorStop(1,   `hsla(${(hue+240)%360}, 100%,75%,0.13)`);
  ctx.fillStyle = shimG; ctx.fillRect(x, y, bw, bh);
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.fillRect(x + 3, y + 3, bw - 6, bh * 0.2);
  ctx.restore();

  shadowStrip(ctx, x, y, bw, bh, 0.12);

  // 4 ── Rotating star on chest
  const starX = cx; const starY = y + bh * 0.62;
  const starR = 4.5 + pulse * 2;
  ctx.save();
  ctx.shadowColor = "#fef08a"; ctx.shadowBlur = 16 + pulse * 10;
  ctx.fillStyle = "#fef08a";
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + time * 1.4;
    const r = i % 2 === 0 ? starR : starR * 0.38;
    i === 0 ? ctx.moveTo(starX + Math.cos(a) * r, starY + Math.sin(a) * r)
            : ctx.lineTo(starX + Math.cos(a) * r, starY + Math.sin(a) * r);
  }
  ctx.closePath(); ctx.fill(); ctx.restore();

  // 5 ── Glowing amber eye
  const cEyeX = x + (facingRight ? bw * 0.63 : bw * 0.37 - 8);
  const cEyeY = y + bh * 0.27;
  ctx.save();
  ctx.shadowColor = "#fef08a"; ctx.shadowBlur = 18 + fastPulse * 10;
  ctx.beginPath(); ctx.arc(cEyeX, cEyeY, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = "#fef08a"; ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.arc(cEyeX + (facingRight ? 1.5 : -1.5), cEyeY + 1, 2.3, 0, Math.PI * 2);
  ctx.fillStyle = "#78350f"; ctx.fill();
  ctx.beginPath(); ctx.arc(cEyeX - 1.5, cEyeY - 1.5, 1.2, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.85)"; ctx.fill();

  // 6 ── Inner fast-orbit sparkles (5)
  for (let i = 0; i < 5; i++) {
    const angle = time * 2.9 + (i / 5) * Math.PI * 2;
    const px = cx + Math.cos(angle) * bw * 0.68;
    const py = cy + Math.sin(angle) * bh * 0.5;
    ctx.save();
    ctx.globalAlpha = 0.65 + 0.3 * Math.sin(time * 4 + i);
    ctx.shadowColor = "#fef08a"; ctx.shadowBlur = 9;
    ctx.fillStyle = "#fff9c4";
    ctx.beginPath(); ctx.arc(px, py, 1.8 + fastPulse * 0.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // 7 ── Outer slow-orbit sparkles (4 larger)
  for (let i = 0; i < 4; i++) {
    const angle = time * 1.6 + (i / 4) * Math.PI * 2;
    const px = cx + Math.cos(angle) * bw * 0.98;
    const py = cy + Math.sin(angle) * bh * 0.7;
    ctx.save();
    ctx.globalAlpha = 0.42 + 0.35 * Math.sin(time * 2.2 + i);
    ctx.shadowColor = "#fbbf24"; ctx.shadowBlur = 12;
    ctx.fillStyle = "#facc15";
    ctx.beginPath(); ctx.arc(px, py, 2.8 + pulse * 1.0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // 8 ── Falling gold dust
  for (let i = 0; i < 9; i++) {
    const phase = ((time * 0.75 + i * 0.68) % 1 + 1) % 1;
    const dustX = x + bw * ((i * 0.143) % 1);
    const dustY = y - 4 + phase * (bh + 10);
    ctx.save();
    ctx.globalAlpha = Math.sin(phase * Math.PI) * 0.65;
    ctx.fillStyle = "#fef08a";
    ctx.beginPath(); ctx.arc(dustX, dustY, 1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // 9 ── Floating crown on top
  const crownY = y - 16;
  const crownW = bw - 4;
  const crownX = x + 2;
  const crownH = 15;
  const bob = Math.sin(time * 2.5) * 1.5;
  ctx.save();
  ctx.translate(0, bob);
  ctx.shadowColor = "#fbbf24"; ctx.shadowBlur = 20 + pulse * 12;

  const valleyY = crownY + crownH * 0.55;
  ctx.beginPath();
  ctx.moveTo(crownX,            crownY + crownH + 2);
  ctx.lineTo(crownX,            valleyY);
  ctx.lineTo(crownX + crownW * 0.12, crownY);
  ctx.lineTo(crownX + crownW * 0.33, valleyY);
  ctx.lineTo(crownX + crownW * 0.5,  crownY - 4);
  ctx.lineTo(crownX + crownW * 0.67, valleyY);
  ctx.lineTo(crownX + crownW * 0.88, crownY);
  ctx.lineTo(crownX + crownW,        valleyY);
  ctx.lineTo(crownX + crownW,        crownY + crownH + 2);
  ctx.closePath();
  const crownG = ctx.createLinearGradient(crownX, crownY - 4, crownX, crownY + crownH + 2);
  crownG.addColorStop(0, "#fef08a"); crownG.addColorStop(0.4, "#facc15"); crownG.addColorStop(1, "#d97706");
  ctx.fillStyle = crownG; ctx.fill();
  ctx.strokeStyle = "#b45309"; ctx.lineWidth = 1; ctx.stroke();

  // Crown gems with pulsing halos
  for (const [gx, gy, fill] of [
    [crownX + crownW * 0.5,  crownY - 3, "#ef4444"],
    [crownX + crownW * 0.12, crownY + 1, "#60a5fa"],
    [crownX + crownW * 0.88, crownY + 1, "#60a5fa"],
  ] as [number, number, string][]) {
    // halo ring
    ctx.save();
    ctx.globalAlpha = 0.3 + fastPulse * 0.35;
    ctx.strokeStyle = fill; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(gx, gy, 4.5 + fastPulse * 2, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    // gem
    ctx.save();
    ctx.shadowColor = fill; ctx.shadowBlur = 9 + fastPulse * 6;
    ctx.beginPath(); ctx.arc(gx, gy, 2.8, 0, Math.PI * 2);
    ctx.fillStyle = fill; ctx.fill(); ctx.restore();
  }

  // Light beam from crown top center
  ctx.save();
  ctx.globalAlpha = 0.08 + pulse * 0.06;
  const beamG = ctx.createLinearGradient(cx, crownY - 4, cx, crownY - 28);
  beamG.addColorStop(0, "#fef08a"); beamG.addColorStop(1, "rgba(254,240,138,0)");
  ctx.fillStyle = beamG;
  ctx.fillRect(cx - 4, crownY - 28, 8, 28);
  ctx.restore();

  ctx.restore(); // crown bob

  ctx.restore(); // breathe
}

// ── White Hole ────────────────────────────────────────────────────────────────
function drawWhiteHole(
  ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number,
  facingRight: boolean, time: number
) {
  const pulse     = Math.sin(time * 2.4) * 0.5 + 0.5;
  const fastPulse = Math.sin(time * 7.0) * 0.5 + 0.5;
  const cx = x + bw / 2;
  const cy = y + bh / 2;
  const breathe = Math.sin(time * 1.8) * 0.6;
  ctx.save(); ctx.translate(0, breathe);

  // 1 ── Outer luminous halos (white/pale-cyan ellipses rotating in opposite dirs)
  for (let r = 0; r < 3; r++) {
    const rx = bw * (0.74 + r * 0.30) + pulse * 3;
    const ry = bh * (0.60 + r * 0.20) + pulse * 2;
    const alpha = (0.22 - r * 0.05) * (0.55 + pulse * 0.45);
    ctx.save();
    ctx.shadowColor = "#e0f9ff"; ctx.shadowBlur = 16 - r * 3;
    ctx.strokeStyle = `rgba(224,249,255,${alpha})`;
    ctx.lineWidth = 2.2 - r * 0.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, -time * 0.22 + r * 0.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 2 ── Inward-spiraling gravitational arcs
  for (let t = 0; t < 4; t++) {
    const baseAngle = (t / 4) * Math.PI * 2 - time * 0.8;
    const endX = cx + Math.cos(baseAngle) * bw * 0.72;
    const endY = cy + Math.sin(baseAngle) * bh * 0.58;
    const cpX  = cx + Math.cos(baseAngle - 1.2) * bw * 0.38;
    const cpY  = cy + Math.sin(baseAngle - 1.2) * bh * 0.30;
    const alpha = 0.12 + 0.08 * Math.sin(time * 2.8 + t);
    ctx.save();
    ctx.shadowColor = "#ffffff"; ctx.shadowBlur = 6;
    ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
    ctx.lineWidth = 1.2 + pulse * 0.5;
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(cpX, cpY, endX, endY);
    ctx.stroke();
    ctx.restore();
  }

  // 3 ── Main body: brilliant white with intense glow
  ctx.save();
  ctx.shadowColor = "#ffffff"; ctx.shadowBlur = 36 + pulse * 20;
  blobPath(ctx, x, y, bw, bh);
  ctx.fillStyle = "#f8faff"; ctx.fill();
  ctx.restore();

  // 4 ── Event horizon singularity: dark circle at the core
  const singR = bw * 0.18 + fastPulse * 2;
  ctx.save();
  ctx.shadowColor = "#000000"; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.arc(cx, cy + bh * 0.04, singR, 0, Math.PI * 2);
  const singGrad = ctx.createRadialGradient(cx, cy + bh * 0.04, 0, cx, cy + bh * 0.04, singR);
  singGrad.addColorStop(0, "#000000");
  singGrad.addColorStop(0.7, "#050a10");
  singGrad.addColorStop(1, "#0a1520");
  ctx.fillStyle = singGrad; ctx.fill();
  ctx.restore();

  // 5 ── Single eye: brilliant white iris, pure black pupil
  const eyeX = x + (facingRight ? bw * 0.64 : bw * 0.36 - 8);
  const eyeY = y + bh * 0.26;
  ctx.save();
  ctx.shadowColor = "#ffffff"; ctx.shadowBlur = 22 + fastPulse * 10;
  ctx.beginPath(); ctx.arc(eyeX, eyeY, 6.5, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff"; ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.arc(eyeX + (facingRight ? 1.5 : -1.5), eyeY + 1, 2.8, 0, Math.PI * 2);
  ctx.fillStyle = "#000000"; ctx.fill();
  // Faint reflection dot
  ctx.beginPath(); ctx.arc(eyeX - 1.5, eyeY - 2, 1.3, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.7)"; ctx.fill();

  // 6 ── Inward-spiraling dust motes
  for (let i = 0; i < 8; i++) {
    const phase = ((time * 1.1 + i * 0.72) % 1 + 1) % 1; // 0→1 inward
    const angle = (i / 8) * Math.PI * 2 - time * 1.4;
    const radius = bw * (0.9 - phase * 0.75);
    const px = cx + Math.cos(angle) * radius;
    const py = cy + Math.sin(angle) * radius * 0.7;
    ctx.save();
    ctx.globalAlpha = (1 - phase) * 0.65;
    ctx.shadowColor = "#e0f9ff"; ctx.shadowBlur = 5;
    ctx.fillStyle = "#e0f9ff";
    ctx.beginPath(); ctx.arc(px, py, 1.6 - phase * 1.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  ctx.restore(); // breathe
}

// ── Speedrunner ───────────────────────────────────────────────────────────────
function drawSpeedrun(
  ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number,
  facingRight: boolean, isDashing: boolean, time: number, skin: Skin, _stride: number
) {
  const breathe = Math.sin(time * 1.8) * 0.7;
  ctx.save(); ctx.translate(0, breathe);

  // Classic body
  blobPath(ctx, x, y, bw, bh);
  ctx.fillStyle = skin.bodyColor; ctx.fill();
  shadowStrip(ctx, x, y, bw, bh);

  // Eye
  const eyeX = x + (facingRight ? bw * 0.65 : bw * 0.35 - 6);
  const eyeY = y + bh * 0.28;
  const eyeR = 5;
  ctx.beginPath(); ctx.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2);
  ctx.fillStyle = skin.eyeColor; ctx.fill();
  ctx.beginPath(); ctx.arc(eyeX + (facingRight ? 1.5 : -1.5), eyeY + 1, eyeR * 0.45, 0, Math.PI * 2);
  ctx.fillStyle = skin.pupilColor; ctx.fill();
  if (!isDashing && Math.sin(time * 0.7) > 0.97) {
    ctx.fillStyle = skin.bodyColor; ctx.fillRect(eyeX - eyeR, eyeY - 2, eyeR * 2, 4);
  }
  ctx.beginPath(); ctx.arc(eyeX - 1.5, eyeY - 1.5, 1.8, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.fill();

  // Headband — wraps fully around the head
  const hbY   = y + bh * 0.09;
  const hbH   = bh * 0.15;
  const stripeH = hbH / 3;

  // Helper: fill a stripes-clipped rect
  function drawBandStripes(rx: number, ry: number, rw: number, rh: number, radius: number) {
    ctx.save();
    ctx.beginPath(); ctx.roundRect(rx, ry, rw, rh, radius); ctx.clip();
    ctx.fillStyle = "#f8fafc"; ctx.fillRect(rx, ry, rw, rh);
    ctx.fillStyle = "#2563eb"; ctx.fillRect(rx, ry, rw, rh / 3);
    ctx.fillStyle = "#dc2626"; ctx.fillRect(rx, ry + (rh / 3) * 2, rw, rh / 3);
    ctx.fillStyle = "rgba(255,255,255,0.28)"; ctx.fillRect(rx, ry, rw, rh * 0.2);
    ctx.restore();
    ctx.save();
    ctx.beginPath(); ctx.roundRect(rx, ry, rw, rh, radius);
    ctx.strokeStyle = "rgba(0,0,0,0.15)"; ctx.lineWidth = 0.8; ctx.stroke();
    ctx.restore();
  }

  // Front band — full width across the head
  drawBandStripes(x, hbY, bw, hbH, 2);

  // Left side flap: curls down the left edge of the head, same height as the band
  const flapW = bw * 0.14;
  const flapH = hbH;
  drawBandStripes(x, hbY, flapW, flapH, 2);

  // Right side flap: curls down the right edge
  drawBandStripes(x + bw - flapW, hbY, flapW, flapH, 2);

  // Knot + tails on the back side (opposite to facing direction)
  const knotSide = facingRight ? x : x + bw - flapW;
  const knotX  = facingRight ? x + 1 : x + bw - flapW - 1;
  const knotY  = hbY + hbH * 0.1;
  const knotW  = flapW - 2;
  const knotH  = hbH * 0.85;

  // Two ribbon tails hanging below the knot
  ctx.save();
  ctx.fillStyle = "#f8fafc";
  // Left tail
  ctx.beginPath();
  ctx.moveTo(knotX + knotW * 0.1, knotY + knotH);
  ctx.lineTo(knotX + knotW * 0.45, knotY + knotH + bh * 0.22);
  ctx.lineTo(knotX + knotW * 0.05, knotY + knotH + bh * 0.22);
  ctx.closePath(); ctx.fill();
  // Right tail
  ctx.beginPath();
  ctx.moveTo(knotX + knotW * 0.9, knotY + knotH);
  ctx.lineTo(knotX + knotW * 0.55, knotY + knotH + bh * 0.22);
  ctx.lineTo(knotX + knotW * 0.95, knotY + knotH + bh * 0.22);
  ctx.closePath(); ctx.fill();
  // Blue stripe on tails
  ctx.fillStyle = "#2563eb";
  ctx.fillRect(knotX + knotW * 0.1, knotY + knotH, knotW * 0.35, stripeH * 0.7);
  ctx.fillRect(knotX + knotW * 0.55, knotY + knotH, knotW * 0.35, stripeH * 0.7);
  ctx.fillStyle = "#dc2626";
  ctx.fillRect(knotX + knotW * 0.1, knotY + knotH + stripeH * 1.4, knotW * 0.35, stripeH * 0.7);
  ctx.fillRect(knotX + knotW * 0.55, knotY + knotH + stripeH * 1.4, knotW * 0.35, stripeH * 0.7);
  ctx.restore();

  // Knot nub — small rounded square at the tie point
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.25)"; ctx.shadowBlur = 3;
  ctx.beginPath(); ctx.roundRect(knotX, knotY, knotW, knotH, 2);
  ctx.fillStyle = "#f8fafc"; ctx.fill();
  // knot stripes
  ctx.fillStyle = "#2563eb"; ctx.fillRect(knotX, knotY, knotW, knotH / 3);
  ctx.fillStyle = "#dc2626"; ctx.fillRect(knotX, knotY + (knotH / 3) * 2, knotW, knotH / 3);
  ctx.beginPath(); ctx.roundRect(knotX, knotY, knotW, knotH, 2);
  ctx.strokeStyle = "rgba(0,0,0,0.2)"; ctx.lineWidth = 0.8; ctx.stroke();
  ctx.restore();

  void knotSide;

  ctx.restore();
}

// Suppress unused warning for legacy helpers kept for potential future use
void (BODY_F + LEG_F);
