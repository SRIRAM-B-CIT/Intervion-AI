import React, { useState, useEffect } from "react";
import {
  Shapes,
  Timer,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Trophy,
  ChevronRight,
  HelpCircle,
  Sparkles,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  generatePatternSet,
  type PatternQuestion,
} from "../../data/patternBank";
import PatternRenderer from "./PatternRenderer";
import { useAppStore } from "../../store/useStore";
import { useCmsStore } from "../../store/useCmsStore";
import { useNavigate } from "react-router-dom";

interface PatternCompletionGameProps {
  onComplete?: (score: number, feedback: string) => void;
  isStandalone?: boolean;
}

type GameStage = "intro" | "playing" | "results";

const QUESTION_TIME_LIMIT = 45;

export default function PatternCompletionGame({
  onComplete,
  isStandalone = false,
}: PatternCompletionGameProps) {
  const { currentSession, submitRound } = useAppStore();
  const { companies } = useCmsStore();
  const navigate = useNavigate();

  const selectedCompany = companies.find((c) => c.id === currentSession?.companyId);
  const currentRound = selectedCompany?.workflow[currentSession?.currentRoundIndex || 0];
  const targetCount = currentRound?.config?.patternCount || 8;

  const [stage, setStage] = useState<GameStage>("intro");
  const [puzzles, setPuzzles] = useState<PatternQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME_LIMIT);

  const initSession = () => {
    setPuzzles(generatePatternSet(targetCount));
    setCurrentIdx(0);
    setUserAnswers({});
    setTimeLeft(QUESTION_TIME_LIMIT);
    setStage("intro");
  };

  useEffect(() => {
    initSession();
  }, [targetCount]);

  useEffect(() => {
    if (stage !== "playing") return;
    if (timeLeft <= 0) {
      handleSelectOption("__timeout__");
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [stage, timeLeft, currentIdx]);

  const handleSelectOption = (optionId: string) => {
    const puzzle = puzzles[currentIdx];
    if (!puzzle) return;

    setUserAnswers((prev) => ({ ...prev, [puzzle.id]: optionId }));

    if (currentIdx < puzzles.length - 1) {
      setCurrentIdx((prev) => prev + 1);
      setTimeLeft(QUESTION_TIME_LIMIT);
    } else {
      setStage("results");
    }
  };

  const calculateStats = () => {
    let correct = 0;
    puzzles.forEach((p) => {
      if (userAnswers[p.id] === p.correctOptionId) {
        correct += 1;
      }
    });
    const score = puzzles.length > 0 ? Math.round((correct / puzzles.length) * 100) : 0;

    let badge = "Foundational Pattern Logic";
    if (score >= 90) badge = "Superior Abstract Reasoning";
    else if (score >= 75) badge = "Strong Inductive Deduction";
    else if (score >= 55) badge = "Competent Analytical Thinker";

    return { correct, total: puzzles.length, score, badge };
  };

  const handleFinishRound = () => {
    const { score, correct, total, badge } = calculateStats();
    const feedback = `### Cognitive Round: Pattern Completion & Abstract Reasoning
**Score: ${score}% (${correct}/${total} puzzles solved)**

## What You Did
- Completed ${total} abstract logic puzzles across geometric rotation, Raven's 3×3 matrices, and numerical progressions.
- Achieved an accuracy rate of ${score}% (${badge}).

## What Is Expected
- Break complex multi-rule matrices down one attribute at a time (shape, color, rotation angle, fill pattern, and item count).
- Target at least 75%+ accuracy under timed conditions for top consulting and engineering cognitive screens.`;

    if (onComplete) {
      onComplete(score, feedback);
    } else if (currentSession) {
      submitRound(score, feedback);
      navigate("/mock-marathon");
    } else {
      navigate("/dashboard");
    }
  };

  const currentPuzzle = puzzles[currentIdx];
  const stats = calculateStats();

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-6 font-sans">
      {/* Header */}
      <div className="bg-white border border-zinc-200 rounded-[32px] p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
            <Shapes className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-zinc-900 tracking-tight">
                Pattern Completion & Matrix Logic
              </h2>
              <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100">
                Abstract Reasoning
              </span>
            </div>
            <p className="text-xs text-zinc-400 font-medium mt-1">
              Deduce spatial rotations, multi-rule sequences, and 3×3 matrix transformations.
            </p>
          </div>
        </div>

        {stage === "playing" && (
          <div className="flex items-center gap-3 bg-zinc-900 text-white px-5 py-2.5 rounded-2xl font-mono shadow-md border border-zinc-800 shrink-0">
            <Timer className={`w-4 h-4 ${timeLeft <= 10 ? "text-red-400 animate-pulse" : "text-emerald-400"}`} />
            <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">Timer:</span>
            <span className={`text-lg font-black ${timeLeft <= 10 ? "text-red-400" : "text-emerald-400"}`}>
              {timeLeft}s
            </span>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="bg-white border border-zinc-200 rounded-[36px] p-6 sm:p-10 shadow-sm min-h-[500px] flex flex-col justify-center">
        {/* INTRO */}
        {stage === "intro" && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-xl mx-auto text-center space-y-6 py-4"
          >
            <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-emerald-500 to-indigo-600 text-white flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/20">
              <Sparkles className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl font-black text-zinc-900 tracking-tight">
                Logical & Spatial Pattern Challenge
              </h3>
              <p className="text-sm text-zinc-500 leading-relaxed">
                You will solve <strong className="text-zinc-900">{puzzles.length} pattern puzzles</strong> combining
                numeric progressions, geometric rotations, and 3×3 visual logic matrices. You have{" "}
                <strong className="text-zinc-900">{QUESTION_TIME_LIMIT} seconds</strong> per puzzle.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-100 space-y-1">
                <span className="text-[10px] font-black uppercase text-indigo-600 tracking-wider">Rotations</span>
                <p className="text-xs font-medium text-zinc-600">Track clockwise & counter-clockwise angle shifts.</p>
              </div>
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-100 space-y-1">
                <span className="text-[10px] font-black uppercase text-emerald-600 tracking-wider">3×3 Matrices</span>
                <p className="text-xs font-medium text-zinc-600">Inspect row and column constraints simultaneously.</p>
              </div>
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-100 space-y-1">
                <span className="text-[10px] font-black uppercase text-amber-600 tracking-wider">Series</span>
                <p className="text-xs font-medium text-zinc-600">Watch for interleaved rules and compound differences.</p>
              </div>
            </div>

            <button
              onClick={() => {
                setTimeLeft(QUESTION_TIME_LIMIT);
                setStage("playing");
              }}
              className="w-full sm:w-auto px-10 py-4 bg-zinc-900 hover:bg-zinc-800 text-white font-black text-xs uppercase tracking-widest rounded-2xl shadow-xl shadow-zinc-900/10 active:scale-95 transition-all inline-flex items-center justify-center gap-2"
            >
              Start Pattern Challenge
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {/* PLAYING */}
        {stage === "playing" && currentPuzzle && (
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPuzzle.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              {/* Meta bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-4">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 font-black text-xs flex items-center justify-center border border-emerald-100">
                    {currentIdx + 1}
                  </span>
                  <span className="text-xs font-black uppercase tracking-wider text-zinc-400">
                    Puzzle {currentIdx + 1} of {puzzles.length}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-zinc-100 text-zinc-600">
                    {currentPuzzle.category}
                  </span>
                  <span
                    className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${
                      currentPuzzle.difficulty === "Easy"
                        ? "bg-emerald-50 text-emerald-600"
                        : currentPuzzle.difficulty === "Medium"
                          ? "bg-amber-50 text-amber-600"
                          : "bg-rose-50 text-rose-600"
                    }`}
                  >
                    {currentPuzzle.difficulty}
                  </span>
                </div>
              </div>

              {/* Prompt */}
              <h3 className="text-lg font-black text-zinc-900 text-center">
                {currentPuzzle.prompt}
              </h3>

              {/* Pattern Display Area */}
              {currentPuzzle.mode === "sequence" ? (
                <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 p-4 sm:p-6 bg-zinc-50 rounded-3xl border border-zinc-100">
                  {currentPuzzle.items.map((item, idx) => (
                    <React.Fragment key={idx}>
                      <div
                        className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl flex items-center justify-center border-2 transition-all ${
                          item === null
                            ? "border-dashed border-indigo-400 bg-indigo-50/70 animate-pulse"
                            : "border-zinc-200 bg-white shadow-sm"
                        }`}
                      >
                        {item === null ? (
                          <HelpCircle className="w-8 h-8 text-indigo-500" />
                        ) : (
                          <PatternRenderer item={item} compact />
                        )}
                      </div>
                      {idx < currentPuzzle.items.length - 1 && (
                        <ArrowRight className="w-4 h-4 text-zinc-300 hidden sm:block shrink-0" />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-3 sm:gap-4 max-w-sm mx-auto p-4 sm:p-5 bg-zinc-50 rounded-3xl border border-zinc-200 shadow-inner">
                  {currentPuzzle.items.map((item, idx) => (
                    <div
                      key={idx}
                      className={`aspect-square rounded-2xl flex items-center justify-center border-2 ${
                        item === null
                          ? "border-dashed border-indigo-400 bg-indigo-50/80 animate-pulse"
                          : "border-zinc-200 bg-white shadow-sm"
                      }`}
                    >
                      {item === null ? (
                        <HelpCircle className="w-9 h-9 text-indigo-500" />
                      ) : (
                        <PatternRenderer item={item} />
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Answer Options */}
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 text-center mb-4">
                  Select the missing element
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-2xl mx-auto">
                  {currentPuzzle.options.map((opt, idx) => (
                    <button
                      key={opt.id}
                      onClick={() => handleSelectOption(opt.id)}
                      className="relative p-4 sm:p-5 min-h-[104px] rounded-2xl border-2 border-zinc-200 hover:border-emerald-500 bg-white hover:bg-emerald-50/40 flex flex-col items-center justify-center transition-all active:scale-95 shadow-sm group"
                    >
                      <span className="absolute top-2 left-2.5 text-[10px] font-black text-zinc-400 group-hover:text-emerald-600">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      {opt.visual ? (
                        <PatternRenderer item={opt.visual} compact />
                      ) : (
                        <span className="text-2xl font-black text-zinc-900">{opt.label}</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        )}

        {/* RESULTS */}
        {stage === "results" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-2xl w-full mx-auto space-y-8 text-center py-4"
          >
            <div className="w-20 h-20 rounded-3xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border-4 border-emerald-100 shadow-xl shadow-emerald-500/10">
              <Trophy className="w-10 h-10" />
            </div>

            <div className="space-y-1">
              <p className="text-xs uppercase tracking-widest font-black text-zinc-400">
                Abstract Reasoning Score
              </p>
              <h3 className="text-3xl font-black text-zinc-900 tracking-tight">
                {stats.badge}
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-100">
                <span className="text-[10px] font-black uppercase text-zinc-400 tracking-wider">Score</span>
                <p className="text-3xl font-black text-emerald-600 mt-1">{stats.score}%</p>
              </div>
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-100">
                <span className="text-[10px] font-black uppercase text-zinc-400 tracking-wider">Solved</span>
                <p className="text-3xl font-black text-zinc-900 mt-1">
                  {stats.correct}/{stats.total}
                </p>
              </div>
            </div>

            {/* Detailed Rule Breakdown */}
            <div className="text-left space-y-3 pt-2">
              <h4 className="text-xs font-black uppercase tracking-wider text-zinc-400">
                Solution Rules & Explanations
              </h4>
              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {puzzles.map((puzzle, idx) => {
                  const chosenId = userAnswers[puzzle.id];
                  const isCorrect = chosenId === puzzle.correctOptionId;
                  const correctOption = puzzle.options.find((o) => o.id === puzzle.correctOptionId);

                  return (
                    <div
                      key={puzzle.id}
                      className={`p-4 rounded-2xl border text-xs flex items-start gap-3 ${
                        isCorrect ? "bg-emerald-50/70 border-emerald-200" : "bg-red-50/70 border-red-200"
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-black text-zinc-900">
                            Puzzle #{idx + 1} · {puzzle.category}
                          </span>
                          <span className="text-[10px] font-bold text-zinc-500">
                            {chosenId === "__timeout__" ? "Timed out" : isCorrect ? "Correct" : "Incorrect"}
                          </span>
                        </div>
                        <p className="text-zinc-600 leading-relaxed">{puzzle.explanation}</p>
                        {!isCorrect && correctOption?.visual && (
                          <div className="pt-1 flex items-center gap-2 text-[11px] font-bold text-zinc-700">
                            <span>Expected figure:</span>
                            <div className="p-1.5 bg-white rounded-xl border border-zinc-200 inline-flex">
                              <PatternRenderer item={correctOption.visual} compact />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
              <button
                onClick={initSession}
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 font-bold text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-all"
              >
                <RotateCcw className="w-4 h-4" />
                Practice Again
              </button>

              <button
                onClick={handleFinishRound}
                className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs uppercase tracking-widest shadow-lg shadow-emerald-500/20 active:scale-95 transition-all inline-flex items-center justify-center gap-2"
              >
                {isStandalone ? "Back to Dashboard" : "Finish & Record Score"}
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
