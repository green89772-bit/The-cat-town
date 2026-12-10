import React from "react";
import { Volume2, VolumeX, Flame, Coins, Trophy, RotateCcw } from "lucide-react";
import { TOTAL_EXAM_QUESTIONS } from "../data/questData";

export type TeamId = "A" | "B";

interface TopHudProps {
  activeTeam: TeamId;
  onSelectTeam: (team: TeamId) => void;
  teamAScore: number;
  teamBScore: number;
  teamAStreak: number;
  teamBStreak: number;
  coins: number;
  rescuedCatIds: string[];
  kingUnlocked: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onOpenCatTown: () => void;
  onOpenTrophy: () => void;
  onResetRequest: () => void;
}

/** Cute simplified cat-face mascot icon for Team A & Team B */
const MiniTeamCat: React.FC<{ color: string; earColor: string; active: boolean }> = ({
  color,
  earColor,
  active,
}) => (
  <svg
    width="26"
    height="26"
    viewBox="0 0 40 40"
    fill="none"
    className={`shrink-0 transition-transform duration-200 ${active ? "scale-110" : "opacity-85"}`}
    aria-hidden="true"
  >
    <path d="M8 18 L7 6 L17 12 Z" fill={color} stroke="#3B251A" strokeWidth="2.4" strokeLinejoin="round" />
    <path d="M32 18 L33 6 L23 12 Z" fill={color} stroke="#3B251A" strokeWidth="2.4" strokeLinejoin="round" />
    <path d="M10 15 L10 10 L14 13 Z" fill={earColor} />
    <path d="M30 15 L30 10 L26 13 Z" fill={earColor} />
    <ellipse cx="20" cy="23" rx="14" ry="12" fill={color} stroke="#3B251A" strokeWidth="2.4" />
    <circle cx="15" cy="22" r="2.2" fill="#2A1A12" />
    <circle cx="25" cy="22" r="2.2" fill="#2A1A12" />
    <circle cx="14.3" cy="21.3" r="0.8" fill="#FFFFFF" />
    <circle cx="24.3" cy="21.3" r="0.8" fill="#FFFFFF" />
    <ellipse cx="11" cy="25.5" rx="2.4" ry="1.4" fill="#FDA4AF" />
    <ellipse cx="29" cy="25.5" rx="2.4" ry="1.4" fill="#FDA4AF" />
    <path d="M17.5 26 Q20 28.5 22.5 26" stroke="#3B251A" strokeWidth="2" strokeLinecap="round" fill="none" />
  </svg>
);

/** Cute cozy Cat Town house icon */
const MiniCatHouse: React.FC<{ kingUnlocked: boolean }> = ({ kingUnlocked }) => (
  <svg width="26" height="26" viewBox="0 0 40 40" fill="none" className="shrink-0" aria-hidden="true">
    <path d="M6 20 L20 7 L34 20 Z" fill={kingUnlocked ? "#FACC15" : "#FB7185"} stroke="#7C2D12" strokeWidth="2.4" strokeLinejoin="round" />
    <rect x="9" y="19" width="22" height="15" rx="3" fill="#FFFBEB" stroke="#7C2D12" strokeWidth="2.4" />
    <path d="M16 34 V26 C16 23.5 24 23.5 24 26 V34 Z" fill="#34D399" stroke="#7C2D12" strokeWidth="2" />
    <circle cx="20" cy="15" r="2.5" fill="#FDE047" stroke="#7C2D12" strokeWidth="1.5" />
  </svg>
);

