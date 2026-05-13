interface Props {
  skinId: string;
  voidTimer: number;
  godTimer: number;
  whiteTimer: number;
}

const VOID_MAX  = 2.5;
const GOD_MAX   = 3.0;
const WHITE_MAX = 3.0;

function getAlpha(timer: number, max: number): number {
  if (timer <= 0) return 0;
  const fadeInEnd   = max - 0.25;
  const fadeOutStart = 0.55;
  const fadeIn  = timer > fadeInEnd   ? (max - timer) / 0.25 : 1;
  const fadeOut = timer < fadeOutStart ? timer / fadeOutStart : 1;
  return Math.min(1, Math.max(0, Math.min(fadeIn, fadeOut)));
}

export default function AbilityCutscene({ skinId, voidTimer, godTimer, whiteTimer }: Props) {
  const isVoid  = skinId === "void"       && voidTimer  > 0;
  const isGod   = skinId === "crown"      && godTimer   > 0;
  const isWhite = skinId === "white_hole" && whiteTimer > 0;

  if (!isVoid && !isGod && !isWhite) return null;

  const alpha = isVoid
    ? getAlpha(voidTimer, VOID_MAX)
    : isGod
    ? getAlpha(godTimer, GOD_MAX)
    : getAlpha(whiteTimer, WHITE_MAX);

  if (alpha <= 0) return null;

  if (isVoid)  return <VoidCutscene alpha={alpha} timer={voidTimer}  />;
  if (isGod)   return <GodCutscene  alpha={alpha} timer={godTimer}   />;
  if (isWhite) return <WhiteCutscene alpha={alpha} timer={whiteTimer} />;
  return null;
}

function Bar({ top, alpha }: { top: boolean; alpha: number }) {
  return (
    <div style={{
      position: "absolute", left: 0, right: 0, height: "13%",
      top: top ? 0 : undefined, bottom: top ? undefined : 0,
      background: "#000", opacity: alpha, pointerEvents: "none",
    }} />
  );
}

function VoidCutscene({ alpha, timer }: { alpha: number; timer: number }) {
  const pulse = 0.5 + 0.5 * Math.sin(timer * 8);
  return (
    <>
      <style>{`
        @keyframes void-ring { 0%{transform:scale(0.6);opacity:0.9} 100%{transform:scale(1.8);opacity:0} }
        @keyframes void-text { from{opacity:0;letter-spacing:0.4em} to{opacity:1;letter-spacing:0.12em} }
        @keyframes void-glitch { 0%,92%,100%{transform:none} 93%{transform:translateX(3px)} 95%{transform:translateX(-3px)} 97%{transform:translateX(1px)} }
      `}</style>

      {/* Overlay */}
      <div style={{
        position: "absolute", inset: 0, borderRadius: "inherit",
        background: `radial-gradient(ellipse at 50% 50%, rgba(80,0,150,0.72) 0%, rgba(10,0,30,0.82) 100%)`,
        opacity: alpha, pointerEvents: "none", zIndex: 30,
      }} />

      {/* Cinematic bars */}
      <Bar top alpha={alpha} />
      <Bar top={false} alpha={alpha} />

      {/* Content */}
      <div style={{
        position: "absolute", inset: 0, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", zIndex: 31,
        opacity: alpha, pointerEvents: "none",
      }}>
        {/* Expanding void rings */}
        <div style={{
          position: "absolute", width: 160, height: 160,
          borderRadius: "50%", border: "2px solid #cc00ff",
          animation: "void-ring 0.8s ease-out infinite",
          boxShadow: "0 0 24px #cc00ff88, inset 0 0 24px #cc00ff44",
        }} />
        <div style={{
          position: "absolute", width: 160, height: 160,
          borderRadius: "50%", border: "2px solid #9900cc",
          animation: "void-ring 0.8s 0.27s ease-out infinite",
        }} />

        {/* Eye glow */}
        <div style={{
          width: 28, height: 28, borderRadius: "50%",
          background: `radial-gradient(circle, #ff00ff ${30 + pulse * 20}%, #7700bb 70%, transparent 100%)`,
          boxShadow: `0 0 ${20 + pulse * 16}px #cc00ff, 0 0 40px #9900cc88`,
          marginBottom: 22, position: "relative", zIndex: 1,
        }} />

        {/* Voice line */}
        <div style={{
          fontFamily: "'Segoe UI', system-ui, sans-serif",
          fontSize: "clamp(13px, 2.2vw, 18px)",
          fontStyle: "italic", fontWeight: 700,
          color: "#e9d5ff",
          textShadow: `0 0 18px #cc00ff, 0 0 40px #9900cc`,
          animation: "void-text 0.35s ease both, void-glitch 2.8s 0.4s ease infinite",
          letterSpacing: "0.12em",
          textAlign: "center",
        }}>
          "Space folds."
        </div>

        {/* Skin name tag */}
        <div style={{
          marginTop: 10, fontSize: "clamp(9px, 1.3vw, 11px)",
          color: "#a855f788", letterSpacing: "0.3em",
          textTransform: "uppercase", fontWeight: 600,
        }}>
          Void Entity
        </div>
      </div>
    </>
  );
}

