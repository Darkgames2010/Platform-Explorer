import { useEffect, useRef } from "react";
import { SKINS, CUSTOM_SKIN_ID } from "@/game/skins";
import type { Skin } from "@/game/skins";
import { drawPlayerSkin } from "@/game/costumes";

interface Props {
  onBack: () => void;
  wallet: number;
  ownedSkins: string[];
  activeSkin: string;
  onBuy: (skinId: string) => void;
  onEquip: (skinId: string) => void;
}

const PW = 36; const PH = 48;
const CANVAS_W = 80; const CANVAS_H = 112;
const SCALE = 1.4;
const TX = (CANVAS_W - PW * SCALE) / 2;
const TY = 28; // headroom for hat/antenna

function SkinCanvas({ skin, active }: { skin: Skin; active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.save();
    ctx.translate(TX, TY);
    ctx.scale(SCALE, SCALE);
    if (active) {
      ctx.shadowColor = skin.bodyColor;
      ctx.shadowBlur = 14 / SCALE;
    }
    drawPlayerSkin(ctx, 0, 0, PW, PH, true, false, 0, skin);
    ctx.restore();
  }, [skin, active]);

  return (
    <canvas
      ref={ref}
      width={CANVAS_W}
      height={CANVAS_H}
      style={{ imageRendering: "pixelated" }}
    />
  );
}

