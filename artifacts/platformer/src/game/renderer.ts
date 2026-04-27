import type { GameState } from "./types";
import { PLAYER_WIDTH, PLAYER_HEIGHT } from "./engine";
import { THEMES, LevelTheme } from "./levels";

const PLAYER_BODY_COLOR = "#f97316";
const PLAYER_EYE_COLOR = "#fff";
const PLAYER_PUPIL_COLOR = "#1e293b";

let stars: Array<{ x: number; y: number; r: number; twinkle: number }> = [];

export function initStars(canvasWidth: number, canvasHeight: number, count = 120) {
  stars = Array.from({ length: count }, () => ({
    x: Math.random() * 5000,
    y: Math.random() * canvasHeight * 0.7,
    r: Math.random() * 1.5 + 0.3,
    twinkle: Math.random() * Math.PI * 2,
  }));
}

export function renderGame(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  time: number
) {
  const { canvasWidth, canvasHeight, cameraX, player, platforms, coins, collectedCoins, totalCoins, levelId } = state;
  const theme: LevelTheme = THEMES[levelId] ?? THEMES[1];

  const grad = ctx.createLinearGradient(0, 0, 0, canvasHeight);
  grad.addColorStop(0, theme.skyTop);
  grad.addColorStop(1, theme.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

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

  for (const coin of coins) {
    if (coin.collected) continue;
    const sy = coin.y + Math.sin(time * 2.5 + coin.id * 0.7) * 4;
    const r = coin.radius;
    const coinGrad = ctx.createRadialGradient(coin.x - r * 0.3, sy - r * 0.3, r * 0.1, coin.x, sy, r);
    coinGrad.addColorStop(0, "#ffe066");
    coinGrad.addColorStop(0.6, "#f59e0b");
    coinGrad.addColorStop(1, "#b45309");
    ctx.beginPath();
    ctx.arc(coin.x, sy, r, 0, Math.PI * 2);
    ctx.fillStyle = coinGrad;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(coin.x, sy, r, 0, Math.PI * 2);
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.font = `bold ${Math.round(r * 1.3)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#92400e";
    ctx.fillText("$", coin.x, sy + 0.5);
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
  }

  drawPlayer(ctx, player, time);
  ctx.restore();

  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fillRect(0, 0, canvasWidth, 48);
  ctx.font = "bold 14px monospace";
  ctx.fillStyle = theme.groundAccent;
  ctx.fillText("← → / A D  Move", 16, 28);
  ctx.fillText("↑ / W / Space  Jump", 185, 28);

  const coinText = `🪙 ${collectedCoins} / ${totalCoins}`;
  ctx.font = "bold 16px monospace";
  const tw = ctx.measureText(coinText).width;
  ctx.fillStyle = "#fbbf24";
  ctx.fillText(coinText, canvasWidth - tw - 16, 29);

  if (state.completed) {
    ctx.fillStyle = "rgba(0,0,0,0.65)";
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    ctx.font = "bold 40px sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#fbbf24";
    ctx.fillText("🎉 Level Complete!", canvasWidth / 2, canvasHeight / 2 - 20);
    ctx.font = "18px sans-serif";
    ctx.fillStyle = "#fff";
    ctx.fillText(`Coins: ${collectedCoins} / ${totalCoins}`, canvasWidth / 2, canvasHeight / 2 + 28);
    ctx.font = "14px sans-serif";
    ctx.fillStyle = "#94a3b8";
    ctx.fillText("Press Esc or click Back to return to menu", canvasWidth / 2, canvasHeight / 2 + 62);
    ctx.textAlign = "left";
  }
}

function drawPlayer(ctx: CanvasRenderingContext2D, player: typeof DUMMY_PLAYER, time: number) {
  const { x, y, width, height, facingRight, velY } = player;
  const squishY = velY < -80 ? 0.85 : 1.0;
  const squishX = velY < -80 ? 1.15 : 1.0;
  ctx.save();
  ctx.translate(x + width / 2, y + height);
  ctx.scale(squishX, squishY);
  ctx.translate(-(x + width / 2), -(y + height));
  ctx.fillStyle = PLAYER_BODY_COLOR;
  const bx = x, by = y, bw = width, bh = height;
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
  ctx.beginPath();
  ctx.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2);
  ctx.fillStyle = PLAYER_EYE_COLOR;
  ctx.fill();
  const pupilOffsetX = facingRight ? 2 : -2;
  ctx.beginPath();
  ctx.arc(eyeX + pupilOffsetX, eyeY + 1, eyeR * 0.5, 0, Math.PI * 2);
  ctx.fillStyle = PLAYER_PUPIL_COLOR;
  ctx.fill();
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
