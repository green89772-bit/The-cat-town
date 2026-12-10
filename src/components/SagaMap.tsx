import React from "react";
import { Play, Check, Crown, Star, BookOpen } from "lucide-react";
import {
  CAT_ROSTER,
  GAME_IMAGES,
  GOLDEN_CAT_KING,
  ZONES,
  type ZoneId,
} from "../data/questData";
import { CatAvatar, CrystalCageCat } from "./CatArtwork";

interface SagaMapProps {
  zoneProgress: Record<ZoneId, number>;
  kingUnlocked: boolean;
  onEnterZone: (zoneId: ZoneId) => void;
  onStartNext: () => void;
  onOpenPennyGuide: () => void;
}

export const SagaMap: React.FC<SagaMapProps> = ({
  zoneProgress,
  kingUnlocked,
  onEnterZone,
  onStartNext,
  onOpenPennyGuide,
}) => {
  // Find next incomplete zone for pulsing highlight & START CTA label
  const nextZone =
    ZONES.find((z) => (zoneProgress[z.id] ?? 0) < z.totalQuestions) ?? ZONES[0];

  const allCompleted = ZONES.every(
    (z) => (zoneProgress[z.id] ?? 0) >= z.totalQuestions
  );

  return (
    <div className="flex-1 flex flex-col min-h-0 relative overflow-hidden">
      {/* Main Scrollable / Centered Storybook Adventure Map */}
      <div className="flex-1 min-h-0 overflow-y-auto px-2 sm:px-5 py-2 sm:py-3 flex flex-col items-center">
        {/* Title Banner */}
        <div className="w-full max-w-4xl flex items-center justify-between gap-2 mb-2 px-1">
          <div className="min-w-0">
            <h1 className="font-display font-bold text-xl sm:text-3xl text-sky-950 tracking-tight leading-tight drop-shadow-[0_2px_0_rgba(255,255,255,0.9)]">
              Cat Rescue: English Quest
            </h1>
            <p className="text-xs sm:text-sm font-bold text-sky-800/90">
              Tap a Zone or START to rescue all 22 kittens!
            </p>
          </div>
          <div className="shrink-0 flex items-center gap-1.5 text-xs sm:text-sm font-display font-bold text-amber-900 bg-amber-100/95 border-2 border-amber-300 px-3 py-1.5 rounded-xl shadow-sm">
            <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
            <span className="tabular-nums">
              {Object.values(zoneProgress).reduce((a, b) => a + b, 0)} / 22
            </span>
          </div>
        </div>

        {/* Fairytale Kingdom Adventure Map Board */}
        <div className="relative w-full max-w-4xl flex-1 min-h-[430px] sm:min-h-[470px] rounded-3xl overflow-hidden border-4 border-white shadow-[0_12px_30px_rgba(14,116,144,0.22)] bg-gradient-to-b from-sky-300 via-emerald-200 to-emerald-400">
          {/* Painted Cat Town Meadow Panorama Backdrop */}
          <img
            src={GAME_IMAGES.catTownMeadow}
            alt="Fairytale Cat Kingdom Meadow"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-92 pointer-events-none select-none"
          />
          {/* Gentle sunlight tint scrim so golden path and zone badges pop cleanly */}
          <div
            className="absolute inset-0 bg-gradient-to-b from-sky-200/25 via-emerald-100/10 to-emerald-900/25 pointer-events-none"
            aria-hidden="true"
          />

          {/* SVG Winding Golden Path + Storybook Landmarks */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            {/* Path drop shadow */}
            <path
              d="M 16 90 C 18 82, 22 80, 26 78 C 46 70, 76 74, 74 64 C 72 54, 22 58, 24 48 C 26 38, 76 42, 74 32 C 72 23, 52 24, 46 16"
              fill="none"
              stroke="rgba(120, 53, 15, 0.35)"
              strokeWidth="6.4"
              strokeLinecap="round"
            />
            {/* Warm golden cobblestone road */}
            <path
              d="M 16 90 C 18 82, 22 80, 26 78 C 46 70, 76 74, 74 64 C 72 54, 22 58, 24 48 C 26 38, 76 42, 74 32 C 72 23, 52 24, 46 16"
              fill="none"
              stroke="#FDE68A"
              strokeWidth="4.8"
              strokeLinecap="round"
            />
            {/* Dashed storybook trail center */}
            <path
              d="M 16 90 C 18 82, 22 80, 26 78 C 46 70, 76 74, 74 64 C 72 54, 22 58, 24 48 C 26 38, 76 42, 74 32 C 72 23, 52 24, 46 16"
              fill="none"
              stroke="#D97706"
              strokeWidth="0.9"
              strokeDasharray="2 2.2"
              strokeLinecap="round"
            />
          </svg>

          {/* Teacher Penny Rules Guide Badge (Top Left) */}
          <button
            type="button"
            onClick={onOpenPennyGuide}
            className="jelly-btn absolute top-3 left-3 sm:top-4 sm:left-5 z-20 flex items-center gap-2 bg-white/95 hover:bg-amber-50 backdrop-blur-xs border-2 border-sky-300 rounded-2xl px-2.5 py-1.5 shadow-[0_4px_0_rgba(14,116,144,0.28)] cursor-pointer text-left"
            aria-label="Open Teacher Penny's Game Rules"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-amber-300 overflow-hidden bg-sky-100 shrink-0 shadow-xs">
              <img
                src={GAME_IMAGES.teacherPenny}
                alt="Teacher Penny"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <div className="leading-tight pr-0.5">
              <div className="font-display font-bold text-[11px] sm:text-xs text-sky-950 whitespace-nowrap">
                TEACHER PENNY
              </div>
              <div className="text-[10px] font-extrabold text-sky-600 flex items-center gap-1 whitespace-nowrap">
                <BookOpen className="w-3 h-3 shrink-0" />
                <span>GAME RULES</span>
              </div>
            </div>
          </button>

          {/* Summit Golden Cat King Crest (Top Right) */}
          <div className="absolute top-3 right-3 sm:top-4 sm:right-5 z-10 flex items-center gap-2 bg-white/90 backdrop-blur-xs border-2 border-amber-300 rounded-2xl px-2.5 py-1.5 shadow-md">
            <div className={kingUnlocked ? "animate-float-slow" : "opacity-65 grayscale"}>
              <CatAvatar cat={GOLDEN_CAT_KING} size={36} mood={kingUnlocked ? "purr" : "happy"} />
            </div>
            <div className="leading-tight">
              <div className="font-display font-bold text-[11px] sm:text-xs text-amber-900 flex items-center gap-1">
                <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                <span>CAT KING</span>
              </div>
              <div className="text-[10px] font-extrabold text-amber-700">
                {kingUnlocked ? "UNLOCKED!" : "Clear 5 Zones"}
              </div>
            </div>
          </div>

          {/* 5 Interactive Numbered Zone Nodes along the Winding Golden Path */}
          {ZONES.map((zone) => {
            const doneCount = zoneProgress[zone.id] ?? 0;
            const isComplete = doneCount >= zone.totalQuestions;
            const isCurrent = !allCompleted && nextZone.id === zone.id;
            const previewCat = CAT_ROSTER[zone.previewCatIndex];

            return (
              <div
                key={zone.id}
                style={{ left: `${zone.mapX}%`, top: `${zone.mapY}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-20 flex items-center gap-1 sm:gap-2"
              >
                {/* Pulsing ring on the recommended next zone */}
                {isCurrent && (
                  <span
                    className="absolute -inset-2 rounded-3xl border-4 border-amber-300 animate-pulse-ring pointer-events-none"
                    aria-hidden="true"
                  />
                )}

                <button
                  type="button"
                  onClick={() => onEnterZone(zone.id)}
                  className={`jelly-btn group relative flex items-center gap-2 sm:gap-2.5 px-3 sm:px-4 py-2 sm:py-2.5 rounded-2xl border-3 border-white shadow-[0_6px_0_rgba(15,23,42,0.28)] cursor-pointer text-left ${
                    isComplete
                      ? "bg-gradient-to-b from-emerald-400 to-emerald-500 text-white"
                      : isCurrent
                      ? "bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950"
                      : "bg-white/95 text-slate-900 hover:bg-amber-50"
                  }`}
                >
                  {/* Zone Number Medallion */}
                  <div
                    className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center font-display font-bold text-base sm:text-xl text-white shadow-inner shrink-0 border-2 border-white/80"
                    style={{ backgroundColor: isComplete ? "#15803D" : zone.badgeColor }}
                  >
                    {isComplete ? <Check className="w-5 h-5 stroke-[3]" /> : zone.number}
                  </div>

                  {/* Zone Label & Progress */}
                  <div className="leading-tight pr-0.5">
                    <div className="font-display font-bold text-xs sm:text-base whitespace-nowrap">
                      {zone.shortTitle}
                    </div>
                    <div
                      className={`text-[10px] sm:text-xs font-extrabold tabular-nums whitespace-nowrap ${
                        isComplete ? "text-emerald-50" : "text-slate-600"
                      }`}
                    >
                      {zone.partLabel} · {doneCount}/{zone.totalQuestions}
                    </div>
                  </div>
                </button>

                {/* Crystal-Caged Kitten beside uncleared zone, or cheering kitten if cleared */}
                <button
                  type="button"
                  onClick={() => onEnterZone(zone.id)}
                  className="hidden xs:inline-flex sm:inline-flex items-center justify-center cursor-pointer transition-transform hover:scale-110"
                  aria-label={`Rescue cats in ${zone.shortTitle}`}
                >
                  {isComplete ? (
                    <div className="animate-float-slow">
                      <CatAvatar cat={previewCat} size={46} mood="purr" />
                    </div>
                  ) : (
                    <CrystalCageCat cat={previewCat} size={54} showHelpBadge={isCurrent} />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Persistent Bottom Launch Dock (Guaranteed Visible & Clickable on Phone & Whiteboard!) */}
      <div className="shrink-0 w-full bg-white/95 backdrop-blur-sm border-t-4 border-sky-200 px-3 py-2.5 shadow-[0_-6px_18px_rgba(14,116,144,0.12)] z-30">
        <div className="max-w-4xl mx-auto flex flex-wrap sm:flex-nowrap items-center justify-between gap-2">
          {/* Quick 5-Zone Selector Bar */}
          <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto pb-0.5 sm:pb-0">
            {ZONES.map((zone) => {
              const done = (zoneProgress[zone.id] ?? 0) >= zone.totalQuestions;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => onEnterZone(zone.id)}
                  className={`jelly-btn px-2.5 sm:px-3 py-1.5 rounded-xl font-display font-bold text-xs whitespace-nowrap shrink-0 border-2 ${
                    done
                      ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                      : "bg-sky-50 text-sky-900 border-sky-200 hover:bg-sky-100"
                  }`}
                >
                  {zone.number}. {zone.shortTitle}
                </button>
              );
            })}
          </div>

          {/* Primary 3D Jelly START CTA */}
          <button
            type="button"
            onClick={onStartNext}
            className="jelly-btn w-full sm:w-auto flex items-center justify-center gap-2 px-7 py-2.5 rounded-2xl bg-gradient-to-b from-amber-400 to-orange-500 text-white font-display font-bold text-base sm:text-lg tracking-wide border-2 border-white shadow-[0_5px_0_#c2410c] whitespace-nowrap shrink-0"
          >
            <Play className="w-5 h-5 fill-white" />
            <span>
              {allCompleted ? "PLAY AGAIN" : `START · ${nextZone.shortTitle}`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
