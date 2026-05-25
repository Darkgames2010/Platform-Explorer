import { useEffect, useState } from "react";

interface Props {
  onBack: () => void;
  flavor?: "hidden" | "void";
}

const STARS = Array.from({ length: 80 }, (_, i) => ({
  x: (i * 137.5) % 100,
  y: (i * 83.3) % 100,
  r: 0.5 + (i % 4) * 0.4,
  speed: 0.3 + (i % 5) * 0.15,
  delay: (i % 8) * 0.4,
}));

type Section = { heading: string; lines: string[]; color: string };

const HIDDEN_SECTIONS: Section[] = [
  {
    heading: "HIDDEN DIMENSION",
    lines: ["You found the secret.", "Most players never make it this far."],
    color: "#cc44ff",
  },
  {
    heading: "GAME CREATED BY",
    lines: ["You  &  Replit AI"],
    color: "#fbbf24",
  },
  {
    heading: "LEVEL DESIGN",
    lines: [
      "Level 1 · Green Hills",
      "Level 2 · Sky Docks",
      "Level 3 · Mystic Spires",
      "Level 4 · Lava Run",
      "Level 5 · Golden Summit",
      "Level 6 · The Green Run → Hidden Dimension",
    ],
    color: "#4ade80",
  },
  {
    heading: "BUILT WITH",
    lines: ["React · TypeScript · HTML5 Canvas", "Tailwind CSS · Vite · pnpm"],
    color: "#38bdf8",
  },
  {
    heading: "SPECIAL THANKS",
    lines: ["To every player who found the crack."],
    color: "#a78bfa",
  },
];

const VOID_SECTIONS: Section[] = [
  {
    heading: "VOID CASTLE",
    lines: ["You faced the Reaper.", "And the Reaper fell."],
    color: "#38bdf8",
  },
  {
    heading: "FINAL BOSS",
    lines: ["The Void Reaper", "Slain by holy light"],
    color: "#cc44ff",
  },
  {
    heading: "THE JOURNEY",
    lines: [
      "Tutorial · First Steps",
      "Levels 1–5 · The mortal world",
      "Level 6 · The Green Run",
      "Hidden Dimension · The crack",
      "Abyss · Into nothing",
      "Void Castle · The throne",
    ],
    color: "#4ade80",
  },
  {
    heading: "GAME CREATED BY",
    lines: ["You  &  Replit AI"],
    color: "#fbbf24",
  },
  {
    heading: "BUILT WITH",
    lines: ["React · TypeScript · HTML5 Canvas", "Tailwind CSS · Vite · pnpm"],
    color: "#38bdf8",
  },
  {
    heading: "IN MEMORIAM",
    lines: ['"We will meet again.', 'Be it in Hell or Heaven."'],
    color: "#f97316",
  },
  {
    heading: "SPECIAL THANKS",
    lines: ["To every player brave enough", "to walk into the void."],
    color: "#a78bfa",
  },
];

