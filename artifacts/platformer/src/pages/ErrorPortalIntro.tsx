import { useEffect, useRef, useCallback } from "react";

interface Props {
  onDone: () => void;
}

export default function ErrorPortalIntro({ onDone }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const startRef  = useRef<number>(0);
  const rafRef    = useRef<number>(0);
  const doneRef   = useRef(false);

  const advance = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    cancelAnimationFrame(rafRef.current);
    onDone();
  }, [onDone]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = (ts: number) => {
      if (!startRef.current) startRef.current = ts;
      const t  = (ts - startRef.current) / 1000;
      const w  = canvas.width;
      const h  = canvas.height;

      if (t > 6.5 && !doneRef.current) { advance(); return; }

      // ── background void ───────────────────────────────────────────────────────
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#05000f");
      bg.addColorStop(1, "#1a003a");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // global CRT scanlines
      ctx.globalAlpha = 0.04;
      ctx.fillStyle = "#ff0033";
      for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1);
      ctx.globalAlpha = 1;

      // ── floating particles ────────────────────────────────────────────────────
      ctx.globalAlpha = 0.35;
      for (let i = 0; i < 18; i++) {
        const px = ((i * 137.5 + t * 14 * (i % 3 === 0 ? 1 : -0.7)) % w + w) % w;
        const py = ((i * 83.1  + t * 8  * (i % 2 === 0 ? 1 : -0.5)) % h + h) % h;
        const r  = 1.5 + (i % 4) * 0.8;
        ctx.fillStyle = i % 3 === 0 ? "#9333ea" : "#ff2244";
        ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // ── portal ────────────────────────────────────────────────────────────────
      const portalAlpha = clamp((t - 0.3) / 0.9);
      if (portalAlpha > 0) drawPortal(ctx, w / 2, h * 0.38, t, portalAlpha);

      // ── error terminal ────────────────────────────────────────────────────────
      const boxAlpha = clamp((t - 1.3) / 0.7);
      if (boxAlpha > 0) drawErrorBox(ctx, w, h, t, boxAlpha);

      // ── press-any-key prompt ──────────────────────────────────────────────────
      if (t > 3.2) {
        const blink = clamp((t - 3.2) / 0.5) * (0.55 + 0.45 * Math.sin(t * 4.5));
        ctx.globalAlpha = blink;
        ctx.fillStyle   = "#ff6666";
        ctx.font        = "bold 13px monospace";
        ctx.textAlign   = "center";
        ctx.fillText("[ PRESS ANY KEY OR CLICK TO CONTINUE ]", w / 2, h * 0.88);
        ctx.globalAlpha = 1;
      }

      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [advance]);

  useEffect(() => {
    const onKey   = () => advance();
    const onClick = () => advance();
    window.addEventListener("keydown", onKey);
    window.addEventListener("click",   onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("click",   onClick);
    };
  }, [advance]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full cursor-pointer"
      style={{ background: "#05000f" }}
    />
  );
}

function clamp(v: number, lo = 0, hi = 1) { return Math.max(lo, Math.min(hi, v)); }

function drawPortal(ctx: CanvasRenderingContext2D, cx: number, cy: number, t: number, alpha: number) {
  ctx.save();
  ctx.globalAlpha = alpha;

  const pulse  = 0.5 + 0.5 * Math.sin(t * 3);
  const outerR = 60 + pulse * 14;
  const color  = "#ff2244";
  const accent = "#ff6688";

  // outer glow
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, outerR * 2.6);
  glow.addColorStop(0,   `${color}88`);
  glow.addColorStop(0.5, `${color}33`);
  glow.addColorStop(1,   `${color}00`);
  ctx.beginPath();
  ctx.ellipse(cx, cy, outerR * 2.6, outerR * 3.1, 0, 0, Math.PI * 2);
  ctx.fillStyle = glow; ctx.fill();

  // inner face
  ctx.beginPath();
  ctx.ellipse(cx, cy, outerR * 0.55, outerR * 0.7, 0, 0, Math.PI * 2);
  ctx.fillStyle = `${color}cc`; ctx.fill();

  // glitch slice flicker
  if (Math.sin(t * 17) > 0.35) {
    ctx.globalAlpha = alpha * 0.45;
    const slices = 4;
    for (let i = 0; i < slices; i++) {
      const sy  = cy - outerR * 0.7 + (i / slices) * outerR * 1.4;
      const sh  = (outerR * 1.4) / slices;
      const dx  = (Math.random() - 0.5) * 22;
      ctx.fillStyle = i % 2 === 0 ? "#ff004488" : "#9333ea88";
      ctx.fillRect(cx - outerR * 0.55 + dx, sy, outerR * 1.1, sh);
    }
    ctx.globalAlpha = alpha;
  }

  // orbiting particles
  for (let i = 0; i < 3; i++) {
    const a  = t * 6 + (i * Math.PI * 2) / 3;
    const ox = cx + Math.cos(a) * outerR * 0.92;
    const oy = cy + Math.sin(a) * outerR * 0.45;
    ctx.beginPath();
    ctx.arc(ox, oy, 5 + pulse * 2, 0, Math.PI * 2);
    ctx.fillStyle = accent; ctx.fill();
  }

  // stroke ring
  ctx.beginPath();
  ctx.ellipse(cx, cy, outerR * 0.55, outerR * 0.7, 0, 0, Math.PI * 2);
  ctx.strokeStyle = color; ctx.lineWidth = 4 + pulse * 2; ctx.stroke();

  // label
  ctx.globalAlpha = alpha * (0.7 + 0.3 * Math.sin(t * 5));
  ctx.fillStyle   = accent;
  ctx.font        = "bold 11px monospace";
  ctx.textAlign   = "center";
  ctx.fillText("BROKEN PORTAL", cx, cy + outerR * 0.7 + 20);

  ctx.restore();
}

