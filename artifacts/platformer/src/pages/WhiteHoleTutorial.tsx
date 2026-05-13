import { useCallback, useEffect, useState } from "react";

interface Props {
  onDismiss: () => void;
}

type Phase = "reveal" | "tutorial" | "done";

const ENEMY_COUNT = 5;

function EnemySprite({ vanished, delay }: { vanished: boolean; delay: number }) {
  return (
    <div
      style={{
        transition: `opacity 0.5s ${delay}s ease, transform 0.5s ${delay}s ease, filter 0.5s ${delay}s ease`,
        opacity: vanished ? 0 : 1,
        transform: vanished ? "scale(0.2) translateY(-30px)" : "scale(1) translateY(0)",
        filter: vanished ? "blur(8px) brightness(3)" : "none",
        width: 36,
        height: 42,
        flexShrink: 0,
        position: "relative",
      }}
    >
      <div style={{
        width: "100%", height: "100%",
        background: "linear-gradient(180deg, #1a0a0a 0%, #2d0000 100%)",
        borderRadius: 4,
        border: "1.5px solid #ef444466",
        boxShadow: "0 0 8px #ef444433",
        position: "relative",
        overflow: "hidden",
      }}>
        <div style={{ position: "absolute", top: 8, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 6 }}>
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#ef4444", boxShadow: "0 0 6px #ef4444" }} />
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#ef4444", boxShadow: "0 0 6px #ef4444" }} />
        </div>
        <div style={{ position: "absolute", bottom: 6, left: "50%", transform: "translateX(-50%)", width: 20, height: 3, background: "#ef444444", borderRadius: 2 }} />
      </div>
    </div>
  );
}

