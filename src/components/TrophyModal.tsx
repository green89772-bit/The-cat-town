import React from "react";
import { X, Trophy, Crown, RotateCcw, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { GOLDEN_CAT_KING, TOTAL_EXAM_QUESTIONS } from "../data/questData";
import { CatAvatar } from "./CatArtwork";

interface TrophyModalProps {
  open: boolean;
  onClose: () => void;
  teamAScore: number;
  teamBScore: number;
  rescuedCount: number;
  kingUnlocked: boolean;
  onOpenCatTown: () => void;
  onPlayAgain: () => void;
}

export const TrophyModal: React.FC<TrophyModalProps> = ({
  open,
  onClose,
  teamAScore,
  teamBScore,
  rescuedCount,
  kingUnlocked,
  onOpenCatTown,
  onPlayAgain,
}) => {
  if (!open) return null;

  const winnerText =
    teamAScore > teamBScore
      ? "TEAM A WINS!"
      : teamBScore > teamAScore
      ? "TEAM B WINS!"
      : teamAScore === 0
      ? "READY TO PLAY!"
      : "IT'S A SUPER TIE!";

  return (
    <div
      className="fixed inset-0 z-50 bg-sky-950/60 backdrop-blur-xs flex items-center justify-center p-3"
      role="dialog"
      aria-modal="true"
      aria-label="Quest Awards"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="w-full max-w-md bg-[#FFFDF7] rounded-3xl border-4 border-white shadow-2xl overflow-hidden"
      >
        <div className="bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 px-5 py-4 flex items-center justify-between border-b-4 border-amber-500">
          <div className="flex items-center gap-2 text-amber-950 font-display font-bold text-xl">
            <Trophy className="w-6 h-6" />
            <span>{kingUnlocked ? "GRAND VICTORY!" : "SCOREBOARD"}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="jelly-btn w-9 h-9 rounded-xl bg-white text-amber-900 flex items-center justify-center shadow-sm"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 flex flex-col items-center gap-4 text-center">
          {/* Legendary Golden Cat King Showcase */}
          <div className="flex flex-col items-center">
            <div className={kingUnlocked ? "animate-float-slow" : "opacity-60 grayscale"}>
              <CatAvatar cat={GOLDEN_CAT_KING} size={92} mood={kingUnlocked ? "purr" : "happy"} />
            </div>
            <div className="mt-1 font-display font-bold text-sm text-amber-800 inline-flex items-center gap-1">
              <Crown className="w-4 h-4 text-amber-500 fill-amber-400" />
              <span>
                {kingUnlocked
                  ? "Legendary King Goldie Unlocked!"
                  : `Rescued ${rescuedCount}/${TOTAL_EXAM_QUESTIONS} Cats`}
              </span>
            </div>
          </div>

          <h3 className="font-display font-bold text-2xl sm:text-3xl text-sky-950">
            {winnerText}
          </h3>

          {/* Team A vs Team B Score Cards */}
          <div className="grid grid-cols-2 gap-3 w-full">
            <div className="rounded-2xl bg-rose-50 border-3 border-rose-300 p-3">
              <div className="font-display font-bold text-sm text-rose-700">TEAM A</div>
              <div className="font-display font-bold text-3xl text-rose-600 tabular-nums mt-0.5">
                {teamAScore}
              </div>
            </div>
            <div className="rounded-2xl bg-indigo-50 border-3 border-indigo-300 p-3">
              <div className="font-display font-bold text-sm text-indigo-700">TEAM B</div>
              <div className="font-display font-bold text-3xl text-indigo-600 tabular-nums mt-0.5">
                {teamBScore}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-2.5 w-full pt-1">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCatTown();
              }}
              className="jelly-btn flex-1 py-2.5 px-4 rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-500 text-white font-display font-bold text-base border-2 border-white shadow-[0_4px_0_#15803d] inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" />
              <span>CAT TOWN</span>
            </button>
            <button
              type="button"
              onClick={onPlayAgain}
              className="jelly-btn flex-1 py-2.5 px-4 rounded-2xl bg-gradient-to-b from-amber-400 to-orange-500 text-white font-display font-bold text-base border-2 border-white shadow-[0_4px_0_#c2410c] inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>PLAY AGAIN</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
