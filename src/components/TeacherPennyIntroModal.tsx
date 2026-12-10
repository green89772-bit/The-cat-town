import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Coins,
  Crown,
  Flame,
  Lightbulb,
  Play,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";
import {
  CAT_ROSTER,
  GAME_IMAGES,
  GOLDEN_CAT_KING,
} from "../data/questData";
import { CatAvatar, CrystalCageCat } from "./CatArtwork";
import { soundFx } from "../utils/soundFx";
import { ttsEngine } from "../utils/ttsEngine";

interface TeacherPennyIntroModalProps {
  open: boolean;
  onClose: () => void;
}

interface RuleSlide {
  id: string;
  tag: string;
  tagColor: string;
  title: string;
  message: string;
  speechText: string;
}

const RULE_SLIDES: RuleSlide[] = [
  {
    id: "mission",
    tag: "HERO MISSION",
    tagColor: "bg-sky-500 text-white",
    title: "Hi! I'm Teacher Penny!",
    message:
      "22 cute kittens are stuck in crystal cages! Use your English superpowers to shatter every cage and become a Cat Rescue Hero!",
    speechText:
      "Hi everyone! I'm Teacher Penny! Twenty-two cute kittens are stuck in crystal cages! Use your English superpowers to shatter every cage and become a Cat Rescue Hero!",
  },
  {
    id: "teams",
    tag: "TEAM POWER & COMBO",
    tagColor: "bg-orange-500 text-white",
    title: "Team A vs Team B!",
    message:
      "Take turns and cheer for your team! Every right answer wins +100 points. Get 2 or more right in a row to fire up a SUPER COMBO bonus!",
    speechText:
      "Team A versus Team B! Take turns and cheer for your team! Every right answer wins one hundred points. Get two or more right in a row to fire up a super combo bonus!",
  },
  {
    id: "hint",
    tag: "PLAY SMART",
    tagColor: "bg-amber-500 text-amber-950",
    title: "Try First! Smart HINT Rule",
    message:
      "Stuck on a tricky word? Tap HINT to peek at 1 tiny letter or clue! Remember: HINT rescues the cat, but gives 0 points — try your best first!",
    speechText:
      "Try first! Stuck on a tricky word? Tap hint to peek at one tiny letter or clue! Remember: hint helps rescue the cat, but gives zero points, so challenge yourself first!",
  },
  {
    id: "cattown",
    tag: "YOUR TOWN & SECRET KING",
    tagColor: "bg-emerald-500 text-white",
    title: "Build Cat Town & Find the King!",
    message:
      "Every saved kitten moves into YOUR Cat Town! Spend gold coins on catnip and toys — and clear all 5 Zones to unlock the secret Golden Cat King!",
    speechText:
      "Build Cat Town and find the secret king! Every saved kitten moves into your Cat Town! Spend gold coins on catnip and toys, and clear all five zones to unlock the secret Golden Cat King!",
  },
];

