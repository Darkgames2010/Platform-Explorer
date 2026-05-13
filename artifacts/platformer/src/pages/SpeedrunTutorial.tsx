import { useEffect, useState } from "react";

interface Props {
  onDismiss: () => void;
}

type Phase = "reveal" | "stats" | "done";

export default function SpeedrunTutorial({ onDismiss }: Props) {
  const [phase, setPhase] = useState<Phase>("reveal");
  const [revealIn, setRevealIn] = useState(false);
  const [bar1, setBar1] = useState(0);
  const [bar2, setBar2] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setRevealIn(true), 200);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (phase !== "reveal") return;
    const t = setTimeout(() => setPhase("stats"), 3200);
    return () => clearTimeout(t);
  }, [phase]);

  useEffect(() => {
    if (phase !== "stats") return;
    const t1 = setTimeout(() => setBar1(100), 80);
    const t2 = setTimeout(() => setBar2(100), 320);
    const t3 = setTimeout(() => setPhase("done"), 2200);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [phase]);

  return (
    <>
      <style>{`
        @keyframes sr-fade-up  { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
        @keyframes sr-pop      { 0%{opacity:0;transform:scale(0.8)} 60%{transform:scale(1.06)} 100%{opacity:1;transform:scale(1)} }
        @keyframes sr-float    { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-7px)} }
        @keyframes sr-ring     { 0%{transform:scale(0);opacity:0.8} 100%{transform:scale(1.5);opacity:0} }
        @keyframes sr-star     { 0%,100%{opacity:0.12} 50%{opacity:0.55} }
        @keyframes sr-streak   { 0%{transform:translateX(-120%) scaleX(0.4);opacity:0} 40%{opacity:0.7} 100%{transform:translateX(220%) scaleX(1);opacity:0} }
        @keyframes sr-run      { 0%,100%{transform:scaleX(1)} 50%{transform:scaleX(1.12)} }
        @keyframes sr-timer    { 0%{color:#4ade80} 100%{color:#ef4444} }
      `}</style>

      <div className="fixed inset-0 z-[1000] flex items-center justify-center overflow-hidden"
        style={{ background: "radial-gradient(ellipse at 50% 40%, #1a0500 0%, #000000 100%)" }}
        onClick={phase === "reveal" ? () => setPhase("stats") : undefined}
      >
        {/* Speed streak lines */}
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={`streak-${i}`} style={{
            position: "absolute", left: 0, top: `${15 + i * 14}%`, height: 2,
            width: `${30 + i * 8}%`, borderRadius: 2,
            background: `linear-gradient(90deg, transparent, rgba(251,146,60,${0.15 + i * 0.06}), transparent)`,
            animation: `sr-streak ${1.2 + i * 0.3}s ${i * 0.25}s ease-in-out infinite`,
          }} />
        ))}

        {/* Stars */}
        {Array.from({ length: 30 }).map((_, i) => (
          <div key={i} style={{
            position: "absolute", width: i % 4 === 0 ? 3 : 2, height: i % 4 === 0 ? 3 : 2,
            borderRadius: "50%", background: i % 3 === 0 ? "#fb923c" : "#ffffff",
            left: `${(i * 41 + 13) % 100}%`, top: `${(i * 67 + 9) % 100}%`,
            animation: `sr-star ${1.5 + (i % 5) * 0.3}s ${(i * 0.2) % 2}s ease-in-out infinite`,
          }} />
        ))}

        {/* REVEAL PHASE */}
        {phase === "reveal" && (
          <div className="flex flex-col items-center text-center px-8" style={{ position: "relative" }}>
            <div style={{ position: "absolute", width: 280, height: 280, borderRadius: "50%", border: "2px solid #f97316", animation: "sr-ring 2.6s ease-out forwards", pointerEvents: "none" }} />
            <div style={{
              opacity: revealIn ? 1 : 0, transform: revealIn ? "none" : "translateY(14px) scale(0.97)",
              transition: "opacity 0.7s 0.2s ease, transform 0.7s 0.2s ease",
            }}>
              {/* Player silhouette with headband */}
              <div style={{ width: 76, height: 76, margin: "0 auto 24px", position: "relative", animation: "sr-float 2s ease-in-out infinite" }}>
                {/* Body */}
                <div style={{ position: "absolute", inset: 0, borderRadius: 14, background: "radial-gradient(circle at 42% 38%, #fb923c 0%, #f97316 55%, #c2410c 100%)", boxShadow: "0 0 30px #f9731699, 0 0 60px #f9731633" }} />
                {/* Eyes */}
                <div style={{ position: "absolute", top: "28%", left: "62%", width: 10, height: 10, borderRadius: "50%", background: "#fff" }}>
                  <div style={{ position: "absolute", top: "25%", left: "25%", width: 5, height: 5, borderRadius: "50%", background: "#1e293b" }} />
                </div>
                {/* Headband */}
                <div style={{ position: "absolute", top: "8%", left: "10%", right: "10%", height: 10, borderRadius: 3, background: "linear-gradient(90deg, #dc2626, #ef4444, #dc2626)", boxShadow: "0 0 10px #dc262699" }} />
                {/* Headband stripe */}
                <div style={{ position: "absolute", top: "9%", left: "40%", width: 8, height: 8, borderRadius: 2, background: "rgba(255,255,255,0.35)" }} />
              </div>
              <p style={{ color: "#94a3b8", fontSize: 11, letterSpacing: "0.35em", fontWeight: 700, textTransform: "uppercase", marginBottom: 10, animation: "sr-fade-up 0.5s 0.5s ease both" }}>New skin acquired</p>
              <h1 style={{ fontSize: 46, fontWeight: 900, lineHeight: 1, color: "#ffffff", textShadow: "0 0 30px #f97316, 0 0 60px #f9731655", letterSpacing: "0.03em", animation: "sr-fade-up 0.6s 0.7s ease both" }}>
                SPEED<br />RUNNER
              </h1>
              <p style={{ color: "#fb923caa", fontSize: 13, fontStyle: "italic", marginTop: 12, animation: "sr-fade-up 0.5s 1.0s ease both" }}>"Born to go fast."</p>
              <p style={{ color: "#ffffff22", fontSize: 12, marginTop: 36, animation: "sr-fade-up 0.5s 2s ease both" }}>Click to continue</p>
            </div>
          </div>
        )}

        {/* STATS PHASE */}
        {phase === "stats" && (
          <div className="flex flex-col items-center gap-5 px-6 w-full max-w-md" style={{ animation: "sr-fade-up 0.5s ease both" }}>
            <div style={{ textAlign: "center" }}>
              <p style={{ color: "#94a3b8", fontSize: 11, letterSpacing: "0.3em", fontWeight: 700, textTransform: "uppercase", marginBottom: 5 }}>Passive Buffs</p>
              <h2 style={{ fontSize: 28, fontWeight: 900, color: "#ffffff", textShadow: "0 0 18px #f9731688", letterSpacing: "0.06em" }}>ALWAYS ACTIVE</h2>
            </div>

            {/* Speed stat */}
            <div style={{ width: "100%", borderRadius: 14, background: "linear-gradient(135deg, #1c0800 0%, #0a0400 100%)", border: "1px solid #f9731622", padding: "14px 18px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 20 }}>⚡</span>
                  <span style={{ color: "#fbd5a8", fontWeight: 700, fontSize: 14 }}>Movement Speed</span>
                </div>
                <span style={{ color: "#fb923c", fontWeight: 900, fontSize: 16 }}>×2</span>
              </div>
              <div style={{ height: 8, borderRadius: 4, background: "rgba(255,255,255,0.06)" }}>
                <div style={{ height: "100%", borderRadius: 4, background: "linear-gradient(90deg, #f97316, #fbbf24)", width: `${bar1}%`, transition: "width 0.6s ease", boxShadow: "0 0 8px #f9731688" }} />
              </div>
              <p style={{ color: "#94a3b8", fontSize: 11, marginTop: 6 }}>Runs twice as fast as any other skin</p>
            </div>

            {/* Jump stat */}
            <div style={{ width: "100%", borderRadius: 14, background: "linear-gradient(135deg, #1c0800 0%, #0a0400 100%)", border: "1px solid #f9731622", padding: "14px 18px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 20 }}>🚀</span>
                  <span style={{ color: "#fbd5a8", fontWeight: 700, fontSize: 14 }}>Jump Force</span>
                </div>
                <span style={{ color: "#fb923c", fontWeight: 900, fontSize: 16 }}>×2</span>
              </div>
              <div style={{ height: 8, borderRadius: 4, background: "rgba(255,255,255,0.06)" }}>
                <div style={{ height: "100%", borderRadius: 4, background: "linear-gradient(90deg, #f97316, #fbbf24)", width: `${bar2}%`, transition: "width 0.7s 0.15s ease", boxShadow: "0 0 8px #f9731688" }} />
              </div>
              <p style={{ color: "#94a3b8", fontSize: 11, marginTop: 6 }}>Jumps twice as high as everyone else</p>
            </div>

            <p style={{ color: "#f9731666", fontSize: 12, fontStyle: "italic" }}>No cooldowns. No limits. Just speed.</p>
          </div>
        )}

        {/* DONE PHASE */}
        {phase === "done" && (
          <div className="flex flex-col items-center text-center gap-5 px-8" style={{ animation: "sr-pop 0.5s ease both" }}>
            <div style={{ width: 68, height: 68, position: "relative", animation: "sr-float 2.5s ease-in-out infinite" }}>
              <div style={{ position: "absolute", inset: 0, borderRadius: 12, background: "radial-gradient(circle at 42% 38%, #fb923c 0%, #f97316 55%, #c2410c 100%)", boxShadow: "0 0 30px #f9731699" }} />
              <div style={{ position: "absolute", top: "8%", left: "10%", right: "10%", height: 10, borderRadius: 3, background: "linear-gradient(90deg, #dc2626, #ef4444, #dc2626)", boxShadow: "0 0 8px #dc262699" }} />
            </div>
            <div>
              <h2 style={{ fontSize: 26, fontWeight: 900, color: "#ffffff", textShadow: "0 0 16px #f9731688", marginBottom: 8 }}>Go break some records.</h2>
              <p style={{ color: "#94a3b8", fontSize: 13, maxWidth: 290, margin: "0 auto", lineHeight: 1.6 }}>Equip <span style={{ color: "#fbd5a8cc", fontWeight: 700 }}>Speedrunner</span> for double speed and double jump height — no buttons, always on.</p>
            </div>
            <button onClick={onDismiss}
              style={{ marginTop: 8, padding: "12px 40px", borderRadius: 24, fontWeight: 800, fontSize: 15, background: "linear-gradient(135deg, #f9731622, #1c0800aa)", border: "1.5px solid #f97316aa", color: "#ffffff", cursor: "pointer", boxShadow: "0 0 24px #f9731633", transition: "all 0.15s" }}
              onMouseEnter={e => (e.currentTarget.style.boxShadow = "0 0 40px #f9731666")}
              onMouseLeave={e => (e.currentTarget.style.boxShadow = "0 0 24px #f9731633")}>
              Continue
            </button>
          </div>
        )}
      </div>
    </>
  );
}