export default function WhiteHoleTutorial({ onDismiss }: Props) {
  const [phase, setPhase] = useState<Phase>("reveal");
  const [vanished, setVanished] = useState(false);
  const [flash, setFlash] = useState(false);
  const [revealTextIn, setRevealTextIn] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setRevealTextIn(true), 300);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (phase !== "reveal") return;
    const t = setTimeout(() => setPhase("tutorial"), 3200);
    return () => clearTimeout(t);
  }, [phase]);

  const triggerVanish = useCallback(() => {
    if (vanished) return;
    setVanished(true);
    setFlash(true);
    setTimeout(() => setFlash(false), 350);
    setTimeout(() => setPhase("done"), 1400);
  }, [vanished]);

  useEffect(() => {
    if (phase !== "tutorial" || vanished) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "z" || e.key === "Z") triggerVanish();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [phase, vanished, triggerVanish]);

  return (
    <>
      <style>{`
        @keyframes wh-ring-expand {
          0%   { transform: scale(0); opacity: 1; }
          60%  { transform: scale(1); opacity: 0.6; }
          100% { transform: scale(1.4); opacity: 0; }
        }
        @keyframes wh-ring-pulse {
          0%, 100% { transform: scale(1); opacity: 0.25; }
          50%       { transform: scale(1.08); opacity: 0.45; }
        }
        @keyframes wh-float {
          0%, 100% { transform: translateY(0); }
          50%       { transform: translateY(-8px); }
        }
        @keyframes wh-fade-up {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes wh-flash {
          0%   { opacity: 0; }
          25%  { opacity: 1; }
          100% { opacity: 0; }
        }
        @keyframes wh-particle {
          0%   { opacity: 1; transform: translate(0,0) scale(1); }
          100% { opacity: 0; transform: translate(var(--px), var(--py)) scale(0); }
        }
        @keyframes wh-star-twinkle {
          0%, 100% { opacity: 0.15; }
          50%       { opacity: 0.6; }
        }
        @keyframes wh-slide-in {
          from { opacity: 0; transform: translateX(-24px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes wh-done-pop {
          0%   { opacity: 0; transform: scale(0.8); }
          60%  { transform: scale(1.06); }
          100% { opacity: 1; transform: scale(1); }
        }
      `}</style>

      <div
        className="fixed inset-0 z-[1000] flex items-center justify-center overflow-hidden"
        style={{ background: "radial-gradient(ellipse at 50% 40%, #07001a 0%, #000000 100%)" }}
        onClick={phase === "reveal" ? () => setPhase("tutorial") : undefined}
      >
        {/* Ambient background stars */}
        {Array.from({ length: 40 }).map((_, i) => (
          <div key={i} style={{
            position: "absolute",
            width: i % 5 === 0 ? 3 : 2,
            height: i % 5 === 0 ? 3 : 2,
            borderRadius: "50%",
            background: "#ffffff",
            left: `${(i * 37 + 11) % 100}%`,
            top:  `${(i * 53 + 7)  % 100}%`,
            animation: `wh-star-twinkle ${1.8 + (i % 7) * 0.4}s ${(i * 0.19) % 2}s ease-in-out infinite`,
          }} />
        ))}

        {/* White flash on vanish */}
        {flash && (
          <div style={{
            position: "absolute", inset: 0,
            background: "radial-gradient(ellipse at center, #ffffff 0%, #e0f9ff88 40%, transparent 100%)",
            animation: "wh-flash 0.35s ease forwards",
            pointerEvents: "none",
            zIndex: 10,
          }} />
        )}

        {/* ── PHASE: REVEAL ── */}
        {phase === "reveal" && (
          <div className="flex flex-col items-center text-center px-8" style={{ position: "relative" }}>
            {/* Expanding ring */}
            <div style={{
              position: "absolute",
              width: 320, height: 320,
              borderRadius: "50%",
              border: "3px solid #e0f9ff",
              animation: "wh-ring-expand 2.8s ease-out forwards",
              pointerEvents: "none",
            }} />
            {/* Persistent glow ring */}
            <div style={{
              position: "absolute",
              width: 260, height: 260,
              borderRadius: "50%",
              border: "1.5px solid #e0f9ff55",
              boxShadow: "0 0 60px #e0f9ff33, inset 0 0 60px #e0f9ff11",
              animation: "wh-ring-pulse 3s ease-in-out infinite",
              pointerEvents: "none",
            }} />

            <div style={{
              opacity: revealTextIn ? 1 : 0,
              transform: revealTextIn ? "translateY(0) scale(1)" : "translateY(16px) scale(0.97)",
              transition: "opacity 0.7s 0.2s ease, transform 0.7s 0.2s ease",
            }}>
              {/* Skin orb */}
              <div style={{
                width: 80, height: 80, borderRadius: "50%", margin: "0 auto 28px",
                background: "radial-gradient(circle at 38% 35%, #ffffff 0%, #b0f0ff 45%, #001a2e 100%)",
                boxShadow: "0 0 40px #e0f9ffaa, 0 0 80px #e0f9ff44",
                animation: "wh-float 3s ease-in-out infinite",
              }} />

              <p style={{
                color: "#94a3b8", fontSize: 11, letterSpacing: "0.35em", fontWeight: 700,
                textTransform: "uppercase", marginBottom: 10,
                animation: "wh-fade-up 0.6s 0.5s ease both",
              }}>
                New skin acquired
              </p>
              <h1 style={{
                fontSize: 52, fontWeight: 900, lineHeight: 1, color: "#ffffff",
                textShadow: "0 0 30px #e0f9ff, 0 0 60px #b0f0ff88",
                letterSpacing: "0.02em",
                animation: "wh-fade-up 0.6s 0.7s ease both",
              }}>
                WHITE<br />HOLE
              </h1>
              <p style={{
                color: "#e0f9ffaa", fontSize: 14, fontStyle: "italic", marginTop: 14, letterSpacing: "0.05em",
                animation: "wh-fade-up 0.6s 1.1s ease both",
              }}>
                "The weight of nothing."
              </p>
              <p style={{
                color: "#ffffff33", fontSize: 12, marginTop: 40,
                animation: "wh-fade-up 0.5s 2s ease both",
              }}>
                Click anywhere to continue
              </p>
            </div>
          </div>
        )}

        {/* ── PHASE: TUTORIAL ── */}
        {phase === "tutorial" && (
          <div className="flex flex-col items-center gap-6 px-6 w-full max-w-lg"
            style={{ animation: "wh-fade-up 0.5s ease both" }}>

            <div style={{ textAlign: "center" }}>
              <p style={{ color: "#94a3b8", fontSize: 11, letterSpacing: "0.3em", fontWeight: 700, textTransform: "uppercase", marginBottom: 6 }}>
                Special Ability
              </p>
              <h2 style={{
                fontSize: 32, fontWeight: 900, color: "#ffffff",
                textShadow: "0 0 20px #e0f9ff88",
                letterSpacing: "0.08em",
              }}>
                Z·VANISH
              </h2>
            </div>

            {/* Ability card */}
            <div style={{
              width: "100%", borderRadius: 16,
              background: "linear-gradient(135deg, #0d0020 0%, #050010 100%)",
              border: "1px solid #e0f9ff22",
              boxShadow: "0 0 30px #e0f9ff11",
              padding: "16px 20px",
              animation: "wh-slide-in 0.4s 0.1s ease both",
            }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 10, flexShrink: 0,
                  background: "linear-gradient(135deg, #e0f9ff22, #001a2e)",
                  border: "1.5px solid #e0f9ff33",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 22,
                }}>
                  ⚪
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ color: "#e0f9ffcc", fontSize: 13, lineHeight: 1.5 }}>
                    Vanish all enemies currently on screen — permanently. They will not respawn.
                  </p>
                  <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
                    <span style={{
                      fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20,
                      background: "#e0f9ff15", color: "#e0f9ff99", border: "1px solid #e0f9ff22",
                    }}>
                      8s cooldown
                    </span>
                    <span style={{
                      fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20,
                      background: "#4ade8015", color: "#4ade8099", border: "1px solid #4ade8033",
                    }}>
                      Permanent effect
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Demo arena */}
            <div style={{
              width: "100%", borderRadius: 16,
              background: "rgba(0,0,0,0.6)",
              border: "1px solid rgba(255,255,255,0.07)",
              padding: "20px 20px 16px",
              animation: "wh-slide-in 0.4s 0.2s ease both",
            }}>
              <p style={{
                color: "#94a3b8", fontSize: 11, textAlign: "center", marginBottom: 16,
                textTransform: "uppercase", letterSpacing: "0.25em", fontWeight: 600,
              }}>
                Try it
              </p>

              {/* Enemy row */}
              <div style={{ display: "flex", justifyContent: "center", gap: 16, marginBottom: 12, minHeight: 54 }}>
                {Array.from({ length: ENEMY_COUNT }).map((_, i) => (
                  <EnemySprite key={i} vanished={vanished} delay={i * 0.07} />
                ))}
              </div>

              {/* Ground */}
              <div style={{
                height: 3, borderRadius: 2, marginBottom: 16,
                background: vanished
                  ? "linear-gradient(90deg, transparent 0%, #e0f9ff33 50%, transparent 100%)"
                  : "rgba(255,255,255,0.06)",
                transition: "background 0.8s ease",
              }} />

              {!vanished ? (
                <div style={{ textAlign: "center" }}>
                  <div style={{
                    display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 12,
                  }}>
                    <div style={{
                      width: 38, height: 38, borderRadius: 8,
                      background: "rgba(255,255,255,0.06)",
                      border: "1.5px solid rgba(255,255,255,0.15)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 16, fontWeight: 900, color: "#e0f9ff",
                      fontFamily: "monospace",
                      boxShadow: "0 2px 0 rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)",
                    }}>
                      Z
                    </div>
                    <span style={{ color: "#94a3b8", fontSize: 13 }}>to vanish all enemies</span>
                  </div>
                  <div>
                    <button
                      onClick={triggerVanish}
                      style={{
                        padding: "8px 24px", borderRadius: 20, fontWeight: 700, fontSize: 13,
                        background: "rgba(224,249,255,0.08)",
                        border: "1px solid rgba(224,249,255,0.2)",
                        color: "#e0f9ffcc", cursor: "pointer",
                        transition: "all 0.15s",
                      }}
                      onMouseEnter={e => (e.currentTarget.style.background = "rgba(224,249,255,0.14)")}
                      onMouseLeave={e => (e.currentTarget.style.background = "rgba(224,249,255,0.08)")}
                    >
                      Use mouse instead
                    </button>
                  </div>
                </div>
              ) : (
                <p style={{
                  textAlign: "center", color: "#e0f9ff99", fontSize: 13,
                  fontStyle: "italic", animation: "wh-fade-up 0.5s ease both",
                }}>
                  Enemies vanished…
                </p>
              )}
            </div>
          </div>
        )}

        {/* ── PHASE: DONE ── */}
        {phase === "done" && (
          <div className="flex flex-col items-center text-center gap-5 px-8"
            style={{ animation: "wh-done-pop 0.5s ease both" }}>

            <div style={{
              width: 70, height: 70, borderRadius: "50%",
              background: "radial-gradient(circle at 38% 35%, #ffffff 0%, #b0f0ff 50%, #001a2e 100%)",
              boxShadow: "0 0 40px #e0f9ffaa",
              animation: "wh-float 3s ease-in-out infinite",
            }} />

            <div>
              <h2 style={{
                fontSize: 28, fontWeight: 900, color: "#ffffff",
                textShadow: "0 0 20px #e0f9ff88", marginBottom: 8,
              }}>
                You're ready.
              </h2>
              <p style={{ color: "#94a3b8", fontSize: 13, maxWidth: 280, margin: "0 auto", lineHeight: 1.6 }}>
                Equip the <span style={{ color: "#e0f9ffcc", fontWeight: 700 }}>White Hole</span> skin
                and press <span style={{ color: "#e0f9ffcc", fontWeight: 700, fontFamily: "monospace" }}>Z</span> in-game
                to vanish your enemies.
              </p>
            </div>

            <button
              onClick={onDismiss}
              style={{
                marginTop: 8, padding: "12px 40px", borderRadius: 24,
                fontWeight: 800, fontSize: 15, letterSpacing: "0.04em",
                background: "linear-gradient(135deg, #e0f9ff22 0%, #001a2e88 100%)",
                border: "1.5px solid #e0f9ffaa",
                color: "#ffffff",
                cursor: "pointer",
                boxShadow: "0 0 24px #e0f9ff33",
                transition: "all 0.15s",
              }}
              onMouseEnter={e => (e.currentTarget.style.boxShadow = "0 0 40px #e0f9ff66")}
              onMouseLeave={e => (e.currentTarget.style.boxShadow = "0 0 24px #e0f9ff33")}
            >
              Continue
            </button>
          </div>
        )}
      </div>
    </>
  );
}
