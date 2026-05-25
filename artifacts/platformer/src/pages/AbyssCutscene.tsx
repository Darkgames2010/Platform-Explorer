import { useEffect, useState } from "react";

interface Props {
  onFinish: () => void;
}

type Phase = "pull" | "tunnel" | "arrival" | "title" | "fade";

const PHASE_DURATIONS: Record<Phase, number> = {
  pull: 1800,
  tunnel: 2400,
  arrival: 1800,
  title: 2200,
  fade: 900,
};

export default function AbyssCutscene({ onFinish }: Props) {
  const [phase, setPhase] = useState<Phase>("pull");
  const [shakeKey, setShakeKey] = useState(0);

  useEffect(() => {
    const order: Phase[] = ["pull", "tunnel", "arrival", "title", "fade"];
    const idx = order.indexOf(phase);
    const dur = PHASE_DURATIONS[phase];
    const t = setTimeout(() => {
      if (idx === order.length - 1) {
        onFinish();
      } else {
        setPhase(order[idx + 1]);
        setShakeKey((k) => k + 1);
      }
    }, dur);
    return () => clearTimeout(t);
  }, [phase, onFinish]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onFinish();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onFinish]);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "#000",
        overflow: "hidden",
        zIndex: 1000,
        fontFamily: "'Segoe UI', system-ui, sans-serif",
        userSelect: "none",
      }}
    >
      <style>{`
        @keyframes ab-rumble {
          0%, 100% { transform: translate(0,0); }
          20% { transform: translate(-3px, 2px); }
          40% { transform: translate(3px, -1px); }
          60% { transform: translate(-2px, -2px); }
          80% { transform: translate(2px, 3px); }
        }
        @keyframes ab-vortex-spin {
          from { transform: translate(-50%, -50%) rotate(0deg); }
          to   { transform: translate(-50%, -50%) rotate(360deg); }
        }
        @keyframes ab-vortex-grow {
          0%   { width: 0px;   height: 0px;   opacity: 0; }
          100% { width: 880px; height: 880px; opacity: 1; }
        }
        @keyframes ab-player-fall {
          0%   { transform: translate(-50%, -50%) scale(1)   rotate(0deg);   opacity: 1; }
          60%  { transform: translate(-50%, -10%) scale(0.6) rotate(280deg); opacity: 0.9; }
          100% { transform: translate(-50%, 30%) scale(0.05) rotate(720deg); opacity: 0; }
        }
        @keyframes ab-streak {
          0%   { transform: translate(-50%, -50%) scaleY(0.1); opacity: 0; }
          15%  { opacity: 1; }
          100% { transform: translate(-50%, -50%) scaleY(40);  opacity: 0; }
        }
        @keyframes ab-tunnel-ring {
          0%   { transform: translate(-50%, -50%) scale(0.05); opacity: 0; }
          25%  { opacity: 1; }
          100% { transform: translate(-50%, -50%) scale(8);    opacity: 0; }
        }
        @keyframes ab-castle-rise {
          0%   { opacity: 0; transform: translate(-50%, 6%) scale(1.05); filter: blur(8px); }
          100% { opacity: 1; transform: translate(-50%, 0)   scale(1);   filter: blur(0); }
        }
        @keyframes ab-torch-flicker {
          0%, 100% { opacity: 0.9; transform: scale(1); }
          43%      { opacity: 0.5; transform: scale(0.92); }
          57%      { opacity: 1;   transform: scale(1.08); }
        }
        @keyframes ab-eye-glow {
          0%, 100% { opacity: 0.85; box-shadow: 0 0 12px #cc00ff, 0 0 28px #6600aa88; }
          50%      { opacity: 1;    box-shadow: 0 0 22px #ff44ff, 0 0 60px #aa00ddcc; }
        }
        @keyframes ab-title-in {
          from { opacity: 0; letter-spacing: 0.6em; transform: translateY(8px); }
          to   { opacity: 1; letter-spacing: 0.18em; transform: translateY(0); }
        }
        @keyframes ab-sub-in {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes ab-glitch {
          0%, 92%, 100% { transform: none; text-shadow: 0 0 24px #cc00ff, 0 0 50px #6600aa; }
          93% { transform: translateX(3px); text-shadow: -2px 0 #ff00ff, 2px 0 #00ffff, 0 0 24px #cc00ff; }
          95% { transform: translateX(-3px); text-shadow: 2px 0 #ff00ff, -2px 0 #00ffff, 0 0 24px #cc00ff; }
          97% { transform: translateX(1px);  text-shadow: 0 0 24px #cc00ff, 0 0 50px #6600aa; }
        }
        @keyframes ab-fade-black {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes ab-vignette-pulse {
          0%, 100% { opacity: 0.6; }
          50%      { opacity: 0.85; }
        }
      `}</style>

      {/* skip control */}
      <button
        type="button"
        onClick={onFinish}
        aria-label="Skip cutscene"
        style={{
          position: "absolute", top: 14, right: 18, zIndex: 1100,
          fontSize: 12, color: "#c4b5fd", letterSpacing: "0.25em",
          textTransform: "uppercase", cursor: "pointer",
          padding: "8px 14px", borderRadius: 6,
          border: "1px solid #a78bfa55",
          background: "rgba(0,0,0,0.55)",
          fontWeight: 700, fontFamily: "inherit",
        }}
      >
        skip ▸ (esc)
      </button>

      <div
        key={shakeKey}
        style={{
          position: "absolute", inset: 0,
          willChange: phase === "tunnel" || phase === "pull" ? "transform" : "auto",
          animation: phase === "tunnel"
            ? "ab-rumble 0.18s linear infinite"
            : phase === "pull"
            ? "ab-rumble 0.32s linear infinite"
            : "none",
        }}
      >
        {phase === "pull" && <PullPhase />}
        {phase === "tunnel" && <TunnelPhase />}
        {phase === "arrival" && <ArrivalPhase />}
        {phase === "title" && <TitlePhase />}
        {phase === "fade" && <FadePhase />}
      </div>
    </div>
  );
}

