/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Map as MapIcon, Sparkles, Star } from "lucide-react";
import {
  BUILDER_QUESTIONS,
  CAT_ROSTER,
  CHANT_QUESTIONS,
  COMIC_DIALOGUE,
  FULL_CHANT_TTS,
  FULL_COMIC_TTS,
  GRAMMAR_QUESTIONS,
  SPELLING_QUESTIONS,
  STORY_QUESTIONS,
  TOTAL_EXAM_QUESTIONS,
  ZONES,
  type CatTownItem,
  type ZoneId,
} from "./data/questData";
import { TopHud, type TeamId } from "./components/TopHud";
import { SagaMap } from "./components/SagaMap";
import { RescueStageHeader } from "./components/RescueStageHeader";
import { CatTownModal } from "./components/CatTownModal";
import { TrophyModal } from "./components/TrophyModal";
import { TeacherPennyIntroModal } from "./components/TeacherPennyIntroModal";
import { ConfettiBurst } from "./components/ConfettiBurst";
import { CatAvatar } from "./components/CatArtwork";
import { SpellingStage } from "./components/stages/SpellingStage";
import { ChantStage } from "./components/stages/ChantStage";
import { GrammarStage } from "./components/stages/GrammarStage";
import { SentenceBuilderStage } from "./components/stages/SentenceBuilderStage";
import { StoryDetectiveStage } from "./components/stages/StoryDetectiveStage";
import { soundFx } from "./utils/soundFx";
import { ttsEngine, type TTSStylePreset } from "./utils/ttsEngine";
import { chantSongPlayer } from "./utils/chantSongPlayer";

const STORAGE_KEY = "cat_rescue_english_quest_v1";
const PENNY_INTRO_SESSION_KEY = "cat_rescue_penny_intro_seen";

interface SavedProgress {
  teamAScore: number;
  teamBScore: number;
  teamAStreak: number;
  teamBStreak: number;
  activeTeam: TeamId;
  coins: number;
  rescuedCatIds: string[];
  ownedDecor: string[];
  zoneProgress: Record<ZoneId, number>;
  kingUnlocked: boolean;
}

const DEFAULT_PROGRESS: SavedProgress = {
  teamAScore: 0,
  teamBScore: 0,
  teamAStreak: 0,
  teamBStreak: 0,
  activeTeam: "A",
  coins: 30,
  rescuedCatIds: [],
  ownedDecor: [],
  zoneProgress: {
    spelling: 0,
    chant: 0,
    grammar: 0,
    builder: 0,
    story: 0,
  },
  kingUnlocked: false,
};

function loadProgress(): SavedProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      zoneProgress: {
        ...DEFAULT_PROGRESS.zoneProgress,
        ...(parsed.zoneProgress ?? {}),
      },
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

function getZoneLength(zoneId: ZoneId): number {
  switch (zoneId) {
    case "spelling":
      return SPELLING_QUESTIONS.length;
    case "chant":
      return CHANT_QUESTIONS.length;
    case "grammar":
      return GRAMMAR_QUESTIONS.length;
    case "builder":
      return BUILDER_QUESTIONS.length;
    case "story":
      return STORY_QUESTIONS.length;
  }
}

function getCatIndexFor(zoneId: ZoneId, qIndex: number): number {
  switch (zoneId) {
    case "spelling":
      return SPELLING_QUESTIONS[qIndex]?.catIndex ?? 0;
    case "chant":
      return CHANT_QUESTIONS[qIndex]?.catIndex ?? 4;
    case "grammar":
      return GRAMMAR_QUESTIONS[qIndex]?.catIndex ?? 8;
    case "builder":
      return BUILDER_QUESTIONS[qIndex]?.catIndex ?? 13;
    case "story":
      return STORY_QUESTIONS[qIndex]?.catIndex ?? 17;
  }
}

