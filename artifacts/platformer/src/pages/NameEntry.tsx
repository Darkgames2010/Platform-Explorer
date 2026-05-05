import { useState, useRef, useEffect } from "react";

interface Props {
  onSave: (name: string) => void;
}

export default function NameEntry({ onSave }: Props) {
  const [name, setName] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const commit = (value: string) => {
    const trimmed = value.trim();
    onSave(trimmed === "" ? "Player" : trimmed);
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-6"
      style={{ background: "linear-gradient(160deg, #0f0e17 0%, #1a1a2e 100%)" }}
    >
      {/* Card */}
      <div
        className="w-full max-w-sm rounded-2xl p-8 flex flex-col items-center text-center"
        style={{
          background: "linear-gradient(135deg, #1e1b4b 0%, #0f0e17 100%)",
          border: "1px solid rgba(99,102,241,0.35)",
          boxShadow: "0 0 60px rgba(99,102,241,0.15), 0 8px 40px rgba(0,0,0,0.5)",
        }}
      >
        <div className="text-5xl mb-4" style={{ filter: "drop-shadow(0 0 16px #a5b4fc)" }}>
          🎮
        </div>
        <h1 className="text-white font-black text-2xl mb-1">Tutorial Complete!</h1>
        <p className="text-slate-400 text-sm mb-7">
          Enter a name to appear in your leaderboard
        </p>

        <input
          ref={inputRef}
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value.slice(0, 20))}
          onKeyDown={(e) => { if (e.key === "Enter") commit(name); }}
          placeholder="Your name…"
          maxLength={20}
          className="w-full rounded-xl px-4 py-3 text-white text-base font-semibold outline-none mb-2 placeholder:text-slate-600"
          style={{
            background: "rgba(255,255,255,0.06)",
            border: "1.5px solid rgba(99,102,241,0.4)",
            boxShadow: "0 0 0 0 transparent",
            transition: "border-color 0.15s",
          }}
          onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(99,102,241,0.8)")}
          onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(99,102,241,0.4)")}
        />
        <p className="text-slate-600 text-xs mb-6 self-end">{name.length}/20</p>

        <button
          onClick={() => commit(name)}
          disabled={name.trim() === ""}
          className="w-full py-3 rounded-xl font-black text-base transition-all duration-150 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed mb-3"
          style={{
            background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
            color: "#fff",
            boxShadow: "0 0 24px rgba(99,102,241,0.4)",
          }}
        >
          Let's Go! →
        </button>

        <button
          onClick={() => onSave("Player")}
          className="text-slate-600 hover:text-slate-400 text-sm transition-colors"
        >
          Skip (play as "Player")
        </button>
      </div>
    </div>
  );
}