function drawErrorBox(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, alpha: number) {
  const bw  = Math.min(540, w * 0.88);
  const bh  = 235;
  const bx  = (w - bw) / 2;
  const by  = h * 0.565;

  ctx.save();
  ctx.globalAlpha = alpha;

  // terminal bg
  ctx.fillStyle = "#000000";
  ctx.fillRect(bx, by, bw, bh);
  ctx.strokeStyle = "#ff0033"; ctx.lineWidth = 2;
  ctx.strokeRect(bx, by, bw, bh);

  // scanlines inside box
  ctx.globalAlpha = alpha * 0.06;
  for (let y = by; y < by + bh; y += 3) {
    ctx.fillStyle = "#ff0033";
    ctx.fillRect(bx, y, bw, 1);
  }
  ctx.globalAlpha = alpha;

  // title bar
  ctx.fillStyle = "#ff0033";
  ctx.fillRect(bx, by, bw, 28);
  ctx.fillStyle   = "#000000";
  ctx.font        = "bold 13px monospace";
  ctx.textAlign   = "left";
  ctx.fillText("  SYSTEM ERROR  —  PORTAL_DAEMON v2.7.1", bx + 6, by + 18);

  // blinking block in title
  if (Math.sin(t * 8) > 0) {
    ctx.fillStyle = "#000000";
    ctx.fillRect(bx + bw - 22, by + 7, 12, 14);
  }

  // body lines with staggered type-on
  const base = 1.3; // when box started fading in
  const dt   = t - base;
  type Line  = { text: string; color: string; delay: number };
  const lines: Line[] = [
    { text: "FATAL: UNKNOWN_ENTITY_DETECTED",              color: "#ff3333", delay: 0.00 },
    { text: "",                                            color: "",        delay: 0.20 },
    { text: "  ORIGIN ............  UNKNOWN",              color: "#ff6666", delay: 0.35 },
    { text: "  THREAT_LEVEL ......  MAXIMUM",              color: "#ff6666", delay: 0.55 },
    { text: "  CONTAINMENT .......  FAILED",               color: "#ff6666", delay: 0.75 },
    { text: "",                                            color: "",        delay: 0.85 },
    { text: "  WARNING: SUBJECT HAS ENTERED THE DIMENSION", color: "#ffaa00", delay: 0.95 },
    { text: "  INITIATING PHASE 1 .............",          color: "#ff3333", delay: 1.25 },
  ];

  ctx.textAlign = "left";
  lines.forEach((line, i) => {
    if (!line.text || dt < line.delay) return;
    ctx.font      = i === 0 ? "bold 13px monospace" : "12px monospace";
    ctx.fillStyle = line.color;
    ctx.fillText(line.text, bx + 14, by + 50 + i * 20);
  });

  // random glitch tear across the box
  if (Math.sin(t * 23) > 0.55) {
    ctx.globalAlpha = alpha * 0.28;
    ctx.fillStyle   = "#ff0033";
    const tearY = by + 28 + Math.floor(Math.random() * (bh - 30));
    ctx.fillRect(bx, tearY, bw, 2 + Math.floor(Math.random() * 3));
  }

  ctx.restore();
}
