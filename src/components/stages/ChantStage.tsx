import React, { useEffect, useState } from "react";
import { Volume2, Music, Square, Lightbulb, RotateCcw } from "lucide-react";
import {
  EXAM_CHANT_WORD_BANK,
  type ChantQuestion,
} from "../../data/questData";
import { soundFx } from "../../utils/soundFx";
import { ttsEngine } from "../../utils/ttsEngine";
import { chantSongPlayer, FULL_SONG_LINES } from "../../utils/chantSongPlayer";

interface ChantStageProps {
  question: ChantQuestion;
  disabled: boolean;
  onCorrect: (usedHint?: boolean) => void;
  onWrong: () => void;
  onUseHint: () => void;
}

export const ChantStage: React.FC<ChantStageProps> = ({
  question,
  disabled,
  onCorrect,
  onWrong,
  onUseHint,
}) => {
  const [slot1, setSlot1] = useState<string | null>(null);
  const [slot2, setSlot2] = useState<string | null>(null);
  const [activeSlot, setActiveSlot] = useState<1 | 2>(1);
  const [shakeWrong, setShakeWrong] = useState(false);
  const [songPlaying, setSongPlaying] = useState(false);
  const [songLineIndex, setSongLineIndex] = useState(-1);
  const [songWithVoice, setSongWithVoice] = useState(true);

  useEffect(() => {
    const unsubscribe = chantSongPlayer.subscribe((playing, lineIdx, withVoice) => {
      setSongPlaying(playing);
      setSongLineIndex(lineIdx);
      setSongWithVoice(withVoice);
    });
    return () => {
      unsubscribe();
      chantSongPlayer.stop();
    };
  }, []);

  useEffect(() => {
    setSlot1(null);
    setSlot2(null);
    setActiveSlot(1);
    setShakeWrong(false);
  }, [question.id]);

  const validatePair = (v1: string | null, v2: string | null, usedHintNow = false) => {
    if (!v1 || !v2) return;
    if (v1 === question.line1Answer && v2 === question.line2Answer) {
      chantSongPlayer.stop();
      ttsEngine.speak(question.ttsText, "chant");
      onCorrect(usedHintNow);
    } else {
      soundFx.playWrong();
      setShakeWrong(true);
      onWrong();
      window.setTimeout(() => setShakeWrong(false), 520);
    }
  };

  const handlePickWord = (word: string) => {
    if (disabled) return;
    soundFx.playPlace(activeSlot === 1 ? 2 : 4);

    if (activeSlot === 1) {
      const next1 = word;
      setSlot1(next1);
      if (!slot2) {
        setActiveSlot(2);
      } else {
        validatePair(next1, slot2);
      }
    } else {
      const next2 = word;
      setSlot2(next2);
      if (!slot1) {
        setActiveSlot(1);
      } else {
        validatePair(slot1, next2);
      }
    }
  };

  const handleHint = () => {
    if (disabled) return;
    onUseHint();
    soundFx.playPlace(5);
    setShakeWrong(false);

    // Fill ONLY 1 blank slot at a time
    if (slot1 !== question.line1Answer) {
      const next1 = question.line1Answer;
      setSlot1(next1);
      setActiveSlot(2);
      validatePair(next1, slot2, true);
    } else if (slot2 !== question.line2Answer) {
      const next2 = question.line2Answer;
      setSlot2(next2);
      validatePair(slot1, next2, true);
    }
  };

  const handleClear = () => {
    if (disabled) return;
    soundFx.playTap(0);
    setSlot1(null);
    setSlot2(null);
    setActiveSlot(1);
    setShakeWrong(false);
  };

  const handleToggleFullSong = () => {
    if (songPlaying) {
      soundFx.playTap(0);
      chantSongPlayer.stop();
    } else {
      chantSongPlayer.play();
    }
  };

  const currentKaraokeLine =
    songPlaying && songLineIndex >= 0 ? FULL_SONG_LINES[songLineIndex] : null;

  return (
    <div className="w-full max-w-4xl mx-auto flex-1 flex flex-col justify-center gap-3 px-2 sm:px-4 pb-3">
      <div className="bg-white/96 rounded-3xl border-4 border-emerald-200 shadow-[0_10px_25px_rgba(14,116,144,0.14)] p-4 sm:p-6 flex flex-col gap-3.5 sm:gap-4">
        {/* Audio Bar: Listen to Line + Musical Full Song Player */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                chantSongPlayer.stop();
                soundFx.playTap(2);
                ttsEngine.speak(question.ttsText, "chant");
              }}
              className="jelly-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-500 text-white font-display font-bold text-base sm:text-lg border-2 border-white shadow-[0_4px_0_#15803d]"
            >
              <Volume2 className="w-5 h-5" />
              <span>LISTEN LINE</span>
            </button>

            <button
              type="button"
              onClick={handleToggleFullSong}
              className={`jelly-btn inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl font-display font-bold text-sm sm:text-base border-2 border-white ${
                songPlaying
                  ? "bg-gradient-to-b from-rose-400 to-rose-500 text-white shadow-[0_4px_0_#be123c]"
                  : "bg-gradient-to-b from-sky-400 to-indigo-500 text-white shadow-[0_4px_0_#3730a3]"
              }`}
            >
              {songPlaying ? (
                <>
                  <Square className="w-4 h-4 fill-white" />
                  <span>STOP SONG</span>
                </>
              ) : (
                <>
                  <Music className="w-4 h-4" />
                  <span>PLAY SONG</span>
                </>
              )}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleHint}
              disabled={disabled}
              title="Uses a hint (0 points for this question)"
              className="jelly-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-300 text-amber-950 font-display font-bold text-sm border-2 border-white shadow-[0_3px_0_#b45309]"
            >
              <Lightbulb className="w-4 h-4" />
              <span>HINT</span>
              <span className="text-[10px] font-extrabold opacity-75">(0pt)</span>
            </button>
            <button
              type="button"
              onClick={handleClear}
              disabled={disabled || (!slot1 && !slot2)}
              className="jelly-btn inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 text-slate-700 font-display font-bold text-sm border-2 border-slate-200 shadow-[0_3px_0_#cbd5e1]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>CLEAR</span>
            </button>
          </div>
        </div>

        {/* Live Sing-Along Musical Karaoke Bar (visible while Full Song music plays!) */}
        {songPlaying && (
          <div className="rounded-2xl bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500 text-white px-4 py-2.5 shadow-md flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center shrink-0 animate-bounce">
                <Music className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-[10px] font-extrabold tracking-wider opacity-90">
                  {songLineIndex >= 0
                    ? `SING ALONG · ${songLineIndex + 1}/${FULL_SONG_LINES.length}`
                    : "MUSIC INTRO · GET READY!"}
                </div>
                <div className="font-display font-bold text-base sm:text-xl truncate">
                  {currentKaraokeLine
                    ? `${currentKaraokeLine.role}: ${currentKaraokeLine.text}`
                    : "Clap along with the beat!"}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => chantSongPlayer.setWithVoice(!songWithVoice)}
                className="px-2.5 py-1 rounded-xl bg-white/20 hover:bg-white/30 text-white font-display font-bold text-xs whitespace-nowrap transition-colors cursor-pointer"
                title="Switch between Music + Voice and Karaoke Music Only"
              >
                {songWithVoice ? "VOICE ON" : "MUSIC ONLY"}
              </button>
              <div className="hidden sm:flex items-center gap-1">
                {FULL_SONG_LINES.map((l) => (
                  <span
                    key={l.index}
                    className={`h-2 rounded-full transition-all ${
                      l.index === songLineIndex
                        ? "w-5 bg-amber-300"
                        : l.index < songLineIndex
                        ? "w-2 bg-white"
                        : "w-2 bg-white/35"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Chant Lyric Card with 2 Interactive Blanks */}
        <div
          className={`rounded-2xl bg-gradient-to-br from-emerald-50 to-sky-50 border-3 border-emerald-200 p-4 sm:p-6 flex flex-col gap-4 transition-transform ${
            shakeWrong ? "translate-x-2" : ""
          }`}
        >
          {/* Line 1: Question */}
          <div className="flex flex-wrap items-center gap-2 text-lg sm:text-2xl font-display font-bold text-slate-800">
            <span className="text-emerald-600 text-base sm:text-lg mr-1">Q:</span>
            <span>{question.line1Before}</span>
            <button
              type="button"
              onClick={() => {
                if (disabled) return;
                if (slot1) {
                  setSlot1(null);
                  soundFx.playTap(0);
                }
                setActiveSlot(1);
              }}
              className={`min-w-[110px] sm:min-w-[140px] px-3.5 py-1.5 rounded-xl font-display font-bold text-lg sm:text-2xl transition-all border-3 ${
                slot1
                  ? shakeWrong && slot1 !== question.line1Answer
                    ? "bg-rose-100 border-rose-500 text-rose-700"
                    : "bg-emerald-500 border-white text-white shadow-[0_3px_0_#15803d]"
                  : activeSlot === 1
                  ? "bg-white border-amber-400 text-amber-500 shadow-inner"
                  : "bg-white/80 border-dashed border-emerald-300 text-emerald-400"
              }`}
            >
              {slot1 ?? "___"}
            </button>
            <span>{question.line1After}</span>
          </div>

          {/* Line 2: Answer */}
          <div className="flex flex-wrap items-center gap-2 text-lg sm:text-2xl font-display font-bold text-slate-800">
            <span className="text-sky-600 text-base sm:text-lg mr-1">A:</span>
            <span>{question.line2Before}</span>
            <button
              type="button"
              onClick={() => {
                if (disabled) return;
                if (slot2) {
                  setSlot2(null);
                  soundFx.playTap(0);
                }
                setActiveSlot(2);
              }}
              className={`min-w-[120px] sm:min-w-[160px] px-3.5 py-1.5 rounded-xl font-display font-bold text-lg sm:text-2xl transition-all border-3 ${
                slot2
                  ? shakeWrong && slot2 !== question.line2Answer
                    ? "bg-rose-100 border-rose-500 text-rose-700"
                    : "bg-sky-500 border-white text-white shadow-[0_3px_0_#0369a1]"
                  : activeSlot === 2
                  ? "bg-white border-amber-400 text-amber-500 shadow-inner"
                  : "bg-white/80 border-dashed border-sky-300 text-sky-400"
              }`}
            >
              {slot2 ?? "___"}
            </button>
            <span>{question.line2After}</span>
          </div>
        </div>

        {/* Clickable Word Blocks */}
        <div className="flex flex-col gap-2">
          <div className="text-xs font-extrabold text-emerald-800 tracking-wide text-center">
            TAP WORDS TO FILL THE CHANT
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            {question.wordChoices.map((word) => {
              const isSelected = slot1 === word || slot2 === word;
              return (
                <button
                  key={word}
                  type="button"
                  disabled={disabled}
                  onClick={() => handlePickWord(word)}
                  className={`jelly-btn px-4 sm:px-6 py-2.5 sm:py-3 rounded-2xl font-display font-bold text-base sm:text-xl border-2 ${
                    isSelected
                      ? "bg-emerald-100 text-emerald-800 border-emerald-300 shadow-none"
                      : "bg-gradient-to-b from-white to-emerald-50 text-emerald-950 border-emerald-300 shadow-[0_5px_0_#10b981] cursor-pointer"
                  }`}
                >
                  {word}
                </button>
              );
            })}
          </div>
        </div>

        {/* Compact Full Quiz Word Bank Reference */}
        <div className="pt-2 border-t border-slate-100 text-center text-xs font-bold text-slate-500">
          Word Bank: {EXAM_CHANT_WORD_BANK.join(" · ")}
        </div>
      </div>
    </div>
  );
};