function GodCutscene({ alpha, timer }: { alpha: number; timer: number }) {
  const pulse = 0.5 + 0.5 * Math.sin(timer * 6);
  return (
    <>
      <style>{`
        @keyframes god-ray  { 0%,100%{opacity:0.18} 50%{opacity:0.38} }
        @keyframes god-text { from{opacity:0;transform:scale(1.18)} to{opacity:1;transform:scale(1)} }
        @keyframes god-crown { 0%{transform:translateY(0) scale(1)} 50%{transform:translateY(-4px) scale(1.04)} 100%{transform:translateY(0) scale(1)} }
      `}</style>

      {/* Overlay */}
      <div style={{
        position: "absolute", inset: 0, borderRadius: "inherit",
        background: `radial-gradient(ellipse at 50% 35%, rgba(120,80,0,0.65) 0%, rgba(5,3,0,0.80) 100%)`,
        opacity: alpha, pointerEvents: "none", zIndex: 30,
      }} />

      {/* Light rays */}
      {[0, 40, 80, 120, 160, 200, 240, 300].map((deg) => (
        <div key={deg} style={{
          position: "absolute", top: "13%", left: "50%",
          width: 2, height: "50%", transformOrigin: "top center",
          transform: `translateX(-50%) rotate(${deg}deg)`,
          background: "linear-gradient(180deg, rgba(251,191,36,0.5) 0%, transparent 100%)",
          animation: `god-ray ${1.4 + deg * 0.003}s ${deg * 0.005}s ease-in-out infinite`,
          zIndex: 30, pointerEvents: "none",
        }} />
      ))}

      <Bar top alpha={alpha} />
      <Bar top={false} alpha={alpha} />

      <div style={{
        position: "absolute", inset: 0, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", zIndex: 31,
        opacity: alpha, pointerEvents: "none",
      }}>
        {/* Crown icon */}
        <div style={{
          fontSize: "clamp(22px, 4vw, 36px)",
          filter: `drop-shadow(0 0 ${10 + pulse * 8}px #fbbf24) drop-shadow(0 0 20px #f59e0b)`,
          animation: "god-crown 2s ease-in-out infinite",
          marginBottom: 14,
        }}>👑</div>

        {/* Voice line */}
        <div style={{
          fontFamily: "'Segoe UI', system-ui, sans-serif",
          fontSize: "clamp(13px, 2.2vw, 18px)",
          fontStyle: "italic", fontWeight: 700,
          color: "#fef9c3",
          textShadow: `0 0 16px #fbbf24, 0 0 36px #d97706`,
          animation: "god-text 0.4s ease both",
          letterSpacing: "0.1em",
          textAlign: "center",
        }}>
          "None shall fall."
        </div>

        <div style={{
          marginTop: 10, fontSize: "clamp(9px, 1.3vw, 11px)",
          color: "#fbbf2488", letterSpacing: "0.3em",
          textTransform: "uppercase", fontWeight: 600,
        }}>
          Champion
        </div>
      </div>
    </>
  );
}

