import React from "react";
import { ArrowLeft, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { CAT_ROSTER, type CatBreed } from "../data/questData";
import { CatAvatar, CrystalCageCat } from "./CatArtwork";
import type { TeamId } from "./TopHud";

interface RescueStageHeaderProps {
  zoneTitle: string;
  partLabel: string;
  currentIndex: number;
  totalQuestions: number;
  activeTeam: TeamId;
  targetCat: CatBreed;
  isRescuing: boolean;
  lastRewardPoints: number;
  hintUsed: boolean;
  rescuedCatIds: string[];
  onBackToMap: () => void;
  onOpenCatTown: () => void;
}

/**
 * Compact live rescue bar at the top of every quiz screen:
 * Shows the crystal-caged cat shivering ("HELP!"), shatters the crystal cage on correct answer,
 * and flies the rescued kitten along a joyful parabolic arc right into the CAT TOWN grass strip!
 */
export const RescueStageHeader: React.FC<RescueStageHeaderProps> = ({
  zoneTitle,
  partLabel,
  currentIndex,
  totalQuestions,
  activeTeam,
  targetCat,
  isRescuing,
  lastRewardPoints,
  hintUsed,
  rescuedCatIds,
  onBackToMap,
  onOpenCatTown,
}) => {
  const townPreviewCats = rescuedCatIds
    .slice(-4)
    .map((id) => CAT_ROSTER.find((c) => c.id === id))
    .filter((c): c is CatBreed => Boolean(c));

  return (
    <div className="w-full max-w-4xl mx-auto shrink-0 px-2 sm:px-4 pt-2 pb-1">
      <div className="bg-white/95 rounded-2xl border-3 border-sky-200 shadow-sm px-2.5 sm:px-4 py-2 flex items-center justify-between gap-2 relative overflow-visible">
        {/* Left: Back to Map + Stage Progress */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBackToMap}
            className="jelly-btn px-2.5 sm:px-3 py-1.5 rounded-xl bg-sky-100 text-sky-900 font-display font-bold text-xs sm:text-sm border-2 border-sky-200 shadow-[0_2px_0_#7dd3fc] flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>MAP</span>
          </button>

          <div className="min-w-0 leading-tight">
            <div className="font-display font-bold text-sm sm:text-base text-sky-950 truncate">
              {partLabel}: {zoneTitle}
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] sm:text-xs font-extrabold">
              <span className="tabular-nums text-sky-700">
                Q {currentIndex + 1}/{totalQuestions}
              </span>
              <span className="text-slate-300">·</span>
              <span
                className={
                  activeTeam === "A" ? "text-rose-600" : "text-indigo-600"
                }
              >
                TEAM {activeTeam} TURN
              </span>
              {hintUsed && !isRescuing && (
                <>
                  <span className="text-slate-300">·</span>
                  <span className="text-amber-700">HINT USED (0 PTS)</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right: Live Crystal Cage -> Parabolic Flight -> Mini Cat Town Grass Patch */}
        <div className="flex items-center gap-2 sm:gap-4 shrink-0 relative">
          {/* Caged Cat Platform */}
          <div className="relative flex flex-col items-center">
            <CrystalCageCat
              cat={targetCat}
              broken={isRescuing}
              size={60}
              showHelpBadge={!isRescuing}
            />
            <span className="text-[10px] font-display font-bold text-sky-800 -mt-1">
              {isRescuing ? "FREE!" : targetCat.name}
            </span>

            {/* Parabolic Rescue Jump Arc flying toward CAT TOWN! */}
            <AnimatePresence>
              {isRescuing && (
                <motion.div
                  key={`fly-${targetCat.id}`}
                  initial={{ x: 0, y: 0, scale: 1, rotate: 0, opacity: 1 }}
                  animate={{
                    x: [0, 48, 96],
                    y: [0, -56, -6],
                    scale: [1, 1.28, 0.72],
                    rotate: [0, 360],
                    opacity: [1, 1, 0],
                  }}
                  transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute top-0 left-1 z-40 pointer-events-none"
                >
                  <CatAvatar cat={targetCat} size={52} mood="purr" />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Score & Coin Pop */}
            <AnimatePresence>
              {isRescuing && (
                <motion.div
                  initial={{ y: 4, opacity: 0, scale: 0.7 }}
                  animate={{ y: -26, opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className={`absolute -top-3 left-1/2 -translate-x-1/2 z-40 whitespace-nowrap font-display font-bold text-xs px-2.5 py-0.5 rounded-full border-2 border-white shadow-md flex items-center gap-1 ${
                    lastRewardPoints > 0
                      ? "bg-amber-400 text-amber-950"
                      : "bg-sky-100 text-sky-900"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {lastRewardPoints > 0
                      ? `+${lastRewardPoints} · +25🪙`
                      : "SAVED! +0 PTS · +10🪙"}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Mini CAT TOWN Meadow Strip (visible on sm+ and compact on mobile) */}
          <button
            type="button"
            onClick={onOpenCatTown}
            className="jelly-btn hidden xs:flex sm:flex flex-col items-center justify-end bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-400 border-2 border-emerald-500 rounded-xl px-2.5 py-1 min-w-[96px] sm:min-w-[126px] h-[58px] relative overflow-hidden"
            title="Visit Cat Town"
          >
            <div className="flex items-end -space-x-2 relative z-10">
              {townPreviewCats.length > 0 ? (
                townPreviewCats.map((cat, idx) => (
                  <div
                    key={cat.id}
                    className="animate-cat-bob"
                    style={{ animationDelay: `${idx * 150}ms` }}
                  >
                    <CatAvatar cat={cat} size={30} mood="happy" />
                  </div>
                ))
              ) : (
                <span className="text-[10px] font-display font-bold text-emerald-950/75 pb-2">
                  Meadow Ready
                </span>
              )}
            </div>
            <span className="text-[9px] font-display font-bold text-emerald-950 bg-white/80 px-1.5 rounded leading-tight relative z-10">
              CAT TOWN
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