export const TeacherPennyIntroModal: React.FC<TeacherPennyIntroModalProps> = ({
  open,
  onClose,
}) => {
  const [step, setStep] = useState(0);
  const [speaking, setSpeaking] = useState(false);

  // Reset to slide 0 when reopened & stop audio cleanly on close/unmount
  useEffect(() => {
    if (open) {
      setStep(0);
    } else {
      ttsEngine.stop();
      setSpeaking(false);
    }
    return () => {
      ttsEngine.stop();
    };
  }, [open]);

  // Stop speech whenever switching slides
  useEffect(() => {
    ttsEngine.stop();
    setSpeaking(false);
  }, [step]);

  if (!open) return null;

  const slide = RULE_SLIDES[step] ?? RULE_SLIDES[0];
  const isLast = step === RULE_SLIDES.length - 1;

  const handleListen = async () => {
    ttsEngine.prime();
    soundFx.playTap(3);
    setSpeaking(true);
    try {
      await ttsEngine.speak(slide.speechText, "teacher");
    } finally {
      setSpeaking(false);
    }
  };

  const handlePrev = () => {
    if (step <= 0) return;
    soundFx.playTap(1);
    setStep((s) => Math.max(0, s - 1));
  };

  const handleNext = () => {
    if (isLast) {
      soundFx.playVictory();
      ttsEngine.stop();
      onClose();
    } else {
      soundFx.playTap(4);
      setStep((s) => Math.min(RULE_SLIDES.length - 1, s + 1));
    }
  };

  const handleClose = () => {
    soundFx.playTap(0);
    ttsEngine.stop();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-sky-950/65 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Teacher Penny's Cat Rescue Guide"
    >
      <div className="w-full max-w-2xl max-h-[94dvh] bg-gradient-to-b from-sky-50 via-white to-amber-50/80 rounded-3xl border-4 border-white shadow-[0_20px_50px_rgba(14,116,144,0.45)] flex flex-col overflow-hidden">
        {/* Top Ribbon Header */}
        <div className="shrink-0 bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-400 px-4 py-2.5 sm:px-5 sm:py-3 flex items-center justify-between gap-2 border-b-4 border-white/70">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-amber-300 text-amber-950 border-2 border-white shadow-sm shrink-0">
              <Sparkles className="w-4 h-4 fill-amber-600 text-amber-800" />
            </span>
            <div className="leading-tight min-w-0">
              <div className="font-display font-bold text-white text-base sm:text-lg tracking-wide truncate drop-shadow-xs">
                TEACHER PENNY&apos;S QUEST GUIDE
              </div>
              <div className="text-[11px] font-extrabold text-sky-50 tracking-wide">
                STEP {step + 1} OF {RULE_SLIDES.length}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="jelly-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/95 text-sky-900 font-display font-bold text-xs sm:text-sm border-2 border-sky-200 shadow-[0_3px_0_rgba(14,116,144,0.25)] whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="Skip guide"
          >
            <span>SKIP</span>
            <X className="w-4 h-4 stroke-[2.8]" />
          </button>
        </div>

        {/* Main Interactive Storybook Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 flex flex-col sm:flex-row items-center sm:items-stretch gap-4 sm:gap-5">
          {/* Left Column: Teacher Penny Character Portrait */}
          <div className="shrink-0 flex flex-col items-center justify-center gap-2">
            <div className="relative">
              {/* Soft radiant storybook halo */}
              <div
                className="absolute -inset-2 rounded-full bg-gradient-to-tr from-amber-300 via-sky-200 to-emerald-200 opacity-85 blur-xs pointer-events-none"
                aria-hidden="true"
              />
              <div className="relative w-32 h-32 sm:w-44 sm:h-44 rounded-full border-4 border-white shadow-[0_10px_24px_rgba(14,116,144,0.28)] overflow-hidden bg-sky-100 animate-float-slow">
                <img
                  src={GAME_IMAGES.teacherPenny}
                  alt="Teacher Penny smiling with a treasure map and kitten"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              {/* Nameplate Badge */}
              <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-400 border-2 border-white shadow-md whitespace-nowrap">
                <span className="font-display font-bold text-xs sm:text-sm text-amber-950 tracking-wide">
                  TEACHER PENNY
                </span>
              </div>
            </div>

            {/* Hear Penny Audio Button right beneath her portrait */}
            <button
              type="button"
              onClick={handleListen}
              className={`jelly-btn mt-3 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-2xl font-display font-bold text-xs sm:text-sm border-2 border-white whitespace-nowrap cursor-pointer ${
                speaking
                  ? "bg-gradient-to-b from-emerald-400 to-emerald-500 text-white shadow-[0_4px_0_#15803d]"
                  : "bg-gradient-to-b from-sky-400 to-sky-500 text-white shadow-[0_4px_0_#0369a1]"
              }`}
            >
              <Volume2 className={`w-4 h-4 ${speaking ? "animate-pulse" : ""}`} />
              <span>{speaking ? "SPEAKING..." : "HEAR PENNY"}</span>
            </button>
          </div>

          {/* Right Column: Speech Bubble + Visual Octalysis Rule Preview */}
          <div className="flex-1 min-w-0 flex flex-col justify-between gap-3.5">
            {/* Storybook Speech Bubble */}
            <div className="relative bg-white rounded-3xl border-3 border-sky-200 p-4 sm:p-5 shadow-[0_6px_18px_rgba(14,116,144,0.1)]">
              <div className="flex items-center gap-2 mb-2">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-lg font-display font-bold text-[11px] tracking-wider ${slide.tagColor}`}
                >
                  {slide.tag}
                </span>
              </div>

              <h2 className="font-display font-bold text-xl sm:text-2xl text-sky-950 leading-snug">
                {slide.title}
              </h2>
              <p className="mt-1.5 text-sm sm:text-base font-bold text-slate-700 leading-relaxed">
                {slide.message}
              </p>
            </div>

            {/* Visual Kid-Friendly Rule Preview Card (Changes per Octalysis Step) */}
            <div className="bg-gradient-to-br from-sky-100/80 via-white to-emerald-50 rounded-2xl border-2 border-sky-200/90 p-3 sm:p-3.5 shadow-inner">
              {step === 0 && (
                <div className="flex items-center justify-around gap-2">
                  <div className="flex flex-col items-center">
                    <CrystalCageCat cat={CAT_ROSTER[0]} size={62} showHelpBadge />
                    <span className="text-[11px] font-display font-bold text-sky-900 mt-1">
                      TRAPPED
                    </span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <span className="px-2.5 py-1 rounded-xl bg-amber-400 text-amber-950 font-display font-bold text-xs border-2 border-white shadow-xs">
                      ANSWER RIGHT!
                    </span>
                    <ArrowRight className="w-6 h-6 text-emerald-600 stroke-[3]" />
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="animate-float-slow">
                      <CatAvatar cat={CAT_ROSTER[0]} size={58} mood="purr" />
                    </div>
                    <span className="text-[11px] font-display font-bold text-emerald-700 mt-1">
                      RESCUED!
                    </span>
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="grid grid-cols-3 gap-2 items-center text-center">
                  <div className="bg-sky-500 text-white rounded-xl p-2 border-2 border-white shadow-xs">
                    <div className="font-display font-bold text-xs">TEAM A</div>
                    <div className="font-display font-bold text-lg leading-tight tabular-nums">
                      +100
                    </div>
                  </div>
                  <div className="bg-gradient-to-b from-amber-300 to-orange-400 text-amber-950 rounded-xl p-2 border-2 border-white shadow-xs flex flex-col items-center">
                    <Flame className="w-5 h-5 text-red-600 fill-red-500" />
                    <div className="font-display font-bold text-[11px] leading-tight">
                      2+ STREAK
                    </div>
                    <div className="font-display font-bold text-xs text-white drop-shadow-xs">
                      +50 BONUS!
                    </div>
                  </div>
                  <div className="bg-rose-500 text-white rounded-xl p-2 border-2 border-white shadow-xs">
                    <div className="font-display font-bold text-xs">TEAM B</div>
                    <div className="font-display font-bold text-lg leading-tight tabular-nums">
                      +100
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="flex flex-wrap items-center justify-around gap-2">
                  <div className="flex items-center gap-1.5 bg-white px-3 py-2 rounded-xl border-2 border-amber-300 shadow-xs">
                    <Lightbulb className="w-5 h-5 text-amber-500 fill-amber-300 shrink-0" />
                    <div className="leading-tight">
                      <div className="font-display font-bold text-xs text-amber-900">
                        TAP HINT = 1 CLUE
                      </div>
                      <div className="text-[11px] font-extrabold text-rose-600">
                        SAVES CAT · 0 PTS
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 bg-emerald-500 text-white px-3 py-2 rounded-xl border-2 border-white shadow-xs">
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <div className="leading-tight">
                      <div className="font-display font-bold text-xs">
                        NO HINT
                      </div>
                      <div className="text-[11px] font-extrabold text-emerald-50">
                        +100 PTS + COMBO!
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="flex items-center justify-around gap-2">
                  <div className="flex items-center gap-1.5 bg-amber-100 border-2 border-amber-300 rounded-xl px-2.5 py-1.5">
                    <Coins className="w-5 h-5 text-amber-600 shrink-0" />
                    <div className="leading-tight">
                      <div className="font-display font-bold text-xs text-amber-950">
                        CAT TOWN
                      </div>
                      <div className="text-[10px] font-extrabold text-amber-800">
                        TOYS &amp; TREATS
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 bg-gradient-to-r from-amber-300 to-yellow-300 border-2 border-white rounded-xl px-3 py-1.5 shadow-sm">
                    <div className="animate-float-slow">
                      <CatAvatar cat={GOLDEN_CAT_KING} size={42} mood="purr" />
                    </div>
                    <div className="leading-tight">
                      <div className="font-display font-bold text-xs text-amber-950 flex items-center gap-1">
                        <Crown className="w-3.5 h-3.5 text-amber-700 fill-amber-500" />
                        <span>GOLDEN KING</span>
                      </div>
                      <div className="text-[10px] font-extrabold text-amber-900">
                        CLEAR 5 ZONES!
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Navigation Footer */}
        <div className="shrink-0 bg-white/95 border-t-3 border-sky-100 px-4 py-3 sm:px-5 flex items-center justify-between gap-2">
          {/* Back button */}
          <button
            type="button"
            onClick={handlePrev}
            disabled={step === 0}
            className={`jelly-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl font-display font-bold text-sm border-2 whitespace-nowrap cursor-pointer ${
              step === 0
                ? "opacity-40 pointer-events-none bg-slate-100 text-slate-400 border-slate-200"
                : "bg-sky-50 text-sky-900 border-sky-200 shadow-[0_3px_0_#bae6fd]"
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>BACK</span>
          </button>

          {/* Clickable Progress Dots */}
          <div className="flex items-center gap-2" role="tablist" aria-label="Guide steps">
            {RULE_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={idx === step}
                aria-label={`Step ${idx + 1}: ${s.title}`}
                onClick={() => {
                  soundFx.playTap(idx + 1);
                  setStep(idx);
                }}
                className={`h-3 rounded-full transition-all cursor-pointer ${
                  idx === step
                    ? "w-8 bg-amber-400 border-2 border-amber-600"
                    : "w-3 bg-sky-200 hover:bg-sky-300"
                }`}
              />
            ))}
          </div>

          {/* Next / Let's Play CTA */}
          <button
            type="button"
            onClick={handleNext}
            className={`jelly-btn inline-flex items-center gap-1.5 px-5 py-2 rounded-2xl font-display font-bold text-sm sm:text-base text-white border-2 border-white whitespace-nowrap cursor-pointer ${
              isLast
                ? "bg-gradient-to-b from-amber-400 to-orange-500 shadow-[0_4px_0_#c2410c]"
                : "bg-gradient-to-b from-emerald-400 to-emerald-500 shadow-[0_4px_0_#15803d]"
            }`}
          >
            {isLast ? (
              <>
                <Play className="w-4 h-4 fill-white" />
                <span>LET&apos;S PLAY!</span>
              </>
            ) : (
              <>
                <span>NEXT</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
