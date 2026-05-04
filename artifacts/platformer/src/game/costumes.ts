import type { Skin } from "./skins";

function rrPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function drawPlayerSkin(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, bw: number, bh: number,
  facingRight: boolean, isDashing: boolean, time: number, skin: Skin
) {
  switch (skin.id) {
    case "vampire": drawVampire(ctx, x, y, bw, bh, facingRight, isDashing, time); break;
    case "zombie":  drawZombie(ctx, x, y, bw, bh, facingRight, isDashing, time); break;
    case "mummy":   drawMummy(ctx, x, y, bw, bh, facingRight, isDashing, time); break;
    case "knight":  drawKnight(ctx, x, y, bw, bh, facingRight, isDashing); break;
    case "ghost":   drawGhost(ctx, x, y, bw, bh, facingRight, time); break;
    case "ninja":   drawNinja(ctx, x, y, bw, bh, facingRight, isDashing, time); break;
    case "pirate":  drawPirate(ctx, x, y, bw, bh, facingRight, isDashing); break;
    case "robot":   drawRobot(ctx, x, y, bw, bh, facingRight, isDashing, time); break;
    default:        drawClassic(ctx, x, y, bw, bh, facingRight, isDashing, time, skin); break;
  }
}

// ── Classic / Custom ────────────────────────────────────────────────────────
function drawClassic(
  ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number,
  facingRight: boolean, isDashing: boolean, time: number, skin: Skin
) {
  rrPath(ctx, x, y, bw, bh, 8); ctx.fillStyle = skin.bodyColor; ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,0.15)";
  ctx.fillRect(x + 4, y + bh / 2, bw - 8, bh / 2 - 4);
  const eyeX = x + (facingRight ? bw * 0.62 : bw * 0.38 - 8);
  const eyeY = y + bh * 0.28; const eyeR = 6;
  ctx.beginPath(); ctx.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2);
  ctx.fillStyle = skin.eyeColor; ctx.fill();
  ctx.beginPath(); ctx.arc(eyeX + (facingRight ? 2 : -2), eyeY + 1, eyeR * 0.5, 0, Math.PI * 2);
  ctx.fillStyle = skin.pupilColor; ctx.fill();
  if (!isDashing && Math.sin(time * 0.7) > 0.97) {
    ctx.fillStyle = skin.bodyColor; ctx.fillRect(eyeX - eyeR, eyeY - 2, eyeR * 2, 4);
  }
  ctx.beginPath(); ctx.arc(eyeX - 2, eyeY - 2, 2, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.7)"; ctx.fill();
}

// ── Vampire ─────────────────────────────────────────────────────────────────
function drawVampire(
  ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number,
  facingRight: boolean, _isDashing: boolean, _time: number
) {
  // cape wings
  ctx.fillStyle = "#1e1b4b";
  ctx.beginPath(); ctx.moveTo(x - 5, y + bh * 0.25); ctx.lineTo(x + 2, y + bh * 0.42);
  ctx.lineTo(x + 3, y + bh * 0.88); ctx.lineTo(x - 7, y + bh); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + bw + 5, y + bh * 0.25); ctx.lineTo(x + bw - 2, y + bh * 0.42);
  ctx.lineTo(x + bw - 3, y + bh * 0.88); ctx.lineTo(x + bw + 7, y + bh); ctx.closePath(); ctx.fill();

  // body
  rrPath(ctx, x, y, bw, bh, 8); ctx.fillStyle = "#3b0764"; ctx.fill();

  // face (top 48%)
  ctx.save();
  rrPath(ctx, x, y, bw, bh, 8); ctx.clip();
  ctx.fillStyle = "#c4b5fd";
  ctx.fillRect(x + 3, y + 3, bw - 6, bh * 0.48); ctx.restore();

  // dark hair tuft
  ctx.fillStyle = "#1e1b4b";
  ctx.beginPath(); ctx.moveTo(x + bw * 0.18, y); ctx.lineTo(x + bw * 0.33, y - 6);
  ctx.lineTo(x + bw * 0.5, y); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + bw * 0.5, y); ctx.lineTo(x + bw * 0.67, y - 6);
  ctx.lineTo(x + bw * 0.82, y); ctx.closePath(); ctx.fill();

  // red eyes (both)
  for (const ex of [x + bw * 0.28, x + bw * 0.68]) {
    ctx.save();
    ctx.shadowColor = "#ef4444"; ctx.shadowBlur = 7;
    ctx.beginPath(); ctx.arc(ex, y + bh * 0.22, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = "#ef4444"; ctx.fill();
    ctx.shadowBlur = 0; ctx.restore();
    ctx.beginPath(); ctx.arc(ex + (facingRight ? 1 : -1), y + bh * 0.22, 2, 0, Math.PI * 2);
    ctx.fillStyle = "#7f1d1d"; ctx.fill();
  }

  // fangs
  const fangY = y + bh * 0.52;
  for (const fx of [x + bw * 0.33, x + bw * 0.56]) {
    ctx.beginPath(); ctx.moveTo(fx - 3, fangY); ctx.lineTo(fx, fangY + 8); ctx.lineTo(fx + 3, fangY);
    ctx.fillStyle = "#f8fafc"; ctx.fill();
  }

  // bat-wing membrane lines
  ctx.strokeStyle = "#312e81"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x, y + bh * 0.45); ctx.lineTo(x - 4, y + bh * 0.7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + bw, y + bh * 0.45); ctx.lineTo(x + bw + 4, y + bh * 0.7); ctx.stroke();
}