function PullPhase() {
  return (
    <>
      {/* swirling purple vortex */}
      <div
        style={{
          position: "absolute", top: "50%", left: "50%",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, #000 0%, #1a0033 18%, #3d0066 35%, #6600aa 55%, #1a0033 80%, transparent 100%)",
          animation: "ab-vortex-grow 1.8s ease-out forwards, ab-vortex-spin 1.6s linear infinite",
          boxShadow: "0 0 120px #6600aa, inset 0 0 80px #000",
        }}
      />
      {/* swirling tendrils */}
      {[0, 90, 180, 270].map((deg) => (
        <div
          key={deg}
          style={{
            position: "absolute", top: "50%", left: "50%",
            width: 600, height: 6,
            transformOrigin: "left center",
            transform: `translate(0, -50%) rotate(${deg}deg)`,
            background: "linear-gradient(90deg, transparent 0%, #aa44ff66 30%, #ff66ff88 60%, transparent 100%)",
            opacity: 0.6,
            animation: "ab-vortex-spin 2s linear infinite",
            willChange: "transform",
          }}
        />
      ))}
      {/* player silhouette falling in */}
      <div
        style={{
          position: "absolute", top: "42%", left: "50%",
          width: 32, height: 38,
          background: "#0f172a",
          borderRadius: 4,
          boxShadow: "0 0 18px #cc00ffcc, 0 0 40px #6600aa88",
          animation: "ab-player-fall 1.7s 0.1s ease-in forwards",
        }}
      />
      {/* outer vignette */}
      <div
        style={{
          position: "absolute", inset: 0,
          background: "radial-gradient(ellipse at center, transparent 30%, #000 90%)",
          animation: "ab-vignette-pulse 0.9s ease-in-out infinite",
        }}
      />
    </>
  );
}

function TunnelPhase() {
  const ringCount = 5;
  const streakCount = 12;
  return (
    <>
      {/* dark purple tunnel background */}
      <div
        style={{
          position: "absolute", inset: 0,
          background:
            "radial-gradient(ellipse at center, #1a0033 0%, #0a0014 50%, #000 100%)",
        }}
      />
      {/* expanding rings = depth */}
      {Array.from({ length: ringCount }).map((_, i) => (
        <div
          key={`ring-${i}`}
          style={{
            position: "absolute", top: "50%", left: "50%",
            width: 200, height: 200, borderRadius: "50%",
            border: "2px solid #aa44ff",
            animation: `ab-tunnel-ring 2.4s ${i * 0.48}s linear infinite`,
            willChange: "transform, opacity",
          }}
        />
      ))}
      {/* radial streaks */}
      {Array.from({ length: streakCount }).map((_, i) => {
        const angle = (360 / streakCount) * i;
        const hue = i % 3 === 0 ? "#ff66ff" : i % 3 === 1 ? "#aa44ff" : "#6600aa";
        return (
          <div
            key={`streak-${i}`}
            style={{
              position: "absolute", top: "50%", left: "50%",
              width: 3, height: 36,
              transformOrigin: "center top",
              transform: `translate(-50%, -50%) rotate(${angle}deg)`,
              background: `linear-gradient(180deg, ${hue} 0%, transparent 100%)`,
              animation: `ab-streak ${0.9 + (i % 4) * 0.2}s ${(i * 0.07) % 1}s linear infinite`,
              willChange: "transform, opacity",
            }}
          />
        );
      })}
      {/* dark center void */}
      <div
        style={{
          position: "absolute", top: "50%", left: "50%",
          width: 80, height: 80, borderRadius: "50%",
          background: "radial-gradient(circle, #000 0%, #1a0033 100%)",
          transform: "translate(-50%, -50%)",
          boxShadow: "0 0 40px #000, 0 0 80px #6600aa",
        }}
      />
      {/* faint whispers text */}
      <div
        style={{
          position: "absolute", top: "20%", left: "50%",
          transform: "translateX(-50%)",
          fontSize: 13, fontStyle: "italic", fontWeight: 600,
          color: "#a78bfa", opacity: 0.5,
          letterSpacing: "0.4em", textTransform: "uppercase",
          textShadow: "0 0 20px #6600aa",
          animation: "ab-sub-in 1.5s ease forwards",
        }}
      >
        the abyss claims you...
      </div>
      <div
        style={{
          position: "absolute", bottom: "22%", left: "50%",
          transform: "translateX(-50%)",
          fontSize: 13, fontStyle: "italic", fontWeight: 600,
          color: "#a78bfa", opacity: 0.5,
          letterSpacing: "0.4em", textTransform: "uppercase",
          textShadow: "0 0 20px #6600aa",
          animation: "ab-sub-in 1.5s 0.6s ease both",
        }}
      >
        ...the reaper waits.
      </div>
    </>
  );
}

