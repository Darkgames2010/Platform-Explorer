import { SKINS, Skin } from "@/game/skins";

interface Props {
  onBack: () => void;
  wallet: number;
  ownedSkins: string[];
  activeSkin: string;
  onBuy: (skinId: string) => void;
  onEquip: (skinId: string) => void;
}

function SkinPreview({ skin }: { skin: Skin }) {
  return (
    <div className="relative mx-auto select-none" style={{ width: 44, height: 58 }}>
      {/* body */}
      <div
        className="absolute inset-0"
        style={{
          background: skin.bodyColor,
          borderRadius: 10,
          boxShadow: `0 0 14px ${skin.bodyColor}66`,
        }}
      />
      {/* belly shade */}
      <div
        className="absolute"
        style={{
          left: 4, right: 4, bottom: 4, height: "40%",
          background: "rgba(0,0,0,0.15)", borderRadius: "0 0 8px 8px",
        }}
      />
      {/* shine */}
      <div
        className="absolute"
        style={{
          top: 5, left: 5, right: 5, height: 7,
          background: "rgba(255,255,255,0.3)", borderRadius: 4,
        }}
      />
      {/* eye white */}
      <div
        className="absolute"
        style={{
          width: 14, height: 14, borderRadius: "50%",
          background: skin.eyeColor,
          top: "24%", right: "14%",
          boxShadow: "0 1px 4px rgba(0,0,0,0.3)",
        }}
      >
        {/* pupil */}
        <div
          style={{
            width: 7, height: 7, borderRadius: "50%",
            background: skin.pupilColor,
            margin: "3.5px auto",
          }}
        />
      </div>
    </div>
  );
}

export default function Store({ onBack, wallet, ownedSkins, activeSkin, onBuy, onEquip }: Props) {
  const totalCoins = SKINS.filter((s) => s.price > 0).reduce((n, s) => n + s.price, 0);

  return (
    <div
      className="min-h-screen flex flex-col items-center py-10"
      style={{ background: "linear-gradient(160deg, #0f0e17 0%, #1a1a2e 100%)" }}
    >
      {/* header */}
      <div className="w-full max-w-3xl px-6 mb-8">
        <button
          onClick={onBack}
          className="text-slate-400 hover:text-white text-sm transition-colors mb-5 flex items-center gap-1"
        >
          ← Back to Menu
        </button>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-white">🛒 Skin Store</h1>
            <p className="text-slate-500 text-sm mt-1">
              Earn coins by completing levels · {ownedSkins.length}/{SKINS.length} skins owned
            </p>
          </div>
          <div
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl shrink-0"
            style={{
              background: "rgba(251,191,36,0.08)",
              border: "1px solid rgba(251,191,36,0.25)",
            }}
          >
            <span className="text-xl">🪙</span>
            <div className="text-right">
              <div className="text-xl font-black text-amber-400 leading-none">{wallet}</div>
              <div className="text-[10px] text-amber-700 leading-none mt-0.5">coins</div>
            </div>
          </div>
        </div>

        {/* progress to unlock all */}
        <div className="mt-4">
          <div className="flex justify-between text-xs text-slate-500 mb-1">
            <span>Coins to unlock all skins</span>
            <span>{Math.min(wallet, totalCoins)}/{totalCoins}</span>
          </div>
          <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${Math.min((wallet / totalCoins) * 100, 100)}%`,
                background: "linear-gradient(90deg, #f59e0b, #fbbf24)",
              }}
            />
          </div>
        </div>
      </div>

      {/* skin grid */}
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
                  ? `linear-gradient(135deg, ${skin.bodyColor}18, rgba(0,0,0,0.5))`
                  : "rgba(0,0,0,0.35)",
                border: `2px solid ${active ? skin.bodyColor + "66" : "rgba(255,255,255,0.07)"}`,
                boxShadow: active ? `0 0 24px ${skin.bodyColor}33` : "none",
              }}
            >
              <SkinPreview skin={skin} />

              <div className="text-center">
                <h3 className="text-white font-bold text-sm">{skin.name}</h3>
                <p className="text-slate-500 text-xs mt-0.5 leading-snug">{skin.description}</p>
              </div>

              {skin.price === 0 ? (
                <span
                  className="text-xs font-bold px-2.5 py-0.5 rounded-full"
                  style={{
                    background: "rgba(74,222,128,0.1)",
                    color: "#4ade80",
                    border: "1px solid rgba(74,222,128,0.25)",
                  }}
                >
                  FREE
                </span>
              ) : (
                <span className="text-xs font-bold text-amber-400">🪙 {skin.price}</span>
              )}

              {active ? (
                <div
                  className="w-full py-1.5 text-center text-xs font-bold rounded-lg"
                  style={{
                    background: `${skin.bodyColor}22`,
                    color: skin.bodyColor,
                    border: `1px solid ${skin.bodyColor}55`,
                  }}
                >
                  ✓ Equipped
                </div>
              ) : owned ? (
                <button
                  onClick={() => onEquip(skin.id)}
                  className="w-full py-1.5 text-center text-xs font-bold rounded-lg transition-all hover:scale-105 active:scale-95"
                  style={{
                    background: "rgba(255,255,255,0.07)",
                    color: "#e2e8f0",
                    border: "1px solid rgba(255,255,255,0.14)",
                  }}
                >
                  Equip
                </button>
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
                    transform: "none",
                  }}
                >
                  {canAfford ? `Buy  🪙 ${skin.price}` : `🔒  Need ${skin.price} coins`}
                </button>
              )}
            </div>
          );
        })}
      </div>

      <p className="mt-10 text-slate-600 text-xs select-none">
        Skins are cosmetic only — collect coins across all levels to unlock them all
      </p>
    </div>
  );
}