// ── Zombie ───────────────────────────────────────────────────────────────────
function drawZombie(
  ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number,
  facingRight: boolean, _isDashing: boolean, _time: number
) {
  // jagged-bottom body
  ctx.beginPath();
  ctx.moveTo(x + 8, y);
  ctx.lineTo(x + bw - 8, y); ctx.quadraticCurveTo(x + bw, y, x + bw, y + 8);
  ctx.lineTo(x + bw, y + bh - 4);
  for (let i = 5; i >= 0; i--) {
    ctx.lineTo(x + (i / 5) * bw, y + bh - (i % 2 === 0 ? 0 : 9));
  }
  ctx.lineTo(x, y + bh - 4); ctx.lineTo(x, y + 8);
  ctx.quadraticCurveTo(x, y, x + 8, y); ctx.closePath();
  ctx.fillStyle = "#4a7a4e"; ctx.fill();

  // grey rot patches
  ctx.fillStyle = "rgba(80,80,60,0.42)";
  ctx.fillRect(x + 5, y + bh * 0.28, 14, 11);
  ctx.fillRect(x + bw - 15, y + bh * 0.55, 11, 9);

  // stitches
  ctx.strokeStyle = "#1a2e1a"; ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) {
    const sx = x + 6 + i * 10; const sy = y + bh * 0.35 + i * 2.5;
    ctx.beginPath(); ctx.moveTo(sx - 3, sy); ctx.lineTo(sx + 3, sy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sx - 1, sy - 2); ctx.lineTo(sx + 1, sy + 2); ctx.stroke();
  }

  // X (dead) eye
  const xeX = x + (facingRight ? bw * 0.3 : bw * 0.7);
  const eyeY = y + bh * 0.24;
  ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(xeX - 4, eyeY - 4); ctx.lineTo(xeX + 4, eyeY + 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(xeX + 4, eyeY - 4); ctx.lineTo(xeX - 4, eyeY + 4); ctx.stroke();

  // bloodshot eye
  const bsX = x + (facingRight ? bw * 0.65 : bw * 0.35 - 8);
  ctx.beginPath(); ctx.arc(bsX, eyeY, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = "#fecaca"; ctx.fill();
  ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 0.8;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(bsX + Math.cos(a) * 2, eyeY + Math.sin(a) * 2);
    ctx.lineTo(bsX + Math.cos(a) * 5.5, eyeY + Math.sin(a) * 5.5); ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(bsX + (facingRight ? 1 : -1), eyeY, 2.5, 0, Math.PI * 2);
  ctx.fillStyle = "#1e293b"; ctx.fill();

  // outstretched arm
  const armDir = facingRight ? 1 : -1;
  const armBase = facingRight ? x + bw : x;
  ctx.fillStyle = "#4a7a4e";
  ctx.fillRect(armBase, y + bh * 0.4, armDir * 9, 7);
  ctx.strokeStyle = "#4a7a4e"; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(armBase + armDir * 9, y + bh * 0.37 + i * 3.5);
    ctx.lineTo(armBase + armDir * 14, y + bh * 0.35 + i * 3.5 - 2); ctx.stroke();
  }
}

