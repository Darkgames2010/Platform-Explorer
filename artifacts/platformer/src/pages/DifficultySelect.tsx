import { useState } from "react";
import type { Difficulty } from "@/game/difficulty";

interface Props {
  current: Difficulty;
  onChoose: (d: Difficulty) => void;
}

const OPTIONS: {
  id: Difficulty;
  icon: string;
  name: string;
  tag: string;
  desc: string;
  accent: string;
  bg: string;
  border: string;
}[] = [
  {
    id: "normal",
    icon: "🟢",
    name: "Normal",
    tag: "Standard",
    desc: "Unlimited respawns at checkpoints. The classic experience.",
    accent: "#4ade80",
    bg: "rgba(74,222,128,0.07)",
    border: "rgba(74,222,128,0.28)",
  },
  {
    id: "hardcore",
    icon: "💀",
    name: "Hardcore",
    tag: "One Life",
    desc: "A single death ends your run and returns you to the menu. No mercy.",
    accent: "#f87171",
    bg: "rgba(248,113,113,0.07)",
    border: "rgba(248,113,113,0.28)",
  },
  {
    id: "slow",
    icon: "🐢",
    name: "Slow Motion",
    tag: "0.25× Speed",
    desc: "Everything moves at quarter speed. Great for learning or just vibing.",
    accent: "#38bdf8",
    bg: "rgba(56,189,248,0.07)",
    border: "rgba(56,189,248,0.28)",
  },
];

export default function DifficultySelect({ current, onChoose }: Props) {
  const [selected, setSelected] = useState<Difficulty>(current);

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-6 py-12"
      style={{ background: "linear-gradient(160deg, #0f0e17 0%, #1a1a2e 100%)" }}
    >
      <div className="w-full max-w-lg">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-black text-white tracking-tight mb-2">
            Choose Your Challenge
          </h1>
          <p className="text-slate-400 text-sm tracking-wide">
            Pick how you want to play. You can change this anytime in Settings.
          </p>
        </div>

        <div className="flex flex-col gap-4 mb-8">
          {OPTIONS.map((opt) => {
            const isSelected = selected === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => setSelected(opt.id)}
                className="w-full text-left rounded-2xl p-5 transition-all duration-150 hover:scale-[1.015] active:scale-[0.99]"
                style={{
                  background: isSelected ? opt.bg : "rgba(255,255,255,0.03)",
                  border: `2px solid ${isSelected ? opt.accent : "rgba(255,255,255,0.08)"}`,
                  boxShadow: isSelected ? `0 0 24px ${opt.accent}22` : "none",
                }}
              >
                <div className="flex items-start gap-4">
                  <span className="text-3xl leading-none mt-0.5">{opt.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <span
                        className="font-black text-lg leading-none"
                        style={{ color: isSelected ? opt.accent : "#e2e8f0" }}
                      >
                        {opt.name}
                      </span>
                      <span
                        className="text-xs font-bold px-2 py-0.5 rounded-full"
                        style={{
                          background: `${opt.accent}18`,
                          color: opt.accent,
                          border: `1px solid ${opt.accent}44`,
                        }}
                      >
                        {opt.tag}
                      </span>
                    </div>
                    <p className="text-slate-400 text-sm leading-snug">{opt.desc}</p>
                  </div>
                  <div
                    className="w-5 h-5 rounded-full border-2 flex-shrink-0 mt-0.5 flex items-center justify-center transition-all"
                    style={{
                      borderColor: isSelected ? opt.accent : "rgba(255,255,255,0.2)",
                      background: isSelected ? opt.accent : "transparent",
                    }}
                  >
                    {isSelected && (
                      <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                        <path d="M1 4L3.5 6.5L9 1" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <button
          onClick={() => onChoose(selected)}
          className="w-full py-4 rounded-2xl font-black text-base tracking-wide transition-all hover:scale-[1.02] active:scale-[0.98]"
          style={{
            background: "linear-gradient(135deg, #a78bfa 0%, #7c3aed 100%)",
            color: "#fff",
            boxShadow: "0 4px 24px rgba(167,139,250,0.35)",
          }}
        >
          Let's Go →
        </button>
      </div>
    </div>
  );
}