export default function Store({ onBack, wallet, ownedSkins, activeSkin, onBuy, onEquip }: Props) {
  const paidSkins = SKINS.filter((s) => s.price > 0 && !s.unlockHint);
  const totalCost = paidSkins.reduce((n, s) => n + s.price, 0);
  const ownedPaid = paidSkins.filter((s) => ownedSkins.includes(s.id)).length;

  return (
    <div
      className="min-h-screen flex flex-col items-center py-10"
      style={{ background: "linear-gradient(160deg, #0f0e17 0%, #1a1a2e 100%)" }}
    >
      <div className="w-full max-w-3xl px-6 mb-8">
        <button
          onClick={onBack}
          className="text-slate-400 hover:text-white text-sm transition-colors mb-5 flex items-center gap-1"
        >
          ← Back to Menu
        </button>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-white">🛒 Costume Store</h1>
            <p className="text-slate-500 text-sm mt-1">
              Earn coins in levels · {ownedPaid}/{paidSkins.length} costumes unlocked
            </p>
          </div>
          <div
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl shrink-0"
            style={{ background: "rgba(251,191,36,0.08)", border: "1px solid rgba(251,191,36,0.25)" }}
          >
            <span className="text-xl">🪙</span>
            <div className="text-right">
              <div className="text-xl font-black text-amber-400 leading-none">{wallet}</div>
              <div className="text-[10px] text-amber-700 leading-none mt-0.5">coins</div>
            </div>
          </div>
        </div>

        <div className="mt-4">
          <div className="flex justify-between text-xs text-slate-500 mb-1">
            <span>Progress to unlock all costumes</span>
            <span>{Math.min(wallet, totalCost)}/{totalCost}</span>
          </div>
          <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{ width: `${Math.min((wallet / totalCost) * 100, 100)}%`, background: "linear-gradient(90deg, #f59e0b, #fbbf24)" }}
            />
          </div>
        </div>
      </div>

      <div className="w-full max-w-3xl px-6 grid grid-cols-2 sm:grid-cols-3 gap-4">
        {SKINS.map((skin) => {
          const owned = ownedSkins.includes(skin.id);
          const active = activeSkin === skin.id;
          const canAfford = wallet >= skin.price;

          return (
            <div
              key={skin.id}
              className="rounded-2xl p-4 flex flex-col items-center gap-3 transition-all duration-200"
              style={{
                background: active
                  ? `linear-gradient(135deg, ${skin.bodyColor}15, rgba(0,0,0,0.55))`
                  : "rgba(0,0,0,0.35)",
                border: `2px solid ${active ? skin.bodyColor + "66" : "rgba(255,255,255,0.07)"}`,
                boxShadow: active ? `0 0 28px ${skin.bodyColor}30` : "none",
              }}
            >
              <SkinCanvas skin={skin} active={active} />

              <div className="text-center">
                <h3 className="text-white font-bold text-sm">{skin.name}</h3>
                <p className="text-slate-500 text-xs mt-0.5 leading-snug">{skin.description}</p>
              </div>

              {skin.unlockHint ? (
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full text-center leading-snug"
                  style={{ background: "rgba(180,0,255,0.1)", color: owned ? "#cc55ff" : "#6b21a8", border: `1px solid ${owned ? "rgba(180,0,255,0.4)" : "rgba(180,0,255,0.15)"}` }}>
                  {owned ? "✦ ACHIEVEMENT" : `🔒 ${skin.unlockHint}`}
                </span>
              ) : skin.price === 0 ? (
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full"
                  style={{ background: "rgba(74,222,128,0.1)", color: "#4ade80", border: "1px solid rgba(74,222,128,0.25)" }}>
                  FREE
                </span>
              ) : (
                <span className="text-xs font-bold text-amber-400">🪙 {skin.price}</span>
              )}

              {active ? (
                <div className="w-full py-1.5 text-center text-xs font-bold rounded-lg"
                  style={{ background: `${skin.bodyColor}22`, color: skin.bodyColor, border: `1px solid ${skin.bodyColor}55` }}>
                  ✓ Equipped
                </div>
              ) : owned ? (
                <button
                  onClick={() => onEquip(skin.id)}
                  className="w-full py-1.5 text-center text-xs font-bold rounded-lg transition-all hover:scale-105 active:scale-95"
                  style={{ background: "rgba(255,255,255,0.07)", color: "#e2e8f0", border: "1px solid rgba(255,255,255,0.14)" }}
                >
                  Equip
                </button>
              ) : skin.unlockHint ? (
                <div className="w-full py-1.5 text-center text-xs font-bold rounded-lg"
                  style={{ background: "rgba(0,0,0,0.3)", color: "#4b5563", border: "1px solid rgba(255,255,255,0.05)" }}>
                  🔒 Locked
                </div>
              ) : (
                <button
                  onClick={() => canAfford && onBuy(skin.id)}
                  disabled={!canAfford}
                  className="w-full py-1.5 text-center text-xs font-bold rounded-lg transition-all"
                  style={{
                    background: canAfford ? "rgba(251,191,36,0.12)" : "rgba(0,0,0,0.25)",
                    color: canAfford ? "#fbbf24" : "#4b5563",
                    border: `1px solid ${canAfford ? "rgba(251,191,36,0.35)" : "rgba(255,255,255,0.05)"}`,
                    cursor: canAfford ? "pointer" : "not-allowed",
                  }}
                >
                  {canAfford ? `Buy  🪙 ${skin.price}` : `🔒  Need ${skin.price}`}
                </button>
              )}
            </div>
          );
        })}

        {/* Custom skin card */}
        {(() => {
          const active = activeSkin === CUSTOM_SKIN_ID;
          return (
            <div
              className="rounded-2xl p-4 flex flex-col items-center gap-3 transition-all duration-200"
              style={{
                background: active ? "linear-gradient(135deg, rgba(99,102,241,0.12), rgba(0,0,0,0.55))" : "rgba(0,0,0,0.35)",
                border: `2px solid ${active ? "#6366f166" : "rgba(255,255,255,0.07)"}`,
                boxShadow: active ? "0 0 28px rgba(99,102,241,0.2)" : "none",
              }}
            >
              <div
                className="flex items-center justify-center rounded-xl"
                style={{ width: CANVAS_W, height: CANVAS_H, background: "rgba(99,102,241,0.08)", border: "1px dashed rgba(99,102,241,0.3)" }}
              >
                <span style={{ fontSize: 36 }}>🎨</span>
              </div>
              <div className="text-center">
                <h3 className="text-white font-bold text-sm">Custom</h3>
                <p className="text-slate-500 text-xs mt-0.5 leading-snug">Your own colors</p>
              </div>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full"
                style={{ background: "rgba(99,102,241,0.1)", color: "#818cf8", border: "1px solid rgba(99,102,241,0.25)" }}>
                FREE
              </span>
              <p className="text-slate-600 text-[10px] text-center">Use the 🎨 button on the main menu to customize</p>
            </div>
          );
        })()}
      </div>

      <p className="mt-10 text-slate-600 text-xs select-none">
        Costumes are cosmetic only — collect coins across all levels to unlock them all
      </p>
    </div>
  );
}