// ── Mummy ────────────────────────────────────────────────────────────────────
function drawMummy(
  ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number,
  facingRight: boolean, _isDashing: boolean, _time: number
) {
  rrPath(ctx, x, y, bw, bh, 8); ctx.fillStyle = "#fef3c7"; ctx.fill();

  // bandage strips
  ctx.fillStyle = "#d5b98e";
  for (let i = 0; i < 6; i++) {
    const sy = y + (i / 5) * (bh * 0.9) + 2;
    ctx.fillRect(x + (i % 2) * 2, sy, bw - (i % 2) * 2, 5);
  }

  // re-draw body outline (strips clip nicely inside)
  ctx.save();
  rrPath(ctx, x, y, bw, bh, 8); ctx.clip();
  ctx.fillStyle = "transparent"; ctx.fill(); ctx.restore();

  // glow eyes
  const eyeX = x + (facingRight ? bw * 0.64 : bw * 0.36 - 8);
  const eyeY = y + bh * 0.25;
  ctx.save();
  ctx.shadowColor = "#fbbf24"; ctx.shadowBlur = 10;
  ctx.beginPath(); ctx.arc(eyeX, eyeY, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = "#fbbf24"; ctx.fill(); ctx.shadowBlur = 0; ctx.restore();
  ctx.beginPath(); ctx.arc(eyeX + (facingRight ? 1 : -1), eyeY + 1, 2.5, 0, Math.PI * 2);
  ctx.fillStyle = "#78350f"; ctx.fill();

  // head wrap (top band)
  ctx.fillStyle = "#d5b98e";
  ctx.fillRect(x, y, bw, bh * 0.16);
  ctx.fillStyle = "#e8d5b0";
  ctx.fillRect(x, y + 3, bw, 4);

  // dangling bandage end
  const bx = facingRight ? x + bw - 3 : x + 3;
  ctx.strokeStyle = "#e8d5b0"; ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(bx, y + bh * 0.7);
  ctx.quadraticCurveTo(bx + (facingRight ? 10 : -10), y + bh * 0.9, bx + (facingRight ? 3 : -3), y + bh + 6);
  ctx.stroke();
}

// ── Knight ───────────────────────────────────────────────────────────────────
function drawKnight(
  ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number,
  facingRight: boolean, _isDashing: boolean
) {
  // body armor
  rrPath(ctx, x, y, bw, bh, 5);
  const bodyG = ctx.createLinearGradient(x, y, x + bw, y + bh);
  bodyG.addColorStop(0, "#e2e8f0"); bodyG.addColorStop(0.55, "#94a3b8"); bodyG.addColorStop(1, "#64748b");
  ctx.fillStyle = bodyG; ctx.fill();

  // helmet (upper 56%)
  rrPath(ctx, x + 1, y + 1, bw - 2, bh * 0.56, 7);
  const helmG = ctx.createLinearGradient(x, y, x + bw, y + bh * 0.5);
  helmG.addColorStop(0, "#f1f5f9"); helmG.addColorStop(1, "#94a3b8");
  ctx.fillStyle = helmG; ctx.fill();

  // visor slit
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(x + 4, y + bh * 0.28, bw - 8, 7);

  // gold trim lines
  ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 2, y + 2); ctx.lineTo(x + bw - 2, y + 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 2, y + bh * 0.57); ctx.lineTo(x + bw - 2, y + bh * 0.57); ctx.stroke();

  // eye-glow in visor
  const eyeDx = (facingRight ? bw * 0.16 : -bw * 0.16);
  ctx.save();
  ctx.shadowColor = "#38bdf8"; ctx.shadowBlur = 5;
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(x + bw / 2 + eyeDx - 5, y + bh * 0.31, 10, 2);
  ctx.shadowBlur = 0; ctx.restore();

  // chest cross emblem
  const ex = x + bw / 2; const ey = y + bh * 0.73;
  ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(ex - 6, ey); ctx.lineTo(ex + 6, ey); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ex, ey - 6); ctx.lineTo(ex, ey + 6); ctx.stroke();

  // shoulder pauldrons
  ctx.fillStyle = "#94a3b8";
  rrPath(ctx, x - 5, y + bh * 0.09, 8, 14, 3); ctx.fill();
  rrPath(ctx, x + bw - 3, y + bh * 0.09, 8, 14, 3); ctx.fill();
  ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 1;
  ctx.strokeRect(x - 5, y + bh * 0.09, 8, 14);
  ctx.strokeRect(x + bw - 3, y + bh * 0.09, 8, 14);
}

