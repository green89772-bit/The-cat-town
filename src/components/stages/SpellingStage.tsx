import React, { useEffect, useMemo, useState } from "react";
import { Volume2, Lightbulb, RotateCcw } from "lucide-react";
import type { SpellingQuestion } from "../../data/questData";
import { soundFx } from "../../utils/soundFx";
import { ttsEngine } from "../../utils/ttsEngine";

interface SpellingStageProps {
  question: SpellingQuestion;
  disabled: boolean;
  onCorrect: (usedHint?: boolean) => void;
  onWrong: () => void;
  onUseHint: () => void;
}

interface TileItem {
  tileId: string;
  char: string;
}

export const SpellingStage: React.FC<SpellingStageProps> = ({
  question,
  disabled,
  onCorrect,
  onWrong,
  onUseHint,
}) => {
  const chars = useMemo(() => question.word.split(""), [question.word]);

  // Blank slot indices (excluding spaces and prefilled hints)
  const blankIndices = useMemo(() => {
    const preSet = new Set(question.prefilledIndices);
    const list: number[] = [];
    chars.forEach((ch, idx) => {
      if (ch !== " " && !preSet.has(idx)) {
        list.push(idx);
      }
    });
    return list;
  }, [chars, question.prefilledIndices]);

  // Deterministic scrambled letter bank: all missing letters + distractors
  const letterTiles = useMemo<TileItem[]>(() => {
    const needed = blankIndices.map((idx, i) => ({
      tileId: `need-${question.id}-${i}`,
      char: chars[idx],
    }));
    const extras = question.extraDistractors.map((ch, i) => ({
      tileId: `extra-${question.id}-${i}`,
      char: ch,
    }));
    const combined = [...needed, ...extras];
    // Deterministic shuffle seeded by question id
    const seed = question.id.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
    for (let i = combined.length - 1; i > 0; i--) {
      const j = (seed * (i + 7) + i * 13) % (i + 1);
      [combined[i], combined[j]] = [combined[j], combined[i]];
    }
    return combined;
  }, [blankIndices, chars, question.extraDistractors, question.id]);

  // Map from charIndex -> TileItem placed by student
  const [placed, setPlaced] = useState<Record<number, TileItem>>({});
  const [shakeWrong, setShakeWrong] = useState(false);

  // Reset when question changes
  useEffect(() => {
    setPlaced({});
    setShakeWrong(false);
  }, [question.id]);

  const usedTileIds = useMemo(
    () => new Set(Object.values(placed).map((t) => t.tileId)),
    [placed]
  );

  const nextEmptySlot = useMemo(
    () => blankIndices.find((idx) => !placed[idx]),
    [blankIndices, placed]
  );

  const checkCompletion = (nextPlaced: Record<number, TileItem>, usedHintNow = false) => {
    const allFilled = blankIndices.every((idx) => Boolean(nextPlaced[idx]));
    if (!allFilled) return;

    const isAllCorrect = blankIndices.every(
      (idx) => nextPlaced[idx]?.char.toLowerCase() === chars[idx].toLowerCase()
    );

    if (isAllCorrect) {
      ttsEngine.speak(`${question.article} ${question.word}!`, "teacher");
      onCorrect(usedHintNow);
    } else {
      soundFx.playWrong();
      setShakeWrong(true);
      onWrong();
      window.setTimeout(() => setShakeWrong(false), 520);
    }
  };

  const handleTileTap = (tile: TileItem) => {
    if (disabled || usedTileIds.has(tile.tileId) || nextEmptySlot === undefined) return;
    soundFx.playPlace(Object.keys(placed).length);
    const updated = { ...placed, [nextEmptySlot]: tile };
    setPlaced(updated);
    checkCompletion(updated);
  };

  const handleSlotTap = (charIdx: number) => {
    if (disabled || !placed[charIdx]) return;
    soundFx.playTap(1);
    const updated = { ...placed };
    delete updated[charIdx];
    setPlaced(updated);
  };

  const handleHint = () => {
    if (disabled) return;
    onUseHint();

    // Fill ONLY the next single empty (or incorrect) letter slot
    const targetSlot = blankIndices.find(
      (idx) => !placed[idx] || placed[idx].char.toLowerCase() !== chars[idx].toLowerCase()
    );
    if (targetSlot === undefined) return;

    const neededChar = chars[targetSlot].toLowerCase();
    const updated = { ...placed };

    let matchingTile = letterTiles.find(
      (t) => !usedTileIds.has(t.tileId) && t.char.toLowerCase() === neededChar
    );

    if (!matchingTile) {
      const wrongHolderSlot = blankIndices.find(
        (idx) =>
          idx !== targetSlot &&
          updated[idx]?.char.toLowerCase() === neededChar &&
          chars[idx].toLowerCase() !== neededChar
      );
      if (wrongHolderSlot !== undefined) {
        matchingTile = updated[wrongHolderSlot];
        delete updated[wrongHolderSlot];
      }
    }

    if (!matchingTile) {
      matchingTile = { tileId: `hint-${question.id}-${targetSlot}`, char: neededChar };
    }

    soundFx.playPlace(4);
    updated[targetSlot] = matchingTile;
    setPlaced(updated);
    setShakeWrong(false);
    checkCompletion(updated, true);
  };

  const handleClear = () => {
    if (disabled) return;
    soundFx.playTap(0);
    setPlaced({});
    setShakeWrong(false);
  };

  // Split word into separate word groups so "baseball player" wraps neatly on small phones
  const wordGroups = useMemo(() => {
    const groups: Array<Array<{ ch: string; idx: number }>> = [[]];
    chars.forEach((ch, idx) => {
      if (ch === " ") {
        groups.push([]);
      } else {
        groups[groups.length - 1].push({ ch, idx });
      }
    });
    return groups;
  }, [chars]);

  const preSet = useMemo(() => new Set(question.prefilledIndices), [question.prefilledIndices]);

  return (
    <div className="w-full max-w-4xl mx-auto flex-1 flex flex-col justify-center gap-3 sm:gap-4 px-2 sm:px-4 pb-3">
      <div className="bg-white/96 rounded-3xl border-4 border-amber-200 shadow-[0_10px_25px_rgba(14,116,144,0.14)] p-3 sm:p-5 flex flex-col gap-3 sm:gap-4">
        {/* Top Row: Storybook Illustration + Listen Prompt */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-5 items-center">
          <div className="md:col-span-5 flex justify-center">
            <div className="relative w-full max-w-[260px] sm:max-w-[300px] aspect-[4/3] rounded-2xl overflow-hidden border-4 border-amber-300 shadow-md bg-sky-50">
              <img
                src={question.image}
                alt={question.hintClue}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="md:col-span-7 flex flex-col items-center md:items-start text-center md:text-left gap-2.5">
            <div className="text-xs sm:text-sm font-extrabold text-amber-700 tracking-wide">
              TAP THE LETTERS TO SPELL THE JOB!
            </div>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
              <button
                type="button"
                onClick={() => {
                  soundFx.playTap(2);
                  ttsEngine.speak(question.ttsText, "teacher");
                }}
                className="jelly-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-b from-sky-400 to-sky-500 text-white font-display font-bold text-base sm:text-lg border-2 border-white shadow-[0_4px_0_#0369a1]"
              >
                <Volume2 className="w-5 h-5" />
                <span>LISTEN</span>
              </button>

              <button
                type="button"
                onClick={handleHint}
                disabled={disabled}
                title="Uses a hint (0 points for this question)"
                className="jelly-btn inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-400 text-amber-950 font-display font-bold text-sm sm:text-base border-2 border-white shadow-[0_4px_0_#b45309]"
              >
                <Lightbulb className="w-4 h-4" />
                <span>HINT</span>
                <span className="text-[10px] font-extrabold opacity-75">(0pt)</span>
              </button>

              <button
                type="button"
                onClick={handleClear}
                disabled={disabled || Object.keys(placed).length === 0}
                className="jelly-btn inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-slate-100 text-slate-700 font-display font-bold text-sm border-2 border-slate-200 shadow-[0_3px_0_#cbd5e1]"
              >
                <RotateCcw className="w-4 h-4" />
                <span>CLEAR</span>
              </button>
            </div>

            <p className="text-sm sm:text-base font-bold text-slate-600">
              Clue: {question.hintClue}
            </p>
          </div>
        </div>

        {/* Spelling Slots Row (with article badge + multi-word clean wrapping) */}
        <div
          className={`flex flex-wrap items-center justify-center gap-x-4 gap-y-2 py-2 px-2 rounded-2xl bg-amber-50/80 border-2 border-amber-200/80 transition-transform ${
            shakeWrong ? "translate-x-2" : ""
          }`}
        >
          {/* Context article chip */}
          <span className="font-display font-bold text-xl sm:text-2xl text-sky-700 px-2">
            {question.article}
          </span>

          {wordGroups.map((group, gIdx) => (
            <div key={gIdx} className="flex items-center gap-1 sm:gap-1.5">
              {group.map(({ ch, idx }) => {
                const isPrefilled = preSet.has(idx);
                const userTile = placed[idx];
                const isNext = nextEmptySlot === idx;
                const isWrongHighlight =
                  shakeWrong &&
                  userTile &&
                  userTile.char.toLowerCase() !== ch.toLowerCase();

                if (isPrefilled) {
                  return (
                    <div
                      key={idx}
                      className="w-9 h-11 sm:w-12 sm:h-14 rounded-xl bg-emerald-100 border-2 border-emerald-400 text-emerald-900 font-display font-bold text-xl sm:text-2xl flex items-center justify-center shadow-inner select-none"
                    >
                      {ch}
                    </div>
                  );
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSlotTap(idx)}
                    disabled={disabled || !userTile}
                    className={`w-9 h-11 sm:w-12 sm:h-14 rounded-xl font-display font-bold text-xl sm:text-2xl flex items-center justify-center transition-all ${
                      userTile
                        ? isWrongHighlight
                          ? "bg-rose-100 border-3 border-rose-500 text-rose-700 shadow-sm cursor-pointer"
                          : "bg-sky-500 border-2 border-white text-white shadow-[0_3px_0_#0369a1] cursor-pointer"
                        : isNext
                        ? "bg-white border-3 border-amber-400 text-amber-400 shadow-inner"
                        : "bg-white/80 border-2 border-dashed border-amber-300 text-transparent"
                    }`}
                  >
                    {userTile ? userTile.char : "_"}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Clickable Scrambled Letter Tiles */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 pt-1">
          {letterTiles.map((tile) => {
            const isUsed = usedTileIds.has(tile.tileId);
            return (
              <button
                key={tile.tileId}
                type="button"
                disabled={disabled || isUsed}
                onClick={() => handleTileTap(tile)}
                className={`jelly-btn w-12 h-12 sm:w-14 sm:h-14 rounded-2xl font-display font-bold text-2xl sm:text-3xl flex items-center justify-center border-2 ${
                  isUsed
                    ? "bg-slate-100 text-slate-300 border-slate-200 shadow-none scale-95"
                    : "bg-gradient-to-b from-white to-amber-50 text-sky-950 border-amber-300 shadow-[0_5px_0_#d97706] cursor-pointer"
                }`}
              >
                {tile.char}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
