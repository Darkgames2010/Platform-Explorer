import { useState } from "react";
import { NUM_SLOTS, getActiveSlot, getSlotSummary, clearSlot } from "@/game/saveSlots";

interface Props {
  onSwitch: (slot: number) => void;
  onClose: () => void;
}

const SLOT_LABELS = ["File 1", "File 2", "File 3"];
const SLOT_ICONS  = ["🟠", "🔵", "🟢"];

export default function SaveSlotPicker({ onSwitch, onClose }: Props) {
  const activeSlot = getActiveSlot();
  const [confirmReset, setConfirmReset] = useState<number | null>(null);
  const [, bump] = useState(0);

  const handleSwitch = (slot: number) => {
    if (slot === activeSlot) { onClose(); return; }
    onSwitch(slot);
    onClose();
  };

  const handleReset = (slot: number) => {
    clearSlot(slot);
    setConfirmReset(null);
    bump((n) => n + 1);
    if (slot === activeSlot) onSwitch(slot);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.78)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="w-full max-w-sm rounded-2xl p-6"
        style={{
          background: "linear-gradient(135deg, #1e1b4b 0%, #0f0e17 100%)",
          border: "1px solid rgba(99,102,241,0.3)",
          boxShadow: "0 0 40px rgba(99,102,241,0.2)",
        }}
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-white font-black text-lg">💾 Save Files</h2>
            <p className="text-slate-500 text-xs mt-0.5">Switch between independent playthroughs</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white text-xl leading-none transition w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/10"
          >
            ✕
          </button>
        </div>

        <div className="flex flex-col gap-3">
          {Array.from({ length: NUM_SLOTS }, (_, i) => {
            const summary = getSlotSummary(i);
            const active  = i === activeSlot;
            return (
              <div key={i} className="relative">
                <button
                  onClick={() => handleSwitch(i)}
                  className="w-full text-left rounded-xl p-4 transition-all duration-150 hover:scale-[1.01] active:scale-[0.99] focus:outline-none"
                  style={{
                    background: active
                      ? "linear-gradient(135deg, rgba(99,102,241,0.18) 0%, rgba(99,102,241,0.06) 100%)"
                      : "rgba(255,255,255,0.03)",
                    border: `2px solid ${active ? "rgba(99,102,241,0.55)" : "rgba(255,255,255,0.07)"}`,
                    boxShadow: active ? "0 0 18px rgba(99,102,241,0.22)" : "none",
                  }}
                >
                  <div className="flex items-center gap-3 pr-8">
                    <span className="text-2xl leading-none">{SLOT_ICONS[i]}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-bold text-white text-sm">{SLOT_LABELS[i]}</span>
                        {active && (
                          <span
                            className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                            style={{ background: "rgba(99,102,241,0.22)", color: "#a5b4fc", border: "1px solid rgba(99,102,241,0.4)" }}
                          >
                            ACTIVE
                          </span>
                        )}
                      </div>
                      {summary.isEmpty ? (
                        <p className="text-slate-600 text-xs">Empty — starts a new game</p>
                      ) : (
                        <p className="text-slate-400 text-xs">
                          {summary.levelsCompleted} level{summary.levelsCompleted !== 1 ? "s" : ""} completed
                          &nbsp;·&nbsp;🪙 {summary.totalCoins} coins
                        </p>
                      )}
                    </div>
                  </div>
                </button>

                {/* Reset button */}
                {!summary.isEmpty && (
                  <button
                    onClick={(e) => { e.stopPropagation(); setConfirmReset(i); }}
                    title="Reset this save file"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-lg text-slate-600 hover:text-red-400 hover:bg-red-900/20 transition-all"
                  >
                    🗑
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <p className="text-slate-600 text-xs mt-4 text-center">
          Each file is completely independent
        </p>
      </div>

      {/* Confirm reset dialog */}
      {confirmReset !== null && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.5)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setConfirmReset(null); }}
        >
          <div
            className="w-full max-w-xs rounded-2xl p-6 text-center"
            style={{
              background: "linear-gradient(135deg, #2d0a0a 0%, #1a0505 100%)",
              border: "1px solid rgba(239,68,68,0.3)",
              boxShadow: "0 0 30px rgba(239,68,68,0.15)",
            }}
          >
            <div className="text-3xl mb-3">⚠️</div>
            <h3 className="text-white font-black mb-1">Reset {SLOT_LABELS[confirmReset]}?</h3>
            <p className="text-slate-400 text-sm mb-5">
              All progress, coins, skins, and achievements in this file will be permanently deleted.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmReset(null)}
                className="flex-1 py-2.5 rounded-xl font-bold text-sm text-slate-300 transition hover:bg-white/10"
                style={{ border: "1px solid rgba(255,255,255,0.12)" }}
              >
                Cancel
            </button>
              <button
                onClick={() => handleReset(confirmReset)}
                className="flex-1 py-2.5 rounded-xl font-bold text-sm text-red-300 transition hover:bg-red-900/30"
                style={{ border: "1px solid rgba(239,68,68,0.35)", background: "rgba(239,68,68,0.08)" }}
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