// ── Ghost ─────────────────────────────────────────────────────────────────────
function drawGhost(
  ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number,
  facingRight: boolean, time: number
) {
  // wavy body path
  const wAmp = 6;
  ctx.beginPath();
  ctx.moveTo(x + 8, y);
  ctx.lineTo(x + bw - 8, y); ctx.quadraticCurveTo(x + bw, y, x + bw, y + 8);
  ctx.lineTo(x + bw, y + bh * 0.75);
  for (let i = 3; i >= 0; i--) {
    ctx.lineTo(x + (i / 3) * bw, y + bh * 0.75 + Math.sin(time * 3 + i * Math.PI) * wAmp + wAmp);
  }
  ctx.lineTo(x, y + bh * 0.75); ctx.lineTo(x, y + 8);
  ctx.quadraticCurveTo(x, y, x + 8, y); ctx.closePath();

  ctx.save();
  ctx.shadowColor = "rgba(199,210,254,0.9)"; ctx.shadowBlur = 16;
  const gG = ctx.createLinearGradient(x, y, x, y + bh);
  gG.addColorStop(0, "rgba(238,242,255,0.93)");
  gG.addColorStop(1, "rgba(199,210,254,0.72)");
  ctx.fillStyle = gG; ctx.fill();
  ctx.shadowBlur = 0; ctx.restore();

  // hollow eye
  const eyeX = x + (facingRight ? bw * 0.62 : bw * 0.38 - 8);
  const eyeY = y + bh * 0.3;
  ctx.beginPath(); ctx.ellipse(eyeX, eyeY, 5, 7, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#1e1b4b"; ctx.fill();

  // small mouth oval
  ctx.beginPath(); ctx.ellipse(x + bw / 2, y + bh * 0.52, 5, 4, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#1e1b4b"; ctx.fill();
}

// ── Ninja ─────────────────────────────────────────────────────────────────────
function drawNinja(
  ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number,
  facingRight: boolean, _isDashing: boolean, _time: number
) {
  rrPath(ctx, x, y, bw, bh, 8); ctx.fillStyle = "#0f172a"; ctx.fill();

  // red headband
  ctx.fillStyle = "#dc2626";
  ctx.fillRect(x, y + bh * 0.1, bw, bh * 0.11);
  // headband tail
  const tailX = facingRight ? x : x + bw - 6;
  ctx.fillRect(tailX, y + bh * 0.1, 6, bh * 0.2);

  // eye slit gap (slightly lighter)
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(x + 2, y + bh * 0.28, bw - 4, 9);

  // glowing eye slits
  const eyeX = x + (facingRight ? bw * 0.62 : bw * 0.38 - 8);
  const eyeY = y + bh * 0.28 + 4.5;
  ctx.save();
  ctx.shadowColor = "#f87171"; ctx.shadowBlur = 5;
  ctx.fillStyle = "#f87171";
  ctx.fillRect(eyeX - 5, eyeY - 1.5, 10, 3);
  ctx.shadowBlur = 0; ctx.restore();

  // crossed-arm wrap pattern
  ctx.strokeStyle = "#1e3a5f"; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x + 4, y + bh * 0.54); ctx.lineTo(x + bw - 4, y + bh * 0.74); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + bw - 4, y + bh * 0.54); ctx.lineTo(x + 4, y + bh * 0.74); ctx.stroke();

  // belt
  ctx.fillStyle = "#1e3a5f"; ctx.fillRect(x + 2, y + bh * 0.57, bw - 4, 5);
  ctx.fillStyle = "#94a3b8"; ctx.fillRect(x + bw / 2 - 4, y + bh * 0.565, 8, 6);
}

