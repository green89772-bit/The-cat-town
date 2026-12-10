import React, { useEffect, useMemo, useState } from "react";
import { Volume2, Lightbulb, RotateCcw, CheckCircle2 } from "lucide-react";
import type { BuilderQuestion } from "../../data/questData";
import { soundFx } from "../../utils/soundFx";
import { ttsEngine } from "../../utils/ttsEngine";

interface SentenceBuilderStageProps {
  question: BuilderQuestion;
  disabled: boolean;
  onCorrect: (usedHint?: boolean) => void;
  onWrong: () => void;
  onUseHint: () => void;
}

interface WordBlock {
  blockId: string;
  text: string;
}

export const SentenceBuilderStage: React.FC<SentenceBuilderStageProps> = ({
  question,
  disabled,
  onCorrect,
  onWrong,
  onUseHint,
}) => {
  // Step 1: Pick mother/father for the Question; Step 2: Build the Answer sentence
  const [familyPicked, setFamilyPicked] = useState<"mother" | "father" | null>(null);
  const [wrongFamily, setWrongFamily] = useState<string | null>(null);
  const [builtBlocks, setBuiltBlocks] = useState<WordBlock[]>([]);
  const [shakeWrong, setShakeWrong] = useState(false);

  const poolBlocks = useMemo<WordBlock[]>(() => {
    const all = [
      ...question.answerBlocks.map((text, i) => ({
        blockId: `ans-${question.id}-${i}`,
        text,
      })),
      ...question.distractorBlocks.map((text, i) => ({
        blockId: `dist-${question.id}-${i}`,
        text,
      })),
    ];
    const seed = question.id.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
    for (let i = all.length - 1; i > 0; i--) {
      const j = (seed * (i + 5) + i * 11) % (i + 1);
      [all[i], all[j]] = [all[j], all[i]];
    }
    return all;
  }, [question.answerBlocks, question.distractorBlocks, question.id]);

  useEffect(() => {
    setFamilyPicked(null);
    setWrongFamily(null);
    setBuiltBlocks([]);
    setShakeWrong(false);
  }, [question.id]);

  const usedIds = useMemo(
    () => new Set(builtBlocks.map((b) => b.blockId)),
    [builtBlocks]
  );

  const handleFamilyPick = (choice: "mother" | "father") => {
    if (disabled || familyPicked) return;
    if (choice === question.familyAnswer) {
      soundFx.playPlace(3);
      setFamilyPicked(choice);
      setWrongFamily(null);
      ttsEngine.speak(question.questionFull, "teacher");
    } else {
      soundFx.playWrong();
      setWrongFamily(choice);
      onWrong();
    }
  };

  const checkSentence = (nextBuilt: WordBlock[], usedHintNow = false) => {
    if (nextBuilt.length < question.answerBlocks.length) return;

    const matches = question.answerBlocks.every(
      (expected, idx) => nextBuilt[idx]?.text === expected
    );

    if (matches) {
      ttsEngine.speak(question.answerFull, "teacher");
      onCorrect(usedHintNow);
    } else {
      soundFx.playWrong();
      setShakeWrong(true);
      onWrong();
      window.setTimeout(() => setShakeWrong(false), 520);
    }
  };

  const handleAddBlock = (block: WordBlock) => {
    if (disabled || !familyPicked || usedIds.has(block.blockId)) return;
    if (builtBlocks.length >= question.answerBlocks.length) return;
    soundFx.playPlace(builtBlocks.length + 1);
    const nextBuilt = [...builtBlocks, block];
    setBuiltBlocks(nextBuilt);
    checkSentence(nextBuilt);
  };

  const handleRemoveBlock = (idx: number) => {
    if (disabled) return;
    soundFx.playTap(0);
    setBuiltBlocks((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleHint = () => {
    if (disabled) return;
    onUseHint();

    // Reveal ONLY 1 slot at a time: first Step 1 family word, then 1 Answer word block per click
    if (!familyPicked) {
      handleFamilyPick(question.familyAnswer);
      return;
    }

    let validCount = 0;
    while (
      validCount < builtBlocks.length &&
      builtBlocks[validCount].text === question.answerBlocks[validCount]
    ) {
      validCount++;
    }
    const cleanPrefix = builtBlocks.slice(0, validCount);
    const nextExpectedText = question.answerBlocks[validCount];
    if (!nextExpectedText) return;

    const prefixIds = new Set(cleanPrefix.map((b) => b.blockId));
    const matchBlock =
      poolBlocks.find((b) => !prefixIds.has(b.blockId) && b.text === nextExpectedText) ?? {
        blockId: `hint-${question.id}-${validCount}`,
        text: nextExpectedText,
      };

    soundFx.playPlace(validCount + 2);
    setShakeWrong(false);
    const nextBuilt = [...cleanPrefix, matchBlock];
    setBuiltBlocks(nextBuilt);
    checkSentence(nextBuilt, true);
  };

  const handleClear = () => {
    if (disabled) return;
    soundFx.playTap(0);
    setBuiltBlocks([]);
    setShakeWrong(false);
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex-1 flex flex-col justify-center gap-3 px-2 sm:px-4 pb-3">
      <div className="bg-white/96 rounded-3xl border-4 border-violet-200 shadow-[0_10px_25px_rgba(14,116,144,0.14)] p-3.5 sm:p-5 flex flex-col gap-3.5">
        {/* Top Row: Picture + Q Picker */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-5 items-center">
          <div className="md:col-span-5 flex justify-center">
            <div className="w-full max-w-[250px] sm:max-w-[290px] aspect-[4/3] rounded-2xl overflow-hidden border-4 border-violet-300 shadow-md bg-violet-50">
              <img
                src={question.image}
                alt={question.imageAlt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="md:col-span-7 flex flex-col gap-2.5">
            {/* Audio & Helper buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundFx.playTap(2);
                  ttsEngine.speak(
                    familyPicked ? question.ttsBoth : question.questionFull,
                    "teacher"
                  );
                }}
                className="jelly-btn inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-b from-violet-500 to-indigo-600 text-white font-display font-bold text-sm sm:text-base border-2 border-white shadow-[0_4px_0_#4338ca]"
              >
                <Volume2 className="w-5 h-5" />
                <span>LISTEN</span>
              </button>

              <button
                type="button"
                onClick={handleHint}
                disabled={disabled}
                title="Uses a hint (0 points for this question)"
                className="jelly-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-amber-300 text-amber-950 font-display font-bold text-sm border-2 border-white shadow-[0_4px_0_#b45309]"
              >
                <Lightbulb className="w-4 h-4" />
                <span>HINT</span>
                <span className="text-[10px] font-extrabold opacity-75">(0pt)</span>
              </button>

              <button
                type="button"
                onClick={handleClear}
                disabled={disabled || builtBlocks.length === 0}
                className="jelly-btn inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-slate-100 text-slate-700 font-display font-bold text-sm border-2 border-slate-200 shadow-[0_3px_0_#cbd5e1]"
              >
                <RotateCcw className="w-4 h-4" />
                <span>CLEAR</span>
              </button>
            </div>

            {/* Step 1: Question Box */}
            <div className="rounded-2xl bg-violet-50 border-2 border-violet-200 p-3">
              <div className="text-[11px] font-extrabold text-violet-700 mb-1 flex items-center gap-1">
                <span>STEP 1 · ASK THE QUESTION</span>
                {familyPicked && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
              </div>
              <div className="flex flex-wrap items-center gap-1.5 font-display font-bold text-base sm:text-xl text-slate-900">
                <span>Q: What does your</span>
                {familyPicked ? (
                  <span className="px-2.5 py-0.5 rounded-xl bg-emerald-500 text-white">
                    {familyPicked}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5">
                    {(["mother", "father"] as const).map((choice) => (
                      <button
                        key={choice}
                        type="button"
                        disabled={disabled}
                        onClick={() => handleFamilyPick(choice)}
                        className={`jelly-btn px-3 py-1 rounded-xl text-sm sm:text-base border-2 cursor-pointer ${
                          wrongFamily === choice
                            ? "bg-rose-100 border-rose-400 text-rose-700"
                            : "bg-amber-300 border-white text-amber-950 shadow-[0_3px_0_#b45309]"
                        }`}
                      >
                        {choice}
                      </button>
                    ))}
                  </span>
                )}
                <span>do?</span>
              </div>
            </div>
          </div>
        </div>

        {/* Step 2: Answer Sentence Builder */}
        <div
          className={`rounded-2xl border-2 p-3 sm:p-4 transition-all ${
            familyPicked
              ? "bg-sky-50/90 border-sky-200 opacity-100"
              : "bg-slate-50 border-slate-200 opacity-60"
          } ${shakeWrong ? "translate-x-2" : ""}`}
        >
          <div className="text-[11px] font-extrabold text-sky-700 mb-2">
            STEP 2 · TAP WORD BLOCKS TO BUILD THE ANSWER
          </div>

          {/* Built Sentence Slots */}
          <div className="flex flex-wrap items-center gap-2 min-h-[52px]">
            <span className="font-display font-bold text-lg sm:text-xl text-sky-800 mr-1">
              A:
            </span>
            {question.answerBlocks.map((_, idx) => {
              const placedBlock = builtBlocks[idx];
              const isWrong =
                shakeWrong &&
                placedBlock &&
                placedBlock.text !== question.answerBlocks[idx];

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={disabled || !placedBlock}
                  onClick={() => handleRemoveBlock(idx)}
                  className={`min-w-[68px] sm:min-w-[84px] h-11 sm:h-12 px-3 rounded-xl font-display font-bold text-lg sm:text-xl flex items-center justify-center transition-all ${
                    placedBlock
                      ? isWrong
                        ? "bg-rose-100 border-3 border-rose-500 text-rose-700 cursor-pointer"
                        : "bg-sky-500 border-2 border-white text-white shadow-[0_3px_0_#0369a1] cursor-pointer"
                      : "bg-white border-2 border-dashed border-sky-300 text-sky-300"
                  }`}
                >
                  {placedBlock ? placedBlock.text : "___"}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrambled Word Blocks Pool */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
          {poolBlocks.map((block) => {
            const isUsed = usedIds.has(block.blockId);
            return (
              <button
                key={block.blockId}
                type="button"
                disabled={disabled || !familyPicked || isUsed}
                onClick={() => handleAddBlock(block)}
                className={`jelly-btn px-4 sm:px-5 py-2.5 rounded-2xl font-display font-bold text-lg sm:text-xl border-2 ${
                  isUsed
                    ? "bg-slate-100 text-slate-300 border-slate-200 shadow-none"
                    : familyPicked
                    ? "bg-gradient-to-b from-white to-violet-50 text-violet-950 border-violet-300 shadow-[0_5px_0_#7c3aed] cursor-pointer"
                    : "bg-slate-100 text-slate-400 border-slate-200"
                }`}
              >
                {block.text}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