function getPrefetchPayload(
  zoneId: ZoneId,
  qIndex: number
): Array<{ text: string; preset?: TTSStylePreset }> {
  const items: Array<{ text: string; preset?: TTSStylePreset }> = [];
  const lookahead = [qIndex, qIndex + 1, qIndex + 2];

  if (zoneId === "spelling") {
    lookahead.forEach((i) => {
      const q = SPELLING_QUESTIONS[i];
      if (q) items.push({ text: q.ttsText, preset: "teacher" });
    });
  } else if (zoneId === "chant") {
    lookahead.forEach((i) => {
      const q = CHANT_QUESTIONS[i];
      if (q) items.push({ text: q.ttsText, preset: "chant" });
    });
    if (qIndex === 0) {
      items.push({ text: FULL_CHANT_TTS, preset: "chant" });
    }
  } else if (zoneId === "grammar") {
    lookahead.forEach((i) => {
      const q = GRAMMAR_QUESTIONS[i];
      if (q) {
        items.push({ text: q.ttsPrompt, preset: "teacher" });
        items.push({ text: q.ttsFull, preset: "teacher" });
      }
    });
  } else if (zoneId === "builder") {
    lookahead.forEach((i) => {
      const q = BUILDER_QUESTIONS[i];
      if (q) {
        items.push({ text: q.questionFull, preset: "teacher" });
        items.push({ text: q.answerFull, preset: "teacher" });
      }
    });
  } else if (zoneId === "story") {
    if (qIndex === 0) {
      COMIC_DIALOGUE.forEach((line) => {
        items.push({ text: line.text, preset: line.preset });
      });
      items.push({ text: FULL_COMIC_TTS, preset: "teacher" });
    }
    lookahead.forEach((i) => {
      const q = STORY_QUESTIONS[i];
      if (q) items.push({ text: q.statement, preset: "teacher" });
    });
  }

  return items;
}