// ── Pirate ────────────────────────────────────────────────────────────────────
function drawPirate(
  ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number,
  facingRight: boolean, _isDashing: boolean
) {
  // body
  rrPath(ctx, x, y, bw, bh, 8); ctx.fillStyle = "#c07a4c"; ctx.fill();

  // striped shirt
  ctx.fillStyle = "#92400e";
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(x + 2, y + bh * 0.44 + i * 9, bw - 4, 4);
  }

  // tricorn hat (above the sprite)
  ctx.fillStyle = "#1e1b4b";
  ctx.beginPath();
  ctx.moveTo(x - 3, y + 3);
  ctx.lineTo(x + bw + 3, y + 3);
  ctx.lineTo(x + bw * 0.76, y - bh * 0.14);
  ctx.lineTo(x + bw * 0.5, y - bh * 0.26);
  ctx.lineTo(x + bw * 0.24, y - bh * 0.14);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 1.5;
  ctx.stroke();

  // skull on hat
  ctx.font = `${Math.round(bh * 0.14)}px sans-serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffffff";
  ctx.fillText("☠", x + bw / 2, y - bh * 0.1);
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";

  // good eye
  const goodEyeX = x + (facingRight ? bw * 0.64 : bw * 0.35 - 7);
  const eyeY = y + bh * 0.28;
  ctx.beginPath(); ctx.arc(goodEyeX, eyeY, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = "#fff"; ctx.fill();
  ctx.beginPath(); ctx.arc(goodEyeX + (facingRight ? 1 : -1), eyeY + 1, 2.5, 0, Math.PI * 2);
  ctx.fillStyle = "#1e293b"; ctx.fill();

  // eyepatch
  const patchX = x + (facingRight ? bw * 0.3 : bw * 0.7);
  ctx.fillStyle = "#1e1b4b";
  ctx.beginPath(); ctx.ellipse(patchX, eyeY, 5.5, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#b45309"; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(patchX - 4, eyeY - 4); ctx.lineTo(patchX - 7, eyeY - 9); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(patchX + 4, eyeY - 4); ctx.lineTo(patchX + 7, eyeY - 9); ctx.stroke();

  // gold earring
  const earX = facingRight ? x : x + bw;
  ctx.save();
  ctx.shadowColor = "#fbbf24"; ctx.shadowBlur = 4;
  ctx.fillStyle = "#fbbf24";
  ctx.beginPath(); ctx.arc(earX, eyeY + 4, 3, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0; ctx.restore();
}

// ── Robot ─────────────────────────────────────────────────────────────────────
function drawRobot(
  ctx: CanvasRenderingContext2D, x: number, y: number, bw: number, bh: number,
  facingRight: boolean, _isDashing: boolean, time: number
) {
  // body
  rrPath(ctx, x, y, bw, bh, 4);
  const bodyG = ctx.createLinearGradient(x, y, x + bw, y + bh);
  bodyG.addColorStop(0, "#cbd5e1"); bodyG.addColorStop(0.5, "#64748b"); bodyG.addColorStop(1, "#475569");
  ctx.fillStyle = bodyG; ctx.fill();

  // face plate
  ctx.fillStyle = "#e2e8f0";
  ctx.fillRect(x + 3, y + 3, bw - 6, bh * 0.48);

  // antenna
  const antX = x + bw / 2;
  ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(antX, y); ctx.lineTo(antX, y - 11); ctx.stroke();
  ctx.save();
  const blinkAlpha = 0.7 + 0.3 * Math.abs(Math.sin(time * 5));
  ctx.globalAlpha = blinkAlpha;
  ctx.shadowColor = "#22d3ee"; ctx.shadowBlur = 7;
  ctx.fillStyle = "#22d3ee";
  ctx.beginPath(); ctx.arc(antX, y - 12, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0; ctx.restore();

  // LED eyes (square, glowing)
  const eyeX = x + (facingRight ? bw * 0.62 : bw * 0.38 - 10);
  const eyeY = y + bh * 0.18;
  ctx.save();
  ctx.shadowColor = "#22d3ee"; ctx.shadowBlur = 9;
  ctx.fillStyle = "#22d3ee";
  ctx.fillRect(eyeX - 5, eyeY - 3.5, 10, 7);
  ctx.shadowBlur = 0; ctx.restore();
  ctx.fillStyle = "#0e7490";
  ctx.fillRect(eyeX - 5, eyeY - 0.5, 10, 2);

  // speaker grill
  ctx.fillStyle = "#475569";
  for (let i = 0; i < 4; i++) ctx.fillRect(x + 5 + i * 7, y + bh * 0.4, 4, 6);

  // center seam
  ctx.strokeStyle = "#64748b"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x + bw / 2, y + bh * 0.52); ctx.lineTo(x + bw / 2, y + bh - 4); ctx.stroke();

  // chest power bar
  ctx.fillStyle = "#334155"; ctx.fillRect(x + 6, y + bh * 0.55, bw - 12, bh * 0.28);
  ctx.fillStyle = "#22d3ee"; ctx.fillRect(x + 8, y + bh * 0.58, (bw - 16) * 0.72, 4);
  ctx.fillStyle = "#67e8f9"; ctx.fillRect(x + 8, y + bh * 0.64, (bw - 16) * 0.45, 3);

  // corner rivets
  ctx.fillStyle = "#94a3b8";
  for (const [rx, ry] of [[x + 4, y + 4], [x + bw - 4, y + 4], [x + 4, y + bh - 4], [x + bw - 4, y + bh - 4]] as [number, number][]) {
    ctx.beginPath(); ctx.arc(rx, ry, 2.5, 0, Math.PI * 2); ctx.fill();
  }
}
