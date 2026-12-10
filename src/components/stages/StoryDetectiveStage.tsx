import React, { useEffect, useState } from "react";
import { Volume2, CheckCircle2, XCircle, BookOpen, Lightbulb } from "lucide-react";
import {
  COMIC_DIALOGUE,
  FULL_COMIC_TTS,
  GAME_IMAGES,
  type StoryQuestion,
} from "../../data/questData";
import { soundFx } from "../../utils/soundFx";
import { ttsEngine } from "../../utils/ttsEngine";

interface StoryDetectiveStageProps {
  question: StoryQuestion;
  disabled: boolean;
  onCorrect: (usedHint?: boolean) => void;
  onWrong: () => void;
  onUseHint: () => void;
}

export const StoryDetectiveStage: React.FC<StoryDetectiveStageProps> = ({
  question,
  disabled,
  onCorrect,
  onWrong,
  onUseHint,
}) => {
  const [picked, setPicked] = useState<boolean | null>(null);
  const [wrongPick, setWrongPick] = useState<boolean | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [activeBubbleId, setActiveBubbleId] = useState<string | null>(null);

  useEffect(() => {
    setPicked(null);
    setWrongPick(null);
    setShowHint(false);
  }, [question.id]);

  const handleSpeakLine = (id: string, text: string, preset: "girl" | "boy") => {
    soundFx.playTap(2);
    setActiveBubbleId(id);
    ttsEngine.speak(text, preset).finally(() => {
      setActiveBubbleId((curr) => (curr === id ? null : curr));
    });
  };

  const handleAnswer = (choice: boolean) => {
    if (disabled || picked !== null) return;
    if (choice === question.answer) {
      setPicked(choice);
      setWrongPick(null);
      ttsEngine.speak(choice ? "Yes! Great detective work!" : "No! Great detective work!", "teacher");
      onCorrect();
    } else {
      soundFx.playWrong();
      setWrongPick(choice);
      onWrong();
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto flex-1 flex flex-col justify-center px-2 sm:px-4 pb-3">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 items-stretch">
        {/* Left Panel: Park Bench Comic & Tappable Speech Bubbles */}
        <div className="lg:col-span-7 bg-white/96 rounded-3xl border-4 border-rose-200 shadow-[0_8px_20px_rgba(14,116,144,0.14)] p-3 sm:p-4 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-display font-bold text-sm sm:text-base text-rose-900">
              <BookOpen className="w-4 h-4 text-rose-500" />
              <span>PARK BENCH COMIC</span>
            </div>
            <button
              type="button"
              onClick={() => {
                soundFx.playTap(3);
                ttsEngine.speak(FULL_COMIC_TTS, "teacher");
              }}
              className="jelly-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500 text-white font-display font-bold text-xs sm:text-sm border-2 border-white shadow-[0_3px_0_#be123c]"
            >
              <Volume2 className="w-4 h-4" />
              <span>PLAY STORY</span>
            </button>
          </div>

          {/* Main Comic Park Bench Artwork + Visual Clues Strip */}
          <div className="grid grid-cols-12 gap-2 items-stretch">
            <div className="col-span-8 rounded-2xl overflow-hidden border-3 border-amber-200 bg-sky-50 aspect-[16/9]">
              <img
                src={GAME_IMAGES.parkComic}
                alt="A girl and a boy talking happily on a sunny park bench"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Side Mini Clues: Dad feeding elephant + Mom with telescope */}
            <div className="col-span-4 flex flex-col gap-1.5">
              <div className="flex-1 rounded-xl overflow-hidden border-2 border-emerald-300 relative bg-emerald-50">
                <img
                  src={GAME_IMAGES.zookeeper}
                  alt="Boy's father feeding a baby elephant"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-0 inset-x-0 bg-emerald-950/75 text-white text-[9px] sm:text-[10px] font-bold text-center py-0.5 truncate px-1">
                  Dad · Elephant
                </span>
              </div>
              <div className="flex-1 rounded-xl overflow-hidden border-2 border-indigo-300 relative bg-indigo-50">
                <img
                  src={GAME_IMAGES.astronomer}
                  alt="Girl's mother astronomer with telescope"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-0 inset-x-0 bg-indigo-950/75 text-white text-[9px] sm:text-[10px] font-bold text-center py-0.5 truncate px-1">
                  Mom · Stars
                </span>
              </div>
            </div>
          </div>

          {/* Clickable Dialogue Bubbles (Tap any bubble to hear Aoede read it!) */}
          <div className="flex flex-col gap-1.5">
            {COMIC_DIALOGUE.map((line) => {
              const isGirl = line.speaker === "Girl";
              const isPlaying = activeBubbleId === line.id;
              return (
                <button
                  key={line.id}
                  type="button"
                  onClick={() =>
                    handleSpeakLine(
                      line.id,
                      line.text,
                      isGirl ? "girl" : "boy"
                    )
                  }
                  className={`w-full text-left px-3 py-1.5 rounded-2xl border-2 transition-all flex items-center justify-between gap-2 cursor-pointer ${
                    isPlaying
                      ? "bg-amber-100 border-amber-400 scale-[1.01]"
                      : isGirl
                      ? "bg-rose-50/90 border-rose-200 hover:bg-rose-100/80"
                      : "bg-sky-50/90 border-sky-200 hover:bg-sky-100/80"
                  }`}
                >
                  <div className="text-xs sm:text-sm font-bold text-slate-800 leading-snug">
                    <span
                      className={`font-display font-bold mr-1.5 ${
                        isGirl ? "text-rose-600" : "text-sky-700"
                      }`}
                    >
                      {line.speaker}:
                    </span>
                    <span>&ldquo;{line.text}&rdquo;</span>
                  </div>
                  <Volume2 className="w-4 h-4 shrink-0 text-slate-400" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Panel: Detective YES / NO Challenge */}
        <div className="lg:col-span-5 bg-white/96 rounded-3xl border-4 border-amber-200 shadow-[0_8px_20px_rgba(14,116,144,0.14)] p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="font-display font-bold text-sm text-amber-800">
                TRUE OR FALSE?
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playTap(2);
                    ttsEngine.speak(question.statement, "teacher");
                  }}
                  className="jelly-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-500 text-white font-display font-bold text-xs sm:text-sm border-2 border-white shadow-[0_3px_0_#0369a1]"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>LISTEN</span>
                </button>
                <button
                  type="button"
                  disabled={disabled || picked !== null}
                  onClick={() => {
                    if (disabled || picked !== null) return;
                    soundFx.playTap(4);
                    onUseHint();
                    setShowHint(true);
                  }}
                  title="Shows a story clue (0 points for this question)"
                  className="jelly-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-300 text-amber-950 font-display font-bold text-xs sm:text-sm border-2 border-white shadow-[0_3px_0_#b45309]"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>HINT</span>
                  <span className="text-[10px] font-extrabold opacity-75">(0pt)</span>
                </button>
              </div>
            </div>

            {/* Big Readable Statement Card */}
            <div className="rounded-2xl bg-amber-50 border-3 border-amber-200 p-4 sm:p-5 text-center">
              <p className="font-display font-bold text-xl sm:text-2xl text-slate-900 leading-snug">
                {question.statement}
              </p>
            </div>

            {(picked !== null || showHint) && (
              <div
                className={`rounded-2xl border-2 px-3.5 py-2.5 text-sm font-bold text-center ${
                  picked !== null
                    ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                    : "bg-amber-100 border-amber-300 text-amber-950"
                }`}
              >
                {picked !== null ? question.explanation : `Clue: ${question.explanation}`}
              </div>
            )}

            {wrongPick !== null && picked === null && (
              <div className="rounded-2xl bg-rose-50 border-2 border-rose-200 px-3.5 py-2 text-xs sm:text-sm font-bold text-rose-800 text-center">
                Check the Park Bench Comic again!
              </div>
            )}
          </div>

          {/* Giant 3D Jelly YES / NO Buttons */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 pt-1">
            <button
              type="button"
              disabled={disabled || picked !== null}
              onClick={() => handleAnswer(true)}
              className={`jelly-btn py-5 sm:py-6 rounded-3xl font-display font-bold text-2xl sm:text-3xl border-3 border-white flex flex-col items-center justify-center gap-1 cursor-pointer ${
                picked === true
                  ? "bg-emerald-500 text-white shadow-[0_6px_0_#15803d] scale-[1.03]"
                  : wrongPick === true
                  ? "bg-rose-200 text-rose-700 opacity-65 shadow-none"
                  : "bg-gradient-to-b from-emerald-400 to-emerald-500 text-white shadow-[0_7px_0_#15803d]"
              }`}
            >
              <CheckCircle2 className="w-8 h-8 sm:w-9 sm:h-9 stroke-[2.8]" />
              <span>YES</span>
            </button>

            <button
              type="button"
              disabled={disabled || picked !== null}
              onClick={() => handleAnswer(false)}
              className={`jelly-btn py-5 sm:py-6 rounded-3xl font-display font-bold text-2xl sm:text-3xl border-3 border-white flex flex-col items-center justify-center gap-1 cursor-pointer ${
                picked === false
                  ? "bg-rose-500 text-white shadow-[0_6px_0_#be123c] scale-[1.03]"
                  : wrongPick === false
                  ? "bg-rose-200 text-rose-700 opacity-65 shadow-none"
                  : "bg-gradient-to-b from-rose-400 to-rose-500 text-white shadow-[0_7px_0_#be123c]"
              }`}
            >
              <XCircle className="w-8 h-8 sm:w-9 sm:h-9 stroke-[2.8]" />
              <span>NO</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