function ArrivalPhase() {
  return (
    <>
      {/* stone-floor void castle interior */}
      <div
        style={{
          position: "absolute", inset: 0,
          background:
            "linear-gradient(180deg, #050008 0%, #0d0418 40%, #14071f 70%, #1c0a26 100%)",
        }}
      />
      {/* far back archway */}
      <div
        style={{
          position: "absolute",
          left: "50%", top: "50%",
          width: "min(70vw, 720px)", height: "min(85vh, 600px)",
          transform: "translate(-50%, -45%)",
          animation: "ab-castle-rise 1.6s ease-out forwards",
        }}
      >
        {/* big gothic arch silhouette */}
        <svg viewBox="0 0 720 600" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          <defs>
            <linearGradient id="arch-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1a0a26" />
              <stop offset="100%" stopColor="#080010" />
            </linearGradient>
            <radialGradient id="arch-glow" cx="50%" cy="60%" r="50%">
              <stop offset="0%" stopColor="#6600aa" stopOpacity="0.5" />
              <stop offset="60%" stopColor="#2a0044" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#000" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* glow behind arch */}
          <rect x="0" y="0" width="720" height="600" fill="url(#arch-glow)" />
          {/* outer wall */}
          <rect x="0" y="0" width="720" height="600" fill="url(#arch-grad)" />
          {/* arch opening */}
          <path
            d="M 200,600 L 200,260 Q 200,140 360,140 Q 520,140 520,260 L 520,600 Z"
            fill="#000"
          />
          {/* arch frame highlight */}
          <path
            d="M 200,600 L 200,260 Q 200,140 360,140 Q 520,140 520,260 L 520,600"
            stroke="#3d1d5a"
            strokeWidth="3"
            fill="none"
          />
          {/* stone pillars */}
          <rect x="170" y="140" width="30" height="460" fill="#0a0014" stroke="#2a1040" strokeWidth="1" />
          <rect x="520" y="140" width="30" height="460" fill="#0a0014" stroke="#2a1040" strokeWidth="1" />
          {/* spires */}
          <polygon points="160,140 200,40 200,140" fill="#0a0014" stroke="#2a1040" strokeWidth="1" />
          <polygon points="520,140 520,40 560,140" fill="#0a0014" stroke="#2a1040" strokeWidth="1" />
          {/* floor tiles hint */}
          <rect x="200" y="540" width="320" height="60" fill="#0a0418" opacity="0.7" />
          <line x1="200" y1="555" x2="520" y2="555" stroke="#1a0a26" strokeWidth="1" />
          <line x1="200" y1="575" x2="520" y2="575" stroke="#1a0a26" strokeWidth="1" />
        </svg>
        {/* blue torches on the pillars */}
        <div
          style={{
            position: "absolute", left: "23%", top: "44%",
            width: 14, height: 22, borderRadius: "50% 50% 30% 30%",
            background: "radial-gradient(circle, #66ddff 0%, #2299ff 50%, #0044aa 100%)",
            boxShadow: "0 0 24px #2299ff, 0 0 60px #2299ff66",
            animation: "ab-torch-flicker 0.7s ease-in-out infinite",
          }}
        />
        <div
          style={{
            position: "absolute", right: "23%", top: "44%",
            width: 14, height: 22, borderRadius: "50% 50% 30% 30%",
            background: "radial-gradient(circle, #66ddff 0%, #2299ff 50%, #0044aa 100%)",
            boxShadow: "0 0 24px #2299ff, 0 0 60px #2299ff66",
            animation: "ab-torch-flicker 0.7s 0.35s ease-in-out infinite",
          }}
        />
        {/* reaper silhouette deep in the arch */}
        <div
          style={{
            position: "absolute", left: "50%", top: "62%",
            transform: "translateX(-50%)",
            width: 70, height: 130,
            opacity: 0.92,
          }}
        >
          {/* hooded body */}
          <div style={{
            position: "absolute", left: "50%", top: 0,
            transform: "translateX(-50%)",
            width: 50, height: 130,
            background: "linear-gradient(180deg, #0a0014 0%, #050008 100%)",
            clipPath: "polygon(20% 0%, 80% 0%, 100% 25%, 100% 100%, 0% 100%, 0% 25%)",
            boxShadow: "0 0 30px #6600aa88",
          }} />
          {/* eyes */}
          <div style={{
            position: "absolute", left: "32%", top: "18%",
            width: 5, height: 7, borderRadius: 1,
            background: "#ff44ff",
            animation: "ab-eye-glow 1.4s ease-in-out infinite",
          }} />
          <div style={{
            position: "absolute", right: "32%", top: "18%",
            width: 5, height: 7, borderRadius: 1,
            background: "#ff44ff",
            animation: "ab-eye-glow 1.4s ease-in-out infinite",
          }} />
          {/* scythe shaft */}
          <div style={{
            position: "absolute", left: "85%", top: "5%",
            width: 2, height: 120,
            background: "linear-gradient(180deg, #2a1040 0%, #0a0014 100%)",
            transform: "rotate(-8deg)",
            transformOrigin: "top center",
          }} />
        </div>
      </div>
      {/* heavy vignette */}
      <div
        style={{
          position: "absolute", inset: 0,
          background: "radial-gradient(ellipse at center, transparent 25%, #000 85%)",
          pointerEvents: "none",
        }}
      />
    </>
  );
}