function WhiteCutscene({ alpha, timer }: { alpha: number; timer: number }) {
  const isFlash = timer > WHITE_MAX - 0.35;
  const flashAlpha = isFlash ? (WHITE_MAX - timer) / 0.35 : 0;
  return (
    <>
      <style>{`
        @keyframes wh-text   { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        @keyframes wh-dust   { 0%{transform:translateY(0);opacity:0.7} 100%{transform:translateY(-28px);opacity:0} }
        @keyframes wh-expand { 0%{transform:scale(0.5);opacity:0.8} 100%{transform:scale(2.2);opacity:0} }
      `}</style>

      {/* Blinding white flash on trigger */}
      {isFlash && (
        <div style={{
          position: "absolute", inset: 0, zIndex: 35, pointerEvents: "none",
          background: "#ffffff", opacity: 1 - flashAlpha, borderRadius: "inherit",
        }} />
      )}

      {/* Overlay */}
      <div style={{
        position: "absolute", inset: 0, borderRadius: "inherit",
        background: `radial-gradient(ellipse at 50% 50%, rgba(200,235,255,0.18) 0%, rgba(0,5,15,0.78) 100%)`,
        opacity: alpha, pointerEvents: "none", zIndex: 30,
      }} />

      <Bar top alpha={alpha} />
      <Bar top={false} alpha={alpha} />

      <div style={{
        position: "absolute", inset: 0, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", zIndex: 31,
        opacity: alpha, pointerEvents: "none",
      }}>
        {/* Expanding ring */}
        <div style={{
          position: "absolute", width: 120, height: 120, borderRadius: "50%",
          border: "1.5px solid rgba(224,249,255,0.6)",
          animation: "wh-expand 1.1s ease-out infinite",
        }} />

        {/* Void sphere */}
        <div style={{
          width: 24, height: 24, borderRadius: "50%",
          background: "radial-gradient(circle, #e0f9ff 0%, #7dd3fc 40%, #0c4a6e 100%)",
          boxShadow: "0 0 24px #e0f9ff, 0 0 48px #7dd3fc66",
          marginBottom: 20, position: "relative", zIndex: 1,
        }} />

        {/* Drifting dust motes */}
        {[0,1,2,3,4].map((i) => (
          <div key={i} style={{
            position: "absolute",
            left: `${38 + i * 5}%`,
            bottom: `${28 + (i % 3) * 8}%`,
            width: 3, height: 3, borderRadius: "50%",
            background: "#e0f9ff",
            animation: `wh-dust ${1.2 + i * 0.25}s ${i * 0.18}s ease-in infinite`,
          }} />
        ))}

        {/* Voice line */}
        <div style={{
          fontFamily: "'Segoe UI', system-ui, sans-serif",
          fontSize: "clamp(11px, 2vw, 16px)",
          fontStyle: "italic", fontWeight: 600,
          color: "#f0faff",
          textShadow: "0 0 14px #e0f9ff, 0 0 30px #7dd3fc",
          animation: "wh-text 0.5s 0.1s ease both",
          letterSpacing: "0.08em",
          textAlign: "center",
          maxWidth: "70%",
        }}>
          "Aren't you tired of fighting?"
        </div>

        <div style={{
          marginTop: 10, fontSize: "clamp(9px, 1.3vw, 11px)",
          color: "#e0f9ff55", letterSpacing: "0.3em",
          textTransform: "uppercase", fontWeight: 600,
        }}>
          White Hole
        </div>
      </div>
    </>
  );
}