export default function Credits({ onBack, flavor = "hidden" }: Props) {
  const [visible, setVisible] = useState(false);
  const [sectionIdx, setSectionIdx] = useState(0);
  const SECTIONS = flavor === "void" ? VOID_SECTIONS : HIDDEN_SECTIONS;
  const headlineTop = flavor === "void" ? "★ THE REAPER FALLS ★" : "★ CONGRATULATIONS ★";
  const headlineMain = flavor === "void" ? "YOU SURVIVED" : "YOU ESCAPED";
  const headlineSub = flavor === "void" ? "THE VOID CASTLE" : "THE HIDDEN DIMENSION";
  const headlineColor = flavor === "void" ? "#38bdf8" : "#cc44ff";
  const bgGradient = flavor === "void"
    ? "radial-gradient(ellipse at 50% 40%, #0a0420 0%, #02000a 70%)"
    : "radial-gradient(ellipse at 50% 40%, #1a003a 0%, #05000f 70%)";

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 80);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!visible) return;
    const t = setInterval(() => {
      setSectionIdx((prev) => {
        if (prev < SECTIONS.length - 1) return prev + 1;
        clearInterval(t);
        return prev;
      });
    }, 2200);
    return () => clearInterval(t);
  }, [visible]);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: bgGradient,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        position: "relative",
        fontFamily: "monospace",
      }}
    >
      <style>{`
        @keyframes twinkle {
          0%, 100% { opacity: 0.2; }
          50% { opacity: 0.9; }
        }
        @keyframes floatUp {
          0% { transform: translateY(30px); opacity: 0; }
          100% { transform: translateY(0); opacity: 1; }
        }
        @keyframes beamPulse {
          0%, 100% { opacity: 0.55; }
          50% { opacity: 0.9; }
        }
        @keyframes particleDrift {
          0%   { transform: translateY(0) translateX(0) scale(1); opacity: 0.6; }
          50%  { opacity: 1; }
          100% { transform: translateY(-120px) translateX(30px) scale(0.4); opacity: 0; }
        }
        @keyframes glowPulse {
          0%, 100% { text-shadow: 0 0 18px currentColor, 0 0 40px currentColor; }
          50% { text-shadow: 0 0 32px currentColor, 0 0 80px currentColor, 0 0 120px currentColor; }
        }
        @keyframes sectionFadeIn {
          0% { opacity: 0; transform: translateY(22px); }
          100% { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Stars */}
      {STARS.map((s, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: s.r * 2,
            height: s.r * 2,
            borderRadius: "50%",
            background: "#fff",
            animation: `twinkle ${2 + s.speed}s ${s.delay}s ease-in-out infinite`,
          }}
        />
      ))}

      {/* Floating dimension particles */}
      {Array.from({ length: 14 }, (_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: `${10 + (i * 6.5) % 80}%`,
            bottom: `${5 + (i * 13) % 40}%`,
            width: 4,
            height: 4,
            borderRadius: "50%",
            background: i % 3 === 0 ? "#cc44ff" : i % 3 === 1 ? "#6622cc" : "#ff44aa",
            animation: `particleDrift ${3 + (i % 4) * 0.8}s ${i * 0.55}s ease-in infinite`,
          }}
        />
      ))}

      {/* Light beam */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: "50%",
          transform: "translateX(-50%)",
          width: 260,
          height: "70%",
          background: "linear-gradient(180deg, rgba(200,80,255,0.6) 0%, rgba(130,0,220,0.2) 55%, transparent 100%)",
          animation: "beamPulse 2.5s ease-in-out infinite",
          pointerEvents: "none",
        }}
      />

      {/* Main content */}
      <div
        style={{
          opacity: visible ? 1 : 0,
          transition: "opacity 1.2s ease",
          textAlign: "center",
          zIndex: 1,
          maxWidth: 540,
          padding: "0 24px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 8,
        }}
      >
        {/* Title */}
        <div
          style={{
            fontSize: 13,
            letterSpacing: "0.35em",
            color: headlineColor,
            marginBottom: 4,
            animation: visible ? "floatUp 0.9s ease forwards, glowPulse 3s ease-in-out infinite" : "none",
          }}
        >
          {headlineTop}
        </div>
        <div
          style={{
            fontSize: 38,
            fontWeight: "bold",
            color: "#ffffff",
            letterSpacing: "0.06em",
            lineHeight: 1.15,
            animation: visible ? "floatUp 1s 0.2s ease both" : "none",
            textShadow: "0 0 40px rgba(200,100,255,0.8)",
          }}
        >
          {headlineMain}
        </div>
        <div
          style={{
            fontSize: 15,
            color: "#a855f7",
            letterSpacing: "0.2em",
            marginBottom: 32,
            animation: visible ? "floatUp 1s 0.5s ease both" : "none",
          }}
        >
          {headlineSub}
        </div>

        {/* Divider */}
        <div style={{ width: 180, height: 1, background: "linear-gradient(90deg, transparent, #7c3aed, transparent)", marginBottom: 32 }} />

        {/* Credits sections */}
        <div style={{ display: "flex", flexDirection: "column", gap: 28, width: "100%" }}>
          {SECTIONS.map((sec, i) => (
            <div
              key={i}
              style={{
                animation: i <= sectionIdx ? `sectionFadeIn 0.8s ease both` : "none",
                opacity: i <= sectionIdx ? 1 : 0,
                transitionDelay: `${i * 0.1}s`,
              }}
            >
              <div
                style={{
                  fontSize: 10,
                  letterSpacing: "0.28em",
                  color: sec.color,
                  marginBottom: 6,
                  textTransform: "uppercase",
                }}
              >
                {sec.heading}
              </div>
              {sec.lines.map((line, j) => (
                <div
                  key={j}
                  style={{
                    fontSize: 16,
                    color: "#e2e8f0",
                    lineHeight: 1.7,
                    textShadow: `0 0 12px ${sec.color}66`,
                  }}
                >
                  {line}
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Footer */}
        {sectionIdx >= SECTIONS.length - 1 && (
          <div
            style={{
              marginTop: 48,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 16,
              animation: "sectionFadeIn 1s ease both",
            }}
          >
            <div style={{ fontSize: 13, color: "#64748b", letterSpacing: "0.1em" }}>
              Thank you for playing.
            </div>
            <button
              onClick={onBack}
              style={{
                padding: "12px 36px",
                background: "rgba(124, 58, 237, 0.18)",
                border: "1.5px solid #7c3aed",
                borderRadius: 10,
                color: "#c084fc",
                fontSize: 14,
                fontFamily: "monospace",
                letterSpacing: "0.12em",
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => {
                (e.target as HTMLElement).style.background = "rgba(124, 58, 237, 0.4)";
                (e.target as HTMLElement).style.color = "#e9d5ff";
              }}
              onMouseLeave={(e) => {
                (e.target as HTMLElement).style.background = "rgba(124, 58, 237, 0.18)";
                (e.target as HTMLElement).style.color = "#c084fc";
              }}
            >
              ↩ RETURN TO MENU
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