export const TopHud: React.FC<TopHudProps> = ({
  activeTeam,
  onSelectTeam,
  teamAScore,
  teamBScore,
  teamAStreak,
  teamBStreak,
  coins,
  rescuedCatIds,
  kingUnlocked,
  muted,
  onToggleMute,
  onOpenCatTown,
  onOpenTrophy,
  onResetRequest,
}) => {
  return (
    <header className="w-full shrink-0 bg-gradient-to-b from-sky-400 via-sky-300 to-sky-200 border-b-4 border-white px-2 sm:px-4 py-2 shadow-[0_4px_14px_rgba(14,116,144,0.16)] z-30">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
        {/* Zone 1: Playful Team A vs Team B Cat Badges */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0" role="group" aria-label="Team turn switcher">
          {/* TEAM A — Coral Kitty */}
          <button
            type="button"
            onClick={() => onSelectTeam("A")}
            className={`jelly-btn relative flex items-center gap-1.5 sm:gap-2 pl-2 pr-2.5 sm:pl-2.5 sm:pr-3.5 py-1 sm:py-1.5 rounded-2xl font-display font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 border-3 transition-all ${
              activeTeam === "A"
                ? "bg-gradient-to-b from-rose-400 to-rose-500 text-white border-white shadow-[0_4px_0_#be123c] scale-[1.04]"
                : "bg-white/90 text-rose-800 border-rose-200 shadow-[0_3px_0_#fda4af] opacity-85 hover:opacity-100"
            }`}
            title="Switch to Team A"
          >
            {activeTeam === "A" && (
              <span
                className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-1.5 py-0.2 rounded-full bg-amber-300 text-amber-950 text-[9px] font-extrabold border border-white shadow-xs leading-tight"
                aria-hidden="true"
              >
                TURN
              </span>
            )}
            <MiniTeamCat color="#FED7AA" earColor="#FB7185" active={activeTeam === "A"} />
            <span className="hidden xs:inline sm:inline">TEAM A</span>
            <span className="xs:hidden sm:hidden">A</span>
            <span
              className={`tabular-nums px-2 py-0.5 rounded-xl font-extrabold text-xs sm:text-sm ${
                activeTeam === "A" ? "bg-white text-rose-600" : "bg-rose-100 text-rose-800"
              }`}
            >
              {teamAScore}
            </span>
            {teamAStreak >= 2 && (
              <span className="inline-flex items-center gap-0.5 text-amber-200 text-xs font-extrabold">
                <Flame className="w-3.5 h-3.5 fill-amber-300 text-amber-200" />
                {teamAStreak}
              </span>
            )}
          </button>

          {/* TEAM B — Blue Kitty */}
          <button
            type="button"
            onClick={() => onSelectTeam("B")}
            className={`jelly-btn relative flex items-center gap-1.5 sm:gap-2 pl-2 pr-2.5 sm:pl-2.5 sm:pr-3.5 py-1 sm:py-1.5 rounded-2xl font-display font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 border-3 transition-all ${
              activeTeam === "B"
                ? "bg-gradient-to-b from-indigo-500 to-blue-600 text-white border-white shadow-[0_4px_0_#312e81] scale-[1.04]"
                : "bg-white/90 text-indigo-800 border-indigo-200 shadow-[0_3px_0_#a5b4fc] opacity-85 hover:opacity-100"
            }`}
            title="Switch to Team B"
          >
            {activeTeam === "B" && (
              <span
                className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-1.5 py-0.2 rounded-full bg-amber-300 text-amber-950 text-[9px] font-extrabold border border-white shadow-xs leading-tight"
                aria-hidden="true"
              >
                TURN
              </span>
            )}
            <MiniTeamCat color="#BFDBFE" earColor="#818CF8" active={activeTeam === "B"} />
            <span className="hidden xs:inline sm:inline">TEAM B</span>
            <span className="xs:hidden sm:hidden">B</span>
            <span
              className={`tabular-nums px-2 py-0.5 rounded-xl font-extrabold text-xs sm:text-sm ${
                activeTeam === "B" ? "bg-white text-indigo-600" : "bg-indigo-100 text-indigo-800"
              }`}
            >
              {teamBScore}
            </span>
            {teamBStreak >= 2 && (
              <span className="inline-flex items-center gap-0.5 text-amber-200 text-xs font-extrabold">
                <Flame className="w-3.5 h-3.5 fill-amber-300 text-amber-200" />
                {teamBStreak}
              </span>
            )}
          </button>
        </div>

        {/* Zone 2: Cozy Cat Town Cottage Button + Coins */}
        <button
          type="button"
          onClick={onOpenCatTown}
          className="jelly-btn flex items-center gap-1.5 sm:gap-2 pl-2 pr-2.5 sm:pl-3 sm:pr-3.5 py-1 sm:py-1.5 rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-500 text-white border-3 border-white shadow-[0_4px_0_#15803d] whitespace-nowrap shrink-0"
          title="Open Cat Town Meadow"
        >
          <MiniCatHouse kingUnlocked={kingUnlocked} />
          <span className="font-display font-bold text-xs sm:text-sm tracking-wide">
            CAT TOWN
          </span>
          <span className="tabular-nums text-[11px] sm:text-xs font-extrabold bg-emerald-800/35 px-1.5 py-0.5 rounded-lg">
            {rescuedCatIds.length}/{TOTAL_EXAM_QUESTIONS}
          </span>
          <span className="inline-flex items-center gap-0.5 tabular-nums text-[11px] sm:text-xs font-extrabold bg-amber-300 text-amber-950 px-1.5 py-0.5 rounded-lg border border-white/80">
            <Coins className="w-3 h-3" />
            {coins}
          </span>
        </button>

        {/* Zone 3: Chunky Toy Utility Icons */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenTrophy}
            className="jelly-btn w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-400 text-amber-950 border-3 border-white shadow-[0_4px_0_#b45309] flex items-center justify-center shrink-0"
            aria-label="Awards & Scores"
            title="Awards & Scores"
          >
            <Trophy className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            className="jelly-btn w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-white text-sky-600 border-3 border-sky-100 shadow-[0_4px_0_#0284c7] flex items-center justify-center shrink-0"
            aria-label={muted ? "Unmute sound" : "Mute sound"}
            title={muted ? "Sound OFF" : "Sound ON"}
          >
            {muted ? (
              <VolumeX className="w-4 h-4 sm:w-5 sm:h-5 text-rose-500" />
            ) : (
              <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />
            )}
          </button>

          <button
            type="button"
            onClick={onResetRequest}
            className="jelly-btn hidden sm:flex w-10 h-10 rounded-2xl bg-sky-50 text-sky-700 border-3 border-white shadow-[0_4px_0_#0369a1] items-center justify-center shrink-0"
            aria-label="Reset quest"
            title="New Game"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