export default function App() {
  const [progress, setProgress] = useState<SavedProgress>(() => loadProgress());
  const [screen, setScreen] = useState<"MAP" | "PLAYING" | "ZONE_CLEAR">("MAP");
  const [activeZone, setActiveZone] = useState<ZoneId>("spelling");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [isRescuing, setIsRescuing] = useState(false);
  const [hintUsedThisQuestion, setHintUsedThisQuestion] = useState(false);
  const [lastRewardPoints, setLastRewardPoints] = useState(100);
  const [muted, setMuted] = useState(false);
  const [catTownOpen, setCatTownOpen] = useState(false);
  const [trophyOpen, setTrophyOpen] = useState(false);
  const [pennyIntroOpen, setPennyIntroOpen] = useState(() => {
    try {
      return window.sessionStorage.getItem(PENNY_INTRO_SESSION_KEY) !== "1";
    } catch {
      return true;
    }
  });
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);

  const advanceTimerRef = useRef<number | null>(null);

  // Persist to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  // Keep audio engines synced with mute flag
  useEffect(() => {
    soundFx.setMuted(muted);
    ttsEngine.setMuted(muted);
    chantSongPlayer.setMuted(muted);
  }, [muted]);

  // Prefetch current + upcoming Gemini TTS audio, reset hint flag & stop previous audio on switch
  useEffect(() => {
    ttsEngine.stop();
    chantSongPlayer.stop();
    setHintUsedThisQuestion(false);
    if (screen === "PLAYING") {
      ttsEngine.prefetch(getPrefetchPayload(activeZone, questionIndex));
    }
    return () => {
      ttsEngine.stop();
      chantSongPlayer.stop();
    };
  }, [screen, activeZone, questionIndex]);

  // Clear pending rescue timer on unmount
  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) {
        window.clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  const clearPendingAdvance = () => {
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  };

  const activeZoneMeta = useMemo(
    () => ZONES.find((z) => z.id === activeZone) ?? ZONES[0],
    [activeZone]
  );

  const currentTargetCat = useMemo(() => {
    const idx = getCatIndexFor(activeZone, questionIndex);
    return CAT_ROSTER[idx] ?? CAT_ROSTER[0];
  }, [activeZone, questionIndex]);

  const enterZone = (zoneId: ZoneId) => {
    clearPendingAdvance();
    soundFx.playTap(3);
    ttsEngine.stop();
    setActiveZone(zoneId);
    // Resume from first uncompleted question in this zone, or 0 if replaying
    const done = progress.zoneProgress[zoneId] ?? 0;
    const total = getZoneLength(zoneId);
    setQuestionIndex(done < total ? done : 0);
    setIsRescuing(false);
    setScreen("PLAYING");
  };

  const handleStartNext = () => {
    const nextIncomplete = ZONES.find(
      (z) => (progress.zoneProgress[z.id] ?? 0) < z.totalQuestions
    );
    if (nextIncomplete) {
      enterZone(nextIncomplete.id);
    } else {
      enterZone("spelling");
    }
  };

  const handleBackToMap = () => {
    clearPendingAdvance();
    soundFx.playTap(0);
    ttsEngine.stop();
    setIsRescuing(false);
    setScreen("MAP");
  };

  const handleWrong = () => {
    setProgress((prev) => ({
      ...prev,
      teamAStreak: prev.activeTeam === "A" ? 0 : prev.teamAStreak,
      teamBStreak: prev.activeTeam === "B" ? 0 : prev.teamBStreak,
    }));
  };

  const handleCorrect = (usedHintOverride = false) => {
    if (isRescuing) return;
    setIsRescuing(true);
    soundFx.playCageBreak();

    const totalInZone = getZoneLength(activeZone);
    const nextQIndex = questionIndex + 1;
    const rescuedCat = currentTargetCat;

    // Calculate streak + score reward (using HINT gives the full answer with 0 points & no combo)
    const currentTeam = progress.activeTeam;
    const currentStreak =
      currentTeam === "A" ? progress.teamAStreak : progress.teamBStreak;
    const usedHint = hintUsedThisQuestion || usedHintOverride;
    if (usedHint) {
      setHintUsedThisQuestion(true);
    }
    const nextStreak = usedHint ? 0 : currentStreak + 1;
    const comboBonus = !usedHint && nextStreak >= 2 ? 50 * (nextStreak - 1) : 0;
    const earnedPoints = usedHint ? 0 : 100 + comboBonus;
    const earnedCoins = usedHint ? 10 : 25;
    setLastRewardPoints(earnedPoints);

    if ((!usedHint && nextStreak >= 2) || nextQIndex >= totalInZone) {
      setConfettiKey((k) => k + 1);
    }

    let newlyUnlockedKing = false;

    setProgress((prev) => {
      const nextRescued = prev.rescuedCatIds.includes(rescuedCat.id)
        ? prev.rescuedCatIds
        : [...prev.rescuedCatIds, rescuedCat.id];

      const nextZoneProgress = {
        ...prev.zoneProgress,
        [activeZone]: Math.max(prev.zoneProgress[activeZone] ?? 0, nextQIndex),
      };

      const allZonesDone = ZONES.every(
        (z) => (nextZoneProgress[z.id] ?? 0) >= z.totalQuestions
      );
      if (allZonesDone && !prev.kingUnlocked) {
        newlyUnlockedKing = true;
      }

      return {
        ...prev,
        teamAScore:
          currentTeam === "A" ? prev.teamAScore + earnedPoints : prev.teamAScore,
        teamBScore:
          currentTeam === "B" ? prev.teamBScore + earnedPoints : prev.teamBScore,
        teamAStreak: currentTeam === "A" ? nextStreak : prev.teamAStreak,
        teamBStreak: currentTeam === "B" ? nextStreak : prev.teamBStreak,
        activeTeam: currentTeam === "A" ? "B" : "A",
        coins: prev.coins + earnedCoins,
        rescuedCatIds: nextRescued,
        zoneProgress: nextZoneProgress,
        kingUnlocked: prev.kingUnlocked || allZonesDone,
      };
    });

    clearPendingAdvance();
    advanceTimerRef.current = window.setTimeout(() => {
      setIsRescuing(false);
      if (nextQIndex < totalInZone) {
        setQuestionIndex(nextQIndex);
      } else {
        soundFx.playVictory();
        setConfettiKey((k) => k + 1);
        setScreen("ZONE_CLEAR");
        if (newlyUnlockedKing) {
          setTrophyOpen(true);
        }
      }
    }, 1500);
  };

  const handleBuyCatTownItem = (item: CatTownItem): boolean => {
    if (progress.coins < item.cost) return false;
    if (item.type === "decor" && progress.ownedDecor.includes(item.id)) return false;

    setProgress((prev) => ({
      ...prev,
      coins: prev.coins - item.cost,
      ownedDecor:
        item.type === "decor" ? [...prev.ownedDecor, item.id] : prev.ownedDecor,
    }));
    return true;
  };

  const handleResetGame = () => {
    clearPendingAdvance();
    ttsEngine.stop();
    soundFx.playTap(1);
    setProgress(DEFAULT_PROGRESS);
    setScreen("MAP");
    setIsRescuing(false);
    setTrophyOpen(false);
    setResetConfirmOpen(false);
    setPennyIntroOpen(true);
  };

  const handleClosePennyIntro = () => {
    setPennyIntroOpen(false);
    try {
      window.sessionStorage.setItem(PENNY_INTRO_SESSION_KEY, "1");
    } catch {
      // Ignore storage errors
    }
  };

  const nextZoneAfterCurrent = useMemo(() => {
    const idx = ZONES.findIndex((z) => z.id === activeZone);
    return ZONES[(idx + 1) % ZONES.length];
  }, [activeZone]);

  return (
    <div className="h-[100dvh] w-full flex flex-col overflow-hidden bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-100 select-none">
      {/* Persistent Top Bar HUD */}
      <TopHud
        activeTeam={progress.activeTeam}
        onSelectTeam={(team) => {
          soundFx.playTap(team === "A" ? 2 : 4);
          setProgress((prev) => ({ ...prev, activeTeam: team }));
        }}
        teamAScore={progress.teamAScore}
        teamBScore={progress.teamBScore}
        teamAStreak={progress.teamAStreak}
        teamBStreak={progress.teamBStreak}
        coins={progress.coins}
        rescuedCatIds={progress.rescuedCatIds}
        kingUnlocked={progress.kingUnlocked}
        muted={muted}
        onToggleMute={() => {
          setMuted((m) => !m);
        }}
        onOpenCatTown={() => {
          soundFx.playCatPurr();
          setCatTownOpen(true);
        }}
        onOpenTrophy={() => {
          soundFx.playTap(4);
          setTrophyOpen(true);
        }}
        onResetRequest={() => {
          soundFx.playTap(0);
          setResetConfirmOpen(true);
        }}
      />

      {/* Screen 1: Fairytale Adventure Saga Map */}
      {screen === "MAP" && (
        <SagaMap
          zoneProgress={progress.zoneProgress}
          kingUnlocked={progress.kingUnlocked}
          onEnterZone={enterZone}
          onStartNext={handleStartNext}
          onOpenPennyGuide={() => {
            soundFx.playTap(3);
            setPennyIntroOpen(true);
          }}
        />
      )}

      {/* Screen 2: Active Quiz Stage with Live Crystal Cage Rescue */}
      {screen === "PLAYING" && (
        <main className="flex-1 min-h-0 flex flex-col overflow-y-auto">
          <RescueStageHeader
            zoneTitle={activeZoneMeta.shortTitle}
            partLabel={activeZoneMeta.partLabel}
            currentIndex={questionIndex}
            totalQuestions={activeZoneMeta.totalQuestions}
            activeTeam={progress.activeTeam}
            targetCat={currentTargetCat}
            isRescuing={isRescuing}
            lastRewardPoints={lastRewardPoints}
            hintUsed={hintUsedThisQuestion}
            rescuedCatIds={progress.rescuedCatIds}
            onBackToMap={handleBackToMap}
            onOpenCatTown={() => {
              soundFx.playCatPurr();
              setCatTownOpen(true);
            }}
          />

          {activeZone === "spelling" && SPELLING_QUESTIONS[questionIndex] && (
            <SpellingStage
              question={SPELLING_QUESTIONS[questionIndex]}
              disabled={isRescuing}
              onCorrect={handleCorrect}
              onWrong={handleWrong}
              onUseHint={() => setHintUsedThisQuestion(true)}
            />
          )}

          {activeZone === "chant" && CHANT_QUESTIONS[questionIndex] && (
            <ChantStage
              question={CHANT_QUESTIONS[questionIndex]}
              disabled={isRescuing}
              onCorrect={handleCorrect}
              onWrong={handleWrong}
              onUseHint={() => setHintUsedThisQuestion(true)}
            />
          )}

          {activeZone === "grammar" && GRAMMAR_QUESTIONS[questionIndex] && (
            <GrammarStage
              question={GRAMMAR_QUESTIONS[questionIndex]}
              disabled={isRescuing}
              onCorrect={handleCorrect}
              onWrong={handleWrong}
              onUseHint={() => setHintUsedThisQuestion(true)}
            />
          )}

          {activeZone === "builder" && BUILDER_QUESTIONS[questionIndex] && (
            <SentenceBuilderStage
              question={BUILDER_QUESTIONS[questionIndex]}
              disabled={isRescuing}
              onCorrect={handleCorrect}
              onWrong={handleWrong}
              onUseHint={() => setHintUsedThisQuestion(true)}
            />
          )}

          {activeZone === "story" && STORY_QUESTIONS[questionIndex] && (
            <StoryDetectiveStage
              question={STORY_QUESTIONS[questionIndex]}
              disabled={isRescuing}
              onCorrect={handleCorrect}
              onWrong={handleWrong}
              onUseHint={() => setHintUsedThisQuestion(true)}
            />
          )}
        </main>
      )}

      {/* Screen 3: Zone Clear Celebration Card */}
      {screen === "ZONE_CLEAR" && (
        <main className="flex-1 min-h-0 flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-lg bg-white/98 rounded-3xl border-4 border-amber-300 shadow-2xl p-6 text-center flex flex-col items-center gap-4">
            <div className="flex items-center justify-center gap-2">
              {[0, 1, 2].map((i) => (
                <Star
                  key={i}
                  className="w-10 h-10 sm:w-12 sm:h-12 fill-amber-400 text-amber-500 drop-shadow-sm"
                />
              ))}
            </div>

            <div className="flex items-center justify-center -space-x-2">
              {Array.from({ length: Math.min(4, activeZoneMeta.totalQuestions) }).map(
                (_, i) => {
                  const cat = CAT_ROSTER[getCatIndexFor(activeZone, i)];
                  return (
                    <div key={cat.id} className="animate-float-slow">
                      <CatAvatar cat={cat} size={62} mood="purr" />
                    </div>
                  );
                }
              )}
            </div>

            <div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-emerald-700">
                {activeZoneMeta.partLabel} CLEAR!
              </h2>
              <p className="text-sm sm:text-base font-bold text-slate-600 mt-1">
                All kittens in {activeZoneMeta.shortTitle} are safe in Cat Town!
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 w-full pt-1">
              <button
                type="button"
                onClick={handleBackToMap}
                className="jelly-btn flex-1 py-3 px-4 rounded-2xl bg-sky-100 text-sky-900 font-display font-bold text-base border-2 border-sky-200 shadow-[0_4px_0_#7dd3fc] inline-flex items-center justify-center gap-1.5"
              >
                <MapIcon className="w-5 h-5" />
                <span>MAP</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundFx.playCatPurr();
                  setCatTownOpen(true);
                }}
                className="jelly-btn flex-1 py-3 px-4 rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-500 text-white font-display font-bold text-base border-2 border-white shadow-[0_4px_0_#15803d] inline-flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-5 h-5" />
                <span>CAT TOWN</span>
              </button>

              <button
                type="button"
                onClick={() => enterZone(nextZoneAfterCurrent.id)}
                className="jelly-btn flex-1 py-3 px-4 rounded-2xl bg-gradient-to-b from-amber-400 to-orange-500 text-white font-display font-bold text-base border-2 border-white shadow-[0_4px_0_#c2410c] inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <span>NEXT ZONE</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </main>
      )}

      {/* Interactive Modals & Celebrations */}
      <CatTownModal
        open={catTownOpen}
        onClose={() => setCatTownOpen(false)}
        rescuedCatIds={progress.rescuedCatIds}
        kingUnlocked={progress.kingUnlocked}
        coins={progress.coins}
        ownedDecor={progress.ownedDecor}
        onBuyItem={handleBuyCatTownItem}
      />

      <TrophyModal
        open={trophyOpen}
        onClose={() => setTrophyOpen(false)}
        teamAScore={progress.teamAScore}
        teamBScore={progress.teamBScore}
        rescuedCount={progress.rescuedCatIds.length}
        kingUnlocked={progress.kingUnlocked}
        onOpenCatTown={() => setCatTownOpen(true)}
        onPlayAgain={handleResetGame}
      />

      <TeacherPennyIntroModal
        open={pennyIntroOpen}
        onClose={handleClosePennyIntro}
      />

      {/* In-app Reset Confirmation Dialog (no window.confirm) */}
      {resetConfirmOpen && (
        <div
          className="fixed inset-0 z-50 bg-sky-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Start a New Game"
        >
          <div className="w-full max-w-sm bg-white rounded-3xl border-4 border-sky-200 shadow-2xl p-5 text-center flex flex-col gap-4">
            <h3 className="font-display font-bold text-2xl text-sky-950">
              Start a New Game?
            </h3>
            <p className="text-sm font-bold text-slate-600">
              This resets Team A &amp; Team B scores, coins, and rescued cats (
              {progress.rescuedCatIds.length}/{TOTAL_EXAM_QUESTIONS}).
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="jelly-btn py-2.5 rounded-2xl bg-slate-100 text-slate-700 font-display font-bold border-2 border-slate-200 shadow-[0_3px_0_#cbd5e1]"
              >
                CANCEL
              </button>
              <button
                type="button"
                onClick={handleResetGame}
                className="jelly-btn py-2.5 rounded-2xl bg-rose-500 text-white font-display font-bold border-2 border-white shadow-[0_3px_0_#be123c]"
              >
                NEW GAME
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfettiBurst triggerKey={confettiKey} />
    </div>
  );
}
