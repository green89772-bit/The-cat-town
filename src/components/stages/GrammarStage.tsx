import React, { useEffect, useState } from "react";
import { Volume2, Lightbulb } from "lucide-react";
import type { GrammarQuestion } from "../../data/questData";
import { GrammarVisualCard } from "../CatArtwork";
import { soundFx } from "../../utils/soundFx";
import { ttsEngine } from "../../utils/ttsEngine";

interface GrammarStageProps {
  question: GrammarQuestion;
  disabled: boolean;
  onCorrect: (usedHint?: boolean) => void;
  onWrong: () => void;
  onUseHint: () => void;
}

export const GrammarStage: React.FC<GrammarStageProps> = ({
  question,
  disabled,
  onCorrect,
  onWrong,
  onUseHint,
}) => {
  const [selectedWrong, setSelectedWrong] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [showTip, setShowTip] = useState(false);

  useEffect(() => {
    setSelectedWrong(null);
    setSelectedRight(null);
    setShowTip(false);
  }, [question.id]);

  const handleChoose = (opt: string) => {
    if (disabled || selectedRight) return;

    if (opt === question.answer) {
      setSelectedRight(opt);
      setSelectedWrong(null);
      ttsEngine.speak(question.ttsFull, "teacher");
      onCorrect();
    } else {
      soundFx.playWrong();
      setSelectedWrong(opt);
      setShowTip(true);
      onWrong();
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex-1 flex flex-col justify-center gap-3 px-2 sm:px-4 pb-3">
      <div className="bg-white/96 rounded-3xl border-4 border-sky-200 shadow-[0_10px_25px_rgba(14,116,144,0.14)] p-4 sm:p-6 flex flex-col items-center gap-4">
        {/* Visual Cue + Listen Controls */}
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full justify-center">
          <div className="w-44 h-34 sm:w-56 sm:h-42 rounded-2xl overflow-hidden border-4 border-sky-300 shadow-md bg-sky-50 shrink-0">
            <GrammarVisualCard visual={question.visual} />
          </div>

          <div className="flex flex-col items-center sm:items-start gap-2.5 text-center sm:text-left">
            <div className="text-xs sm:text-sm font-extrabold text-sky-700 tracking-wide">
              PICK THE RIGHT WORD!
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundFx.playTap(2);
                  ttsEngine.speak(question.ttsPrompt, "teacher");
                }}
                className="jelly-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-b from-sky-400 to-sky-500 text-white font-display font-bold text-base sm:text-lg border-2 border-white shadow-[0_4px_0_#0369a1]"
              >
                <Volume2 className="w-5 h-5" />
                <span>LISTEN</span>
              </button>

              <button
                type="button"
                disabled={disabled || Boolean(selectedRight)}
                onClick={() => {
                  if (disabled || selectedRight) return;
                  soundFx.playTap(4);
                  onUseHint();
                  setShowTip(true);
                }}
                title="Shows a clue (0 points for this question)"
                className="jelly-btn inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-amber-300 text-amber-950 font-display font-bold text-sm border-2 border-white shadow-[0_4px_0_#b45309]"
              >
                <Lightbulb className="w-4 h-4" />
                <span>HINT</span>
                <span className="text-[10px] font-extrabold opacity-75">(0pt)</span>
              </button>
            </div>

            {showTip && (
              <div className="text-sm font-bold text-amber-900 bg-amber-100 border-2 border-amber-300 px-3 py-1.5 rounded-xl">
                Tip: {question.tip}
              </div>
            )}
          </div>
        </div>

        {/* Large Sentence Display */}
        <div className="w-full rounded-2xl bg-sky-50/90 border-2 border-sky-200 px-4 py-4 text-center font-display font-bold text-2xl sm:text-3xl text-slate-900 leading-snug">
          {question.before && <span>{question.before} </span>}
          <span
            className={`inline-block min-w-[82px] px-3 py-0.5 mx-1 rounded-xl border-2 ${
              selectedRight
                ? "bg-emerald-500 text-white border-emerald-600"
                : "bg-white text-sky-500 border-sky-300 border-dashed"
            }`}
          >
            {selectedRight ?? "___"}
          </span>
          {question.after && <span> {question.after}</span>}
        </div>

        {/* 2 Giant Tactile Jelly Buttons */}
        <div className="grid grid-cols-2 gap-3 sm:gap-5 w-full max-w-xl pt-1">
          {question.options.map((opt, idx) => {
            const isRight = selectedRight === opt;
            const isWrong = selectedWrong === opt;

            return (
              <button
                key={opt}
                type="button"
                disabled={disabled || Boolean(selectedRight)}
                onClick={() => handleChoose(opt)}
                className={`jelly-btn py-4 sm:py-5 px-4 rounded-3xl font-display font-bold text-2xl sm:text-3xl border-3 border-white cursor-pointer ${
                  isRight
                    ? "bg-gradient-to-b from-emerald-400 to-emerald-500 text-white shadow-[0_6px_0_#15803d] scale-[1.03]"
                    : isWrong
                    ? "bg-gradient-to-b from-rose-300 to-rose-400 text-white shadow-[0_4px_0_#be123c] opacity-70"
                    : idx === 0
                    ? "bg-gradient-to-b from-amber-300 to-amber-400 text-amber-950 shadow-[0_6px_0_#b45309]"
                    : "bg-gradient-to-b from-sky-300 to-sky-400 text-sky-950 shadow-[0_6px_0_#0284c7]"
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
