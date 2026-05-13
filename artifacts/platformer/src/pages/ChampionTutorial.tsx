import { useCallback, useEffect, useState } from "react";

interface Props {
  onDismiss: () => void;
}

type Phase = "reveal" | "tutorial" | "done";

export default function ChampionTutorial({ onDismiss }: Props) {
  const [phase, setPhase] = useState<Phase>("reveal");
  const [godDemo, setGodDemo] = useState(false);
  const [revealIn, setRevealIn] = useState(false);
  const [demoTimer, setDemoTimer] = useState(10);

  useEffect(() => {
    const t = setTimeout(() => setRevealIn(true), 200);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (phase !== "reveal") return;
    const t = setTimeout(() => setPhase("tutorial"), 3000);
    return () => clearTimeout(t);
  }, [phase]);

  const triggerGodMode = useCallback(() => {
    if (godDemo) return;
    setGodDemo(true);
    setDemoTimer(10);
  }, [godDemo]);

  useEffect(() => {
    if (!godDemo) return;
    const interval = setInterval(() => {
      setDemoTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setTimeout(() => setPhase("done"), 400);
          return 0;
        }
        return prev - 1;
      });
    }, 200);
    return () => clearInterval(interval);
  }, [godDemo]);

  useEffect(() => {
    if (phase !== "tutorial" || godDemo) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "z" || e.key === "Z") triggerGodMode();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [phase, godDemo, triggerGodMode]);

  return (
    <>
      <style>{`
        @keyframes champ-ring { 0%{transform:scale(0);opacity:0.8} 100%{transform:scale(1.5);opacity:0} }
        @keyframes champ-fade-up { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
        @keyframes champ-float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-7px)} }
        @keyframes champ-glow { 0%,100%{box-shadow:0 0 20px #fbbf24aa,0 0 50px #f59e0b33} 50%{box-shadow:0 0 40px #fbbf24ff,0 0 80px #f59e0b66} }
        @keyframes champ-pop { 0%{opacity:0;transform:scale(0.8)} 60%{transform:scale(1.06)} 100%{opacity:1;transform:scale(1)} }
        @keyframes champ-shield-pulse { 0%,100%{transform:scale(1);opacity:0.6} 50%{transform:scale(1.15);opacity:1} }
        @keyframes champ-star { 0%,100%{opacity:0.12} 50%{opacity:0.55} }
      `}</style>

      <div className="fixed inset-0 z-[1000] flex items-center justify-center overflow-hidden"
        style={{ background: "radial-gradient(ellipse at 50% 40%, #110800 0%, #000000 100%)" }}
        onClick={phase === "reveal" ? () => setPhase("tutorial") : undefined}
      >
        {Array.from({ length: 35 }).map((_, i) => (
          <div key={i} style={{
            position: "absolute", width: i % 4 === 0 ? 3 : 2, height: i % 4 === 0 ? 3 : 2,
            borderRadius: "50%", background: i % 3 === 0 ? "#fbbf24" : "#ffffff",
            left: `${(i * 41 + 13) % 100}%`, top: `${(i * 67 + 9) % 100}%`,
            animation: `champ-star ${1.6 + (i % 6) * 0.35}s ${(i * 0.22) % 2}s ease-in-out infinite`,
          }} />
        ))}

        {phase === "reveal" && (
          <div className="flex flex-col items-center text-center px-8" style={{ position: "relative" }}>
            <div style={{ position: "absolute", width: 280, height: 280, borderRadius: "50%", border: "2px solid #fbbf24", animation: "champ-ring 2.6s ease-out forwards", pointerEvents: "none" }} />
            <div style={{
              opacity: revealIn ? 1 : 0, transform: revealIn ? "none" : "translateY(14px) scale(0.97)",
              transition: "opacity 0.7s 0.2s ease, transform 0.7s 0.2s ease",
            }}>
              <div style={{ width: 76, height: 76, borderRadius: "50%", margin: "0 auto 24px", background: "radial-gradient(circle at 38% 35%, #fef08a 0%, #fbbf24 50%, #78350f 100%)", boxShadow: "0 0 40px #fbbf24aa, 0 0 80px #f59e0b33", animation: "champ-float 3s ease-in-out infinite" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontSize: 30 }}>👑</div>
              </div>
              <p style={{ color: "#94a3b8", fontSize: 11, letterSpacing: "0.35em", fontWeight: 700, textTransform: "uppercase", marginBottom: 10, animation: "champ-fade-up 0.5s 0.5s ease both" }}>New skin acquired</p>
              <h1 style={{ fontSize: 46, fontWeight: 900, lineHeight: 1, color: "#ffffff", textShadow: "0 0 30px #fbbf24, 0 0 60px #f59e0b88", letterSpacing: "0.03em", animation: "champ-fade-up 0.6s 0.7s ease both" }}>
                CHAMPION
              </h1>
              <p style={{ color: "#fbbf24aa", fontSize: 13, fontStyle: "italic", marginTop: 12, animation: "champ-fade-up 0.5s 1.0s ease both" }}>"Claimed every achievement."</p>
              <p style={{ color: "#ffffff22", fontSize: 12, marginTop: 36, animation: "champ-fade-up 0.5s 2s ease both" }}>Click to continue</p>
            </div>
          </div>
        )}

        {phase === "tutorial" && (
          <div className="flex flex-col items-center gap-5 px-6 w-full max-w-lg" style={{ animation: "champ-fade-up 0.5s ease both" }}>
            <div style={{ textAlign: "center" }}>
              <p style={{ color: "#94a3b8", fontSize: 11, letterSpacing: "0.3em", fontWeight: 700, textTransform: "uppercase", marginBottom: 5 }}>Special Ability</p>
              <h2 style={{ fontSize: 30, fontWeight: 900, color: "#ffffff", textShadow: "0 0 20px #fbbf2488", letterSpacing: "0.06em" }}>Z·GOD MODE</h2>
            </div>

            <div style={{ width: "100%", borderRadius: 16, background: "linear-gradient(135deg, #1a0e00 0%, #0a0500 100%)", border: "1px solid #fbbf2422", padding: "16px 20px" }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
                <div style={{ width: 44, height: 44, borderRadius: 10, flexShrink: 0, background: "linear-gradient(135deg, #fbbf2422, #1a0e00)", border: "1.5px solid #fbbf2444", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>
                  🛡️
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ color: "#fef9c3cc", fontSize: 13, lineHeight: 1.5 }}>Become <strong style={{ color: "#fbbf24" }}>completely invincible</strong> for 10 seconds. Enemies, spikes, fireballs, and the void itself cannot harm you.</p>
                  <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20, background: "#fbbf2415", color: "#fbbf2499", border: "1px solid #fbbf2433" }}>10s duration</span>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20, background: "#ef444415", color: "#ef444499", border: "1px solid #ef444433" }}>25s cooldown</span>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ width: "100%", borderRadius: 16, background: "rgba(0,0,0,0.6)", border: "1px solid rgba(255,255,255,0.07)", padding: "20px 20px 16px" }}>
              <p style={{ color: "#94a3b8", fontSize: 11, textAlign: "center", marginBottom: 16, textTransform: "uppercase", letterSpacing: "0.25em", fontWeight: 600 }}>Try it</p>

              {/* Player with god mode aura demo */}
              <div style={{ display: "flex", justifyContent: "center", marginBottom: 16, height: 70, alignItems: "center" }}>
                <div style={{ position: "relative" }}>
                  {godDemo && (
                    <div style={{
                      position: "absolute", inset: -16, borderRadius: "50%",
                      border: "2px solid #fbbf24",
                      boxShadow: "0 0 20px #fbbf24aa, inset 0 0 20px #fbbf2422",
                      animation: "champ-shield-pulse 0.8s ease-in-out infinite",
                    }} />
                  )}
                  <div style={{
                    width: 36, height: 44, borderRadius: 6,
                    background: godDemo
                      ? "radial-gradient(circle at 40% 35%, #fef08a 0%, #fbbf24 50%, #78350f 100%)"
                      : "radial-gradient(circle at 40% 35%, #fbbf2488, #78350f)",
                    boxShadow: godDemo ? "0 0 20px #fbbf24aa" : "0 0 8px #fbbf2444",
                    transition: "all 0.3s ease",
                    animation: godDemo ? "champ-glow 1s ease-in-out infinite" : "none",
                  }}>
                    <div style={{ display: "flex", justifyContent: "center", gap: 6, paddingTop: 10 }}>
                      <div style={{ width: 6, height: 6, borderRadius: "50%", background: godDemo ? "#fff" : "#fbbf24", boxShadow: godDemo ? "0 0 5px #fff" : "none" }} />
                      <div style={{ width: 6, height: 6, borderRadius: "50%", background: godDemo ? "#fff" : "#fbbf24", boxShadow: godDemo ? "0 0 5px #fff" : "none" }} />
                    </div>
                    {godDemo && (
                      <div style={{ position: "absolute", top: -14, left: "50%", transform: "translateX(-50%)", fontSize: 12, animation: "champ-float 1s ease-in-out infinite" }}>👑</div>
                    )}
                  </div>
                </div>
                {godDemo && (
                  <div style={{ marginLeft: 20, textAlign: "left" }}>
                    <div style={{ fontSize: 12, color: "#fbbf24", fontWeight: 700, marginBottom: 4 }}>GOD MODE</div>
                    <div style={{ width: 100, height: 6, borderRadius: 3, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
                      <div style={{ height: "100%", borderRadius: 3, background: "linear-gradient(90deg, #fbbf24, #fef08a)", width: `${demoTimer * 10}%`, transition: "width 0.2s linear" }} />
                    </div>
                    <div style={{ fontSize: 10, color: "#fbbf2488", marginTop: 3 }}>{demoTimer}s remaining</div>
                  </div>
                )}
              </div>

              {!godDemo ? (
                <div style={{ textAlign: "center" }}>
                  <div style={{ display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                    <div style={{ width: 38, height: 38, borderRadius: 8, background: "rgba(255,255,255,0.06)", border: "1.5px solid rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 900, color: "#fef9c3", fontFamily: "monospace", boxShadow: "0 2px 0 rgba(0,0,0,0.5)" }}>Z</div>
                    <span style={{ color: "#94a3b8", fontSize: 13 }}>to activate god mode</span>
                  </div>
                  <div>
                    <button onClick={triggerGodMode} style={{ padding: "8px 24px", borderRadius: 20, fontWeight: 700, fontSize: 13, background: "rgba(251,191,36,0.1)", border: "1px solid rgba(251,191,36,0.3)", color: "#fef9c3cc", cursor: "pointer" }}
                      onMouseEnter={e => (e.currentTarget.style.background = "rgba(251,191,36,0.18)")}
                      onMouseLeave={e => (e.currentTarget.style.background = "rgba(251,191,36,0.1)")}>
                      Use mouse instead
                    </button>
                  </div>
                </div>
              ) : (
                <p style={{ textAlign: "center", color: "#fbbf24aa", fontSize: 13, fontStyle: "italic" }}>
                  Invincible for <strong style={{ color: "#fbbf24" }}>{demoTimer}s</strong>…
                </p>
              )}
            </div>
          </div>
        )}

        {phase === "done" && (
          <div className="flex flex-col items-center text-center gap-5 px-8" style={{ animation: "champ-pop 0.5s ease both" }}>
            <div style={{ width: 68, height: 68, borderRadius: "50%", background: "radial-gradient(circle at 38% 35%, #fef08a 0%, #fbbf24 50%, #78350f 100%)", boxShadow: "0 0 40px #fbbf24aa", animation: "champ-float 3s ease-in-out infinite", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32 }}>
              👑
            </div>
            <div>
              <h2 style={{ fontSize: 26, fontWeight: 900, color: "#ffffff", textShadow: "0 0 18px #fbbf2488", marginBottom: 8 }}>Truly undefeated.</h2>
              <p style={{ color: "#94a3b8", fontSize: 13, maxWidth: 290, margin: "0 auto", lineHeight: 1.6 }}>Equip the <span style={{ color: "#fef9c3cc", fontWeight: 700 }}>Champion</span> skin and press <span style={{ color: "#fbbf24cc", fontWeight: 700, fontFamily: "monospace" }}>Z</span> when things get tough — 10 seconds of absolute immunity.</p>
            </div>
            <button onClick={onDismiss} style={{ marginTop: 8, padding: "12px 40px", borderRadius: 24, fontWeight: 800, fontSize: 15, background: "linear-gradient(135deg, #fbbf2422, #1a0e00aa)", border: "1.5px solid #fbbf24aa", color: "#ffffff", cursor: "pointer", boxShadow: "0 0 24px #fbbf2433", transition: "all 0.15s" }}
              onMouseEnter={e => (e.currentTarget.style.boxShadow = "0 0 40px #fbbf2466")}
              onMouseLeave={e => (e.currentTarget.style.boxShadow = "0 0 24px #fbbf2433")}>
              Continue
            </button>
          </div>
        )}
      </div>
    </>
  );
}
