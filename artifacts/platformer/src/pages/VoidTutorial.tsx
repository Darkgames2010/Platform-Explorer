import { useCallback, useEffect, useState } from "react";

interface Props {
  onDismiss: () => void;
}

type Phase = "reveal" | "tutorial" | "done";

export default function VoidTutorial({ onDismiss }: Props) {
  const [phase, setPhase] = useState<Phase>("reveal");
  const [blinkDemo, setBlinkDemo] = useState(false);
  const [revealIn, setRevealIn] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setRevealIn(true), 200);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (phase !== "reveal") return;
    const t = setTimeout(() => setPhase("tutorial"), 3000);
    return () => clearTimeout(t);
  }, [phase]);

  const triggerBlink = useCallback(() => {
    if (blinkDemo) return;
    setBlinkDemo(true);
    setTimeout(() => setPhase("done"), 1200);
  }, [blinkDemo]);

  useEffect(() => {
    if (phase !== "tutorial" || blinkDemo) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "z" || e.key === "Z") triggerBlink();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [phase, blinkDemo, triggerBlink]);

  return (
    <>
      <style>{`
        @keyframes void-pulse { 0%,100%{transform:scale(1);opacity:0.3} 50%{transform:scale(1.1);opacity:0.6} }
        @keyframes void-fade-up { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
        @keyframes void-float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-7px)} }
        @keyframes void-blink-out { 0%{opacity:1;transform:translateX(0) scaleX(1)} 30%{opacity:0.2;transform:translateX(-60px) scaleX(0.3)} 60%{opacity:0;transform:translateX(200px) scaleX(0.8)} 100%{opacity:1;transform:translateX(0) scaleX(1)} }
        @keyframes void-arrive { 0%{opacity:0;filter:blur(12px)} 60%{opacity:0.8} 100%{opacity:1;filter:blur(0)} }
        @keyframes void-pop { 0%{opacity:0;transform:scale(0.8)} 60%{transform:scale(1.05)} 100%{opacity:1;transform:scale(1)} }
        @keyframes void-star { 0%,100%{opacity:0.12} 50%{opacity:0.5} }
        @keyframes void-ring { 0%{transform:scale(0);opacity:0.8} 100%{transform:scale(1.6);opacity:0} }
      `}</style>

      <div
        className="fixed inset-0 z-[1000] flex items-center justify-center overflow-hidden"
        style={{ background: "radial-gradient(ellipse at 50% 40%, #0d0020 0%, #000000 100%)" }}
        onClick={phase === "reveal" ? () => setPhase("tutorial") : undefined}
      >
        {Array.from({ length: 35 }).map((_, i) => (
          <div key={i} style={{
            position: "absolute",
            width: i % 4 === 0 ? 3 : 2, height: i % 4 === 0 ? 3 : 2,
            borderRadius: "50%", background: i % 3 === 0 ? "#cc00ff" : "#ffffff",
            left: `${(i * 41 + 13) % 100}%`, top: `${(i * 67 + 9) % 100}%`,
            animation: `void-star ${1.6 + (i % 6) * 0.35}s ${(i * 0.22) % 2}s ease-in-out infinite`,
          }} />
        ))}

        {phase === "reveal" && (
          <div className="flex flex-col items-center text-center px-8" style={{ position: "relative" }}>
            <div style={{
              position: "absolute", width: 280, height: 280, borderRadius: "50%",
              border: "2px solid #cc00ff", animation: "void-ring 2.6s ease-out forwards", pointerEvents: "none",
            }} />
            <div style={{
              position: "absolute", width: 220, height: 220, borderRadius: "50%",
              border: "1px solid #cc00ff44", boxShadow: "0 0 50px #cc00ff22, inset 0 0 50px #cc00ff11",
              animation: "void-pulse 2.8s ease-in-out infinite", pointerEvents: "none",
            }} />
            <div style={{
              opacity: revealIn ? 1 : 0, transform: revealIn ? "none" : "translateY(14px) scale(0.97)",
              transition: "opacity 0.7s 0.2s ease, transform 0.7s 0.2s ease",
            }}>
              <div style={{
                width: 76, height: 76, borderRadius: "50%", margin: "0 auto 24px",
                background: "radial-gradient(circle at 38% 35%, #cc00ff 0%, #4c0099 50%, #050008 100%)",
                boxShadow: "0 0 40px #cc00ffaa, 0 0 80px #cc00ff33",
                animation: "void-float 3s ease-in-out infinite",
              }} />
              <p style={{ color: "#94a3b8", fontSize: 11, letterSpacing: "0.35em", fontWeight: 700, textTransform: "uppercase", marginBottom: 10, animation: "void-fade-up 0.5s 0.5s ease both" }}>
                New skin acquired
              </p>
              <h1 style={{ fontSize: 46, fontWeight: 900, lineHeight: 1, color: "#ffffff", textShadow: "0 0 30px #cc00ff, 0 0 60px #9900cc88", letterSpacing: "0.03em", animation: "void-fade-up 0.6s 0.7s ease both" }}>
                VOID<br />ENTITY
              </h1>
              <p style={{ color: "#cc00ffaa", fontSize: 13, fontStyle: "italic", marginTop: 12, animation: "void-fade-up 0.5s 1.0s ease both" }}>
                "Corrupted by the dimension."
              </p>
              <p style={{ color: "#ffffff22", fontSize: 12, marginTop: 36, animation: "void-fade-up 0.5s 2s ease both" }}>Click to continue</p>
            </div>
          </div>
        )}

        {phase === "tutorial" && (
          <div className="flex flex-col items-center gap-5 px-6 w-full max-w-lg" style={{ animation: "void-fade-up 0.5s ease both" }}>
            <div style={{ textAlign: "center" }}>
              <p style={{ color: "#94a3b8", fontSize: 11, letterSpacing: "0.3em", fontWeight: 700, textTransform: "uppercase", marginBottom: 5 }}>Special Ability</p>
              <h2 style={{ fontSize: 30, fontWeight: 900, color: "#ffffff", textShadow: "0 0 20px #cc00ff88", letterSpacing: "0.06em" }}>Z·BLINK</h2>
            </div>

            <div style={{ width: "100%", borderRadius: 16, background: "linear-gradient(135deg, #0d0020 0%, #04000f 100%)", border: "1px solid #cc00ff22", padding: "16px 20px" }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
                <div style={{ width: 44, height: 44, borderRadius: 10, flexShrink: 0, background: "linear-gradient(135deg, #cc00ff22, #0a0020)", border: "1.5px solid #cc00ff44", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>
                  🌀
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ color: "#e9d5ffcc", fontSize: 13, lineHeight: 1.5 }}>Teleport forward up to <strong style={{ color: "#cc00ff" }}>280 px</strong> in the direction you're facing. Short-range only — use it to skip hazards or close gaps.</p>
                  <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20, background: "#cc00ff15", color: "#cc00ff99", border: "1px solid #cc00ff33" }}>6s cooldown</span>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20, background: "#4ade8015", color: "#4ade8099", border: "1px solid #4ade8033" }}>Short range</span>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ width: "100%", borderRadius: 16, background: "rgba(0,0,0,0.6)", border: "1px solid rgba(255,255,255,0.07)", padding: "20px 20px 16px" }}>
              <p style={{ color: "#94a3b8", fontSize: 11, textAlign: "center", marginBottom: 16, textTransform: "uppercase", letterSpacing: "0.25em", fontWeight: 600 }}>Try it</p>
              <div style={{ position: "relative", height: 60, marginBottom: 12 }}>
                {/* Player sprite demo */}
                <div style={{
                  position: "absolute", left: blinkDemo ? "65%" : "20%", top: "50%", transform: "translateY(-50%)",
                  width: 28, height: 34, borderRadius: 4,
                  background: "radial-gradient(circle at 40% 40%, #cc00ff 0%, #6600aa 60%, #1a0030 100%)",
                  boxShadow: blinkDemo ? "0 0 20px #cc00ffcc" : "0 0 10px #cc00ff66",
                  transition: "left 0.25s ease, box-shadow 0.3s ease",
                  animation: blinkDemo ? "void-arrive 0.4s ease both" : "none",
                }}>
                  <div style={{ display: "flex", justifyContent: "center", gap: 5, paddingTop: 7 }}>
                    <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#ffffff", boxShadow: "0 0 4px #fff" }} />
                    <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#ffffff", boxShadow: "0 0 4px #fff" }} />
                  </div>
                </div>
                {/* Destination portal hint */}
                {!blinkDemo && (
                  <div style={{ position: "absolute", left: "calc(65% + 14px)", top: "50%", transform: "translate(-50%, -50%)", width: 28, height: 34, borderRadius: 4, border: "2px dashed #cc00ff44", opacity: 0.5 }} />
                )}
                {blinkDemo && (
                  <div style={{ position: "absolute", left: "20%", top: "50%", transform: "translateY(-50%)" }}>
                    {Array.from({ length: 8 }).map((_, i) => (
                      <div key={i} style={{
                        position: "absolute", width: 4, height: 4, borderRadius: "50%", background: "#cc00ff",
                        left: `${Math.cos(i / 8 * Math.PI * 2) * 18}px`,
                        top: `${Math.sin(i / 8 * Math.PI * 2) * 18}px`,
                        animation: "void-ring 0.6s ease-out forwards",
                        animationDelay: `${i * 0.03}s`,
                      }} />
                    ))}
                  </div>
                )}
                <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 3, borderRadius: 2, background: "rgba(255,255,255,0.06)" }} />
              </div>

              {!blinkDemo ? (
                <div style={{ textAlign: "center" }}>
                  <div style={{ display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                    <div style={{ width: 38, height: 38, borderRadius: 8, background: "rgba(255,255,255,0.06)", border: "1.5px solid rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 900, color: "#e9d5ff", fontFamily: "monospace", boxShadow: "0 2px 0 rgba(0,0,0,0.5)" }}>Z</div>
                    <span style={{ color: "#94a3b8", fontSize: 13 }}>to blink forward</span>
                  </div>
                  <div>
                    <button onClick={triggerBlink} style={{ padding: "8px 24px", borderRadius: 20, fontWeight: 700, fontSize: 13, background: "rgba(204,0,255,0.1)", border: "1px solid rgba(204,0,255,0.3)", color: "#e9d5ffcc", cursor: "pointer" }}
                      onMouseEnter={e => (e.currentTarget.style.background = "rgba(204,0,255,0.18)")}
                      onMouseLeave={e => (e.currentTarget.style.background = "rgba(204,0,255,0.1)")}>
                      Use mouse instead
                    </button>
                  </div>
                </div>
              ) : (
                <p style={{ textAlign: "center", color: "#cc00ffaa", fontSize: 13, fontStyle: "italic", animation: "void-fade-up 0.4s ease both" }}>You blinked through space…</p>
              )}
            </div>
          </div>
        )}

        {phase === "done" && (
          <div className="flex flex-col items-center text-center gap-5 px-8" style={{ animation: "void-pop 0.5s ease both" }}>
            <div style={{ width: 68, height: 68, borderRadius: "50%", background: "radial-gradient(circle at 38% 35%, #cc00ff 0%, #4c0099 50%, #050008 100%)", boxShadow: "0 0 40px #cc00ffaa", animation: "void-float 3s ease-in-out infinite" }} />
            <div>
              <h2 style={{ fontSize: 26, fontWeight: 900, color: "#ffffff", textShadow: "0 0 18px #cc00ff88", marginBottom: 8 }}>You're untraceable.</h2>
              <p style={{ color: "#94a3b8", fontSize: 13, maxWidth: 280, margin: "0 auto", lineHeight: 1.6 }}>Equip the <span style={{ color: "#e9d5ffcc", fontWeight: 700 }}>Void Entity</span> skin and press <span style={{ color: "#cc00ffcc", fontWeight: 700, fontFamily: "monospace" }}>Z</span> to blink forward mid-level.</p>
            </div>
            <button onClick={onDismiss} style={{ marginTop: 8, padding: "12px 40px", borderRadius: 24, fontWeight: 800, fontSize: 15, background: "linear-gradient(135deg, #cc00ff22, #0a0020aa)", border: "1.5px solid #cc00ffaa", color: "#ffffff", cursor: "pointer", boxShadow: "0 0 24px #cc00ff33", transition: "all 0.15s" }}
              onMouseEnter={e => (e.currentTarget.style.boxShadow = "0 0 40px #cc00ff66")}
              onMouseLeave={e => (e.currentTarget.style.boxShadow = "0 0 24px #cc00ff33")}>
              Continue
            </button>
          </div>
        )}
      </div>
    </>
  );
}