function TitlePhase() {
  return (
    <>
      {/* keep arrival background */}
      <div
        style={{
          position: "absolute", inset: 0,
          background:
            "linear-gradient(180deg, #050008 0%, #0d0418 40%, #14071f 70%, #1c0a26 100%)",
        }}
      />
      {/* faint vortex glow center-back */}
      <div
        style={{
          position: "absolute", top: "50%", left: "50%",
          width: 900, height: 900, borderRadius: "50%",
          transform: "translate(-50%, -50%)",
          background: "radial-gradient(circle, #6600aa55 0%, #6600aa22 30%, transparent 70%)",
        }}
      />
      <div
        style={{
          position: "absolute", inset: 0,
          display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontSize: "clamp(10px, 1.6vw, 14px)",
            color: "#a78bfa", letterSpacing: "0.5em",
            textTransform: "uppercase", fontWeight: 600,
            marginBottom: 18,
            textShadow: "0 0 16px #6600aa",
            animation: "ab-sub-in 0.8s ease forwards",
          }}
        >
          ▼ Level -2 ▼
        </div>
        <div
          style={{
            fontSize: "clamp(38px, 8vw, 88px)",
            fontWeight: 900,
            color: "#f3e8ff",
            letterSpacing: "0.18em",
            textShadow: "0 0 24px #cc00ff, 0 0 50px #6600aa",
            animation: "ab-title-in 1s ease forwards, ab-glitch 3s 1s ease infinite",
          }}
        >
          VOID CASTLE
        </div>
        <div
          style={{
            marginTop: 22,
            fontSize: "clamp(11px, 1.8vw, 15px)",
            fontStyle: "italic", fontWeight: 600,
            color: "#e9d5ff",
            letterSpacing: "0.3em",
            textShadow: "0 0 18px #cc00ff",
            opacity: 0,
            animation: "ab-sub-in 1.2s 0.6s ease forwards",
          }}
        >
          domain of the void reaper
        </div>
        <div
          style={{
            marginTop: 28,
            fontSize: "clamp(10px, 1.4vw, 12px)",
            color: "#a78bfa88", letterSpacing: "0.35em",
            textTransform: "uppercase", fontWeight: 600,
            opacity: 0,
            animation: "ab-sub-in 1.2s 1.4s ease forwards",
          }}
        >
          — turn back if you can —
        </div>
      </div>
      {/* vignette */}
      <div
        style={{
          position: "absolute", inset: 0,
          background: "radial-gradient(ellipse at center, transparent 20%, #000 95%)",
          pointerEvents: "none",
        }}
      />
    </>
  );
}

function FadePhase() {
  return (
    <div
      style={{
        position: "absolute", inset: 0,
        background: "#000",
        animation: "ab-fade-black 0.9s ease forwards",
      }}
    />
  );
}
