import React, { useEffect, useState } from "react";
import { X, Coins, Heart, Sparkles, Check } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  CAT_ROSTER,
  CAT_TOWN_SHOP,
  GAME_IMAGES,
  GOLDEN_CAT_KING,
  type CatBreed,
  type CatTownItem,
} from "../data/questData";
import { CatAvatar } from "./CatArtwork";
import { soundFx } from "../utils/soundFx";

interface CatTownModalProps {
  open: boolean;
  onClose: () => void;
  rescuedCatIds: string[];
  kingUnlocked: boolean;
  coins: number;
  ownedDecor: string[];
  onBuyItem: (item: CatTownItem) => boolean;
}

interface WalkingCatState {
  id: string;
  cat: CatBreed;
  x: number; // 8..90 %
  y: number; // 54..84 %
  dir: 1 | -1;
  speed: number;
}

export const CatTownModal: React.FC<CatTownModalProps> = ({
  open,
  onClose,
  rescuedCatIds,
  kingUnlocked,
  coins,
  ownedDecor,
  onBuyItem,
}) => {
  const [catsState, setCatsState] = useState<WalkingCatState[]>([]);
  const [jumpingIds, setJumpingIds] = useState<Record<string, number>>({});
  const [activeTreatFx, setActiveTreatFx] = useState<{ emoji: string; key: number } | null>(null);
  const [statusNote, setStatusNote] = useState<string>("Tap any cat to pet & hear them purr!");

  // Build walking roster whenever modal opens or rescued cats change
  useEffect(() => {
    const unlocked: CatBreed[] = rescuedCatIds
      .map((id) => CAT_ROSTER.find((c) => c.id === id))
      .filter((c): c is CatBreed => Boolean(c));

    if (kingUnlocked) {
      unlocked.push(GOLDEN_CAT_KING);
    }

    setCatsState((prev) => {
      const prevMap = new Map(prev.map((p) => [p.id, p]));
      return unlocked.map((cat, idx) => {
        const existing = prevMap.get(cat.id);
        if (existing) return existing;
        return {
          id: cat.id,
          cat,
          x: 12 + ((idx * 19) % 74),
          y: 56 + ((idx * 9) % 26),
          dir: idx % 2 === 0 ? 1 : -1,
          speed: 0.45 + (idx % 4) * 0.14,
        };
      });
    });
  }, [rescuedCatIds, kingUnlocked]);

  // Smooth gentle stroll loop while Cat Town is open
  useEffect(() => {
    if (!open) return;
    const interval = window.setInterval(() => {
      setCatsState((prev) =>
        prev.map((c) => {
          let nextX = c.x + c.dir * c.speed;
          let nextDir = c.dir;
          if (nextX > 88) {
            nextX = 88;
            nextDir = -1;
          } else if (nextX < 10) {
            nextX = 10;
            nextDir = 1;
          }
          return { ...c, x: nextX, dir: nextDir };
        })
      );
    }, 90);
    return () => window.clearInterval(interval);
  }, [open]);

  if (!open) return null;

  const petCat = (catId: string, catName: string) => {
    soundFx.playCatPurr();
    const stamp = Date.now();
    setJumpingIds((prev) => ({ ...prev, [catId]: stamp }));
    setStatusNote(`${catName} loves you! Purr...`);
    window.setTimeout(() => {
      setJumpingIds((prev) => {
        if (prev[catId] !== stamp) return prev;
        const copy = { ...prev };
        delete copy[catId];
        return copy;
      });
    }, 950);
  };

  const handleShopClick = (item: CatTownItem) => {
    if (item.type === "decor" && ownedDecor.includes(item.id)) {
      soundFx.playTap(2);
      setStatusNote(`${item.name} is already in Cat Town!`);
      return;
    }
    if (coins < item.cost) {
      soundFx.playWrong();
      setStatusNote(`Need ${item.cost - coins} more coins! Answer quests to earn coins.`);
      return;
    }

    const ok = onBuyItem(item);
    if (!ok) return;

    soundFx.playCoin();
    setTimeout(() => soundFx.playCatPurr(), 180);

    if (item.type === "treat") {
      setActiveTreatFx({ emoji: item.emoji, key: Date.now() });
      // Every cat jumps for joy!
      const stamp = Date.now();
      const allJump: Record<string, number> = {};
      catsState.forEach((c) => {
        allJump[c.id] = stamp;
      });
      setJumpingIds(allJump);
      setStatusNote(`Yum! Everyone loved the ${item.name}!`);
      window.setTimeout(() => {
        setJumpingIds({});
        setActiveTreatFx(null);
      }, 1300);
    } else {
      setStatusNote(`Unlocked ${item.name} for Cat Town!`);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-sky-950/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Cat Town Meadow"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="w-full max-w-4xl max-h-[92vh] bg-[#FFFDF7] rounded-3xl border-4 border-white shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="shrink-0 bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-3 flex items-center justify-between gap-2 text-white border-b-4 border-emerald-600">
          <div className="flex items-center gap-2.5 min-w-0">
            <h2 className="font-display font-bold text-lg sm:text-2xl truncate">
              CAT TOWN MEADOW
            </h2>
            <span className="tabular-nums text-xs sm:text-sm font-extrabold bg-black/20 px-2.5 py-0.5 rounded-lg whitespace-nowrap">
              {catsState.length} {catsState.length === 1 ? "Cat" : "Cats"}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex items-center gap-1.5 bg-amber-400 text-amber-950 font-display font-bold text-sm px-3 py-1 rounded-xl border-2 border-white shadow-sm tabular-nums">
              <Coins className="w-4 h-4" />
              <span>{coins}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="jelly-btn w-9 h-9 rounded-xl bg-white text-emerald-700 flex items-center justify-center shadow-sm"
              aria-label="Close Cat Town"
            >
              <X className="w-5 h-5 stroke-[2.8]" />
            </button>
          </div>
        </div>

        {/* Interactive Meadow Stage */}
        <div className="relative flex-1 min-h-[260px] sm:min-h-[340px] overflow-hidden bg-sky-200">
          <img
            src={GAME_IMAGES.catTownMeadow}
            alt="Cat Town sunny green meadow"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />

          {/* Unlocked Decor: Cat Tower */}
          {ownedDecor.includes("tower") && (
            <div className="absolute left-[10%] bottom-[16%] z-10 pointer-events-none select-none">
              <svg width="78" height="96" viewBox="0 0 80 100" aria-label="Wooden Cat Tower">
                <rect x="10" y="84" width="60" height="12" rx="4" fill="#B45309" stroke="#78350F" strokeWidth="3" />
                <rect x="34" y="24" width="12" height="62" fill="#D97706" stroke="#78350F" strokeWidth="2.5" />
                <rect x="8" y="48" width="44" height="10" rx="4" fill="#FDE68A" stroke="#78350F" strokeWidth="2.5" />
                <rect x="20" y="16" width="48" height="12" rx="5" fill="#FEF3C7" stroke="#78350F" strokeWidth="2.5" />
                <path d="M28 16 C28 4 60 4 60 16" fill="#F59E0B" stroke="#78350F" strokeWidth="2.5" />
              </svg>
            </div>
          )}

          {/* Unlocked Decor: Royal Velvet Cushion */}
          {ownedDecor.includes("cushion") && (
            <div className="absolute right-[10%] bottom-[14%] z-10 pointer-events-none select-none">
              <svg width="78" height="48" viewBox="0 0 90 54" aria-label="Royal Cushion">
                <ellipse cx="45" cy="36" rx="38" ry="14" fill="#E11D48" stroke="#881337" strokeWidth="3" />
                <ellipse cx="45" cy="31" rx="32" ry="10" fill="#FB7185" />
                <circle cx="9" cy="38" r="5" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
                <circle cx="81" cy="38" r="5" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
              </svg>
            </div>
          )}

          {/* Treat Shower Animation */}
          <AnimatePresence>
            {activeTreatFx && (
              <div
                key={activeTreatFx.key}
                className="absolute inset-0 pointer-events-none z-30 overflow-hidden"
              >
                {[18, 34, 50, 66, 82].map((leftPct, i) => (
                  <motion.div
                    key={i}
                    initial={{ y: -20, opacity: 0, scale: 0.7 }}
                    animate={{ y: 210, opacity: [0, 1, 1, 0], scale: 1.25, rotate: 240 }}
                    transition={{ duration: 1.05, delay: i * 0.08 }}
                    style={{ left: `${leftPct}%` }}
                    className="absolute top-2 text-3xl sm:text-4xl"
                  >
                    {activeTreatFx.emoji}
                  </motion.div>
                ))}
              </div>
            )}
          </AnimatePresence>

          {/* Empty state if 0 rescued cats yet */}
          {catsState.length === 0 ? (
            <div className="absolute inset-0 flex items-center justify-center p-4">
              <div className="bg-white/92 backdrop-blur-xs rounded-2xl border-3 border-emerald-300 px-5 py-4 text-center max-w-sm shadow-lg">
                <div className="flex justify-center mb-2">
                  <CatAvatar cat={CAT_ROSTER[0]} size={58} mood="worried" />
                </div>
                <p className="font-display font-bold text-lg text-emerald-950">
                  No Rescued Cats Yet!
                </p>
                <p className="text-sm font-bold text-slate-600 mt-1">
                  Answer English quests to break crystal cages and bring kittens home!
                </p>
              </div>
            </div>
          ) : (
            /* Wandering Rescued Cats */
            catsState.map((c) => {
              const isJumping = Boolean(jumpingIds[c.id]);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => petCat(c.id, c.cat.name)}
                  style={{
                    left: `${c.x}%`,
                    top: `${c.y}%`,
                    zIndex: Math.round(c.y),
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer focus:outline-none"
                  aria-label={`Pet ${c.cat.name}`}
                >
                  {/* Floating Heart on Pet */}
                  {isJumping && (
                    <span className="absolute -top-6 left-1/2 -translate-x-1/2 animate-heart-rise pointer-events-none">
                      <Heart className="w-6 h-6 fill-rose-500 text-rose-600" />
                    </span>
                  )}

                  <div
                    className={`transition-transform duration-300 ${
                      isJumping ? "-translate-y-7 scale-115" : "animate-cat-bob"
                    }`}
                  >
                    <div style={{ transform: c.dir === -1 ? "scaleX(-1)" : "scaleX(1)" }}>
                      <CatAvatar
                        cat={c.cat}
                        size={c.cat.isKing ? 74 : 58}
                        mood={isJumping ? "purr" : "happy"}
                      />
                    </div>
                  </div>

                  {/* Subtle cat name label */}
                  <div className="mt-0.5 text-center font-display font-bold text-[10px] sm:text-xs text-white drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.85)]">
                    {c.cat.name}
                  </div>
                </button>
              );
            })
          )}

          {/* Friendly interaction message bar */}
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 bg-white/92 backdrop-blur-xs px-4 py-1.5 rounded-full border-2 border-emerald-200 shadow-sm text-xs sm:text-sm font-bold text-emerald-950 whitespace-nowrap flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
            <span>{statusNote}</span>
          </div>
        </div>

        {/* Cat Town Shop / Care Actions */}
        <div className="shrink-0 bg-amber-50/90 border-t-3 border-amber-200 px-3 sm:px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <span className="font-display font-bold text-xs sm:text-sm text-amber-950">
              CARE & TOYS SHOP
            </span>
            <span className="text-xs font-bold text-amber-800">
              Earn +25 coins per rescue!
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {CAT_TOWN_SHOP.map((item) => {
              const owned = item.type === "decor" && ownedDecor.includes(item.id);
              const canAfford = coins >= item.cost;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleShopClick(item)}
                  className={`jelly-btn flex flex-col items-center justify-center p-2 rounded-2xl border-2 text-center ${
                    owned
                      ? "bg-emerald-100 border-emerald-400 text-emerald-900"
                      : canAfford
                      ? "bg-white border-amber-300 text-slate-900 shadow-[0_3px_0_#f59e0b]"
                      : "bg-slate-100 border-slate-200 text-slate-500"
                  }`}
                >
                  <span className="text-xl sm:text-2xl leading-none">{item.emoji}</span>
                  <span className="font-display font-bold text-xs mt-1 leading-tight">
                    {item.name}
                  </span>
                  <span className="text-[11px] font-extrabold mt-0.5 inline-flex items-center gap-0.5 tabular-nums">
                    {owned ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>OWNED</span>
                      </>
                    ) : (
                      <>
                        <Coins className="w-3 h-3 text-amber-500" />
                        <span>{item.cost}</span>
                      </>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
