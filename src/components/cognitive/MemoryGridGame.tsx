import React, { useState, useEffect } from "react";
import {
  Brain,
  Timer,
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  ArrowRight,
  RotateCcw,
  Trophy,
  Info,
  ChevronRight,
  Layers,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  generateRandomGrid,
  generateMemoryQuestions,
  ICON_COMPONENT_MAP,
  type PlacedGridCell,
  type MemoryQuestion,
} from "../../data/memoryGridData";
import { useAppStore } from "../../store/useStore";
import { useNavigate } from "react-router-dom";

interface MemoryGridGameProps {
  onComplete?: (score: number, feedback: string) => void;
  isStandalone?: boolean;
}

type GameStage = "intro" | "memorizing" | "recall" | "results";

const MEMORIZE_DURATION_SEC = 15;
const QUESTION_DURATION_SEC = 25;

export default function MemoryGridGame({ onComplete, isStandalone = false }: MemoryGridGameProps) {
  const { currentSession, submitRound } = useAppStore();
  const navigate = useNavigate();

  const [stage, setStage] = useState<GameStage>("intro");
  const [grid, setGrid] = useState<PlacedGridCell[]>([]);
  const [questions, setQuestions] = useState<MemoryQuestion[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(MEMORIZE_DURATION_SEC);
  const [qTimeLeft, setQTimeLeft] = useState(QUESTION_DURATION_SEC);
  const [showOriginalGrid, setShowOriginalGrid] = useState(false);

  // Initialize a fresh grid session
  const initGame = () => {
    const newGrid = generateRandomGrid();
    const newQuestions = generateMemoryQuestions(newGrid);
    setGrid(newGrid);
    setQuestions(newQuestions);
    setCurrentQIndex(0);
    setUserAnswers({});
    setTimeLeft(MEMORIZE_DURATION_SEC);
    setQTimeLeft(QUESTION_DURATION_SEC);
    setShowOriginalGrid(false);
    setStage("intro");
  };

  useEffect(() => {
    initGame();
  }, []);

  // Memorization countdown (15 seconds)
  useEffect(() => {
    if (stage !== "memorizing") return;
    if (timeLeft <= 0) {
      setStage("recall");
      setQTimeLeft(QUESTION_DURATION_SEC);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [stage, timeLeft]);

  // Per-question timer (25 seconds)
  useEffect(() => {
    if (stage !== "recall") return;
    if (qTimeLeft <= 0) {
      // Auto move to next or submit
      handleSelectOption("(Time expired)");
      return;
    }

    const qTimer = setInterval(() => {
      setQTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(qTimer);
  }, [stage, qTimeLeft, currentQIndex]);

  const startMemorization = () => {
    setTimeLeft(MEMORIZE_DURATION_SEC);
    setStage("memorizing");
  };

  const handleSelectOption = (option: string) => {
    const currentQuestion = questions[currentQIndex];
    if (!currentQuestion) return;

    setUserAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: option,
    }));

    if (currentQIndex < questions.length - 1) {
      setCurrentQIndex((prev) => prev + 1);
      setQTimeLeft(QUESTION_DURATION_SEC);
    } else {
      setStage("results");
    }
  };

  const calculateFinalStats = () => {
    let correct = 0;
    questions.forEach((q) => {
      if (userAnswers[q.id] === q.correctAnswer) {
        correct += 1;
      }
    });

    const score = questions.length > 0 ? Math.round((correct / questions.length) * 100) : 0;
    let label = "Developing Recall";
    if (score === 100) label = "Exceptional Visuospatial Memory";
    else if (score >= 80) label = "Strong Visual Working Memory";
    else if (score >= 60) label = "Average Spatial Recall";

    return { correct, total: questions.length, score, label };
  };

  const handleFinishRound = () => {
    const { score, correct, total, label } = calculateFinalStats();
    const feedback = `### Cognitive Round: 3×3 Visuospatial Memory Grid\n**Score: ${score}% (${correct}/${total} correct answers)**\n\n**Evaluation:** ${label}\n\n- Demonstrated active memorization of a 3×3 multi-attribute item matrix under a strict 15-second time window.\n- Tested on coordinate recall, color attributes, spatial adjacency, and category composition.`;

    if (onComplete) {
      onComplete(score, feedback);
    } else if (currentSession) {
      submitRound(score, feedback);
      navigate("/mock-marathon");
    } else {
      navigate("/dashboard");
    }
  };

  const stats = calculateFinalStats();
  const currentQ = questions[currentQIndex];

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-6 font-sans">
      {/* Top Header Card */}
      <div className="bg-white border border-zinc-200 rounded-[32px] p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 font-black">
            <Brain className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-zinc-900 tracking-tight">
                3×3 Visuospatial Memory Challenge
              </h2>
              <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100">
                Cognitive Aptitude
              </span>
            </div>
            <p className="text-xs text-zinc-400 font-medium mt-1">
              Used by top tech firms & consulting assessments to evaluate short-term visual working memory.
            </p>
          </div>
        </div>

        {stage === "memorizing" && (
          <div className="flex items-center gap-3 bg-zinc-950 text-white px-5 py-2.5 rounded-2xl font-mono shadow-md border border-zinc-800 shrink-0">
            <Clock className={`w-4 h-4 ${timeLeft <= 5 ? "text-red-400 animate-pulse" : "text-emerald-400"}`} />
            <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">Memorize:</span>
            <span className={`text-lg font-black ${timeLeft <= 5 ? "text-red-400" : "text-emerald-400"}`}>
              {timeLeft}s
            </span>
          </div>
        )}

        {stage === "recall" && (
          <div className="flex items-center gap-3 bg-zinc-900 text-white px-5 py-2.5 rounded-2xl font-mono shadow-md border border-zinc-800 shrink-0">
            <Timer className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">Q Timer:</span>
            <span className={`text-lg font-black ${qTimeLeft <= 7 ? "text-red-400" : "text-amber-400"}`}>
              {qTimeLeft}s
            </span>
          </div>
        )}
      </div>

      {/* Main Game Stage Area */}
      <div className="bg-white border border-zinc-200 rounded-[36px] p-6 sm:p-10 shadow-sm relative overflow-hidden min-h-[480px] flex flex-col justify-center">
        {/* STAGE 1: INTRO */}
        {stage === "intro" && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-xl mx-auto text-center space-y-6 py-4"
          >
            <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-indigo-500 to-emerald-500 text-white flex items-center justify-center mx-auto shadow-xl shadow-indigo-500/20">
              <Eye className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl font-black text-zinc-900 tracking-tight">
                Ready for the 15-Second Memory Test?
              </h3>
              <p className="text-sm text-zinc-500 leading-relaxed">
                A 3×3 grid of 9 unique icons with different categories and colors will appear. You will have exactly{" "}
                <strong className="text-zinc-900 font-bold">15 seconds</strong> to study it before it disappears.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-100 space-y-1">
                <span className="text-[10px] font-black uppercase text-indigo-600 tracking-wider">1. Position</span>
                <p className="text-xs font-medium text-zinc-600">Note which item is in which row and column.</p>
              </div>
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-100 space-y-1">
                <span className="text-[10px] font-black uppercase text-emerald-600 tracking-wider">2. Attributes</span>
                <p className="text-xs font-medium text-zinc-600">Remember card colors and object categories.</p>
              </div>
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-100 space-y-1">
                <span className="text-[10px] font-black uppercase text-amber-600 tracking-wider">3. Relations</span>
                <p className="text-xs font-medium text-zinc-600">Notice which items are adjacent to each other.</p>
              </div>
            </div>

            <button
              onClick={startMemorization}
              className="w-full sm:w-auto px-10 py-4 bg-zinc-900 hover:bg-zinc-800 text-white font-black text-xs uppercase tracking-widest rounded-2xl shadow-xl shadow-zinc-900/10 active:scale-95 transition-all inline-flex items-center justify-center gap-2"
            >
              Start 15s Memorization
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {/* STAGE 2: MEMORIZING (3x3 Grid) */}
        {stage === "memorizing" && (
          <div className="flex flex-col items-center space-y-6">
            {/* Progress bar */}
            <div className="w-full max-w-md h-2 bg-zinc-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: "100%" }}
                animate={{ width: "0%" }}
                transition={{ duration: MEMORIZE_DURATION_SEC, ease: "linear" }}
                className={`h-full ${timeLeft <= 5 ? "bg-red-500" : "bg-emerald-500"}`}
              />
            </div>

            {/* 3x3 Grid */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4 w-full max-w-md mx-auto aspect-square">
              {grid.map((cell) => {
                const IconComponent = ICON_COMPONENT_MAP[cell.item.iconName] || Brain;
                return (
                  <motion.div
                    key={cell.index}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: cell.index * 0.04 }}
                    className={`relative rounded-3xl p-4 flex flex-col items-center justify-center border-2 ${cell.item.colorBg} ${cell.item.colorBorder} shadow-sm group select-none`}
                  >
                    <span className="absolute top-2 left-2.5 text-[9px] font-black text-zinc-400/80 uppercase">
                      {cell.positionLabel.replace("Middle-", "Mid-")}
                    </span>

                    <span className="absolute top-2 right-2.5 text-[8px] font-bold px-1.5 py-0.5 rounded-full bg-white/60 text-zinc-500 border border-zinc-200/40 uppercase">
                      {cell.item.colorName}
                    </span>

                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center my-1 ${cell.item.colorText}`}>
                      <IconComponent className="w-8 h-8" />
                    </div>

                    <p className="text-xs font-black text-zinc-900 mt-1 tracking-tight text-center truncate max-w-full">
                      {cell.item.label}
                    </p>
                    <span className="text-[9px] font-semibold text-zinc-400 capitalize">
                      {cell.item.category}
                    </span>
                  </motion.div>
                );
              })}
            </div>

            <p className="text-xs text-zinc-400 font-medium text-center flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-zinc-400" />
              Focus on positions, item names, and colors. Grid disappears when timer reaches 0.
            </p>
          </div>
        )}

        {/* STAGE 3: RECALL & QUESTIONS */}
        {stage === "recall" && currentQ && (
          <motion.div
            key={currentQ.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="max-w-xl w-full mx-auto space-y-6"
          >
            {/* Header info */}
            <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 font-black text-xs flex items-center justify-center">
                  #{currentQIndex + 1}
                </span>
                <span className="text-xs font-black uppercase tracking-wider text-zinc-400">
                  Question {currentQIndex + 1} of {questions.length}
                </span>
              </div>
              <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-zinc-100 text-zinc-600 tracking-wider">
                Category: {currentQ.category}
              </span>
            </div>

            {/* Hidden Grid Teaser */}
            <div className="p-3 bg-zinc-50 border border-dashed border-zinc-200 rounded-2xl flex items-center justify-center gap-2 text-xs font-medium text-zinc-400">
              <EyeOff className="w-4 h-4 text-zinc-400" />
              <span>3×3 Grid is locked from view. Recall from memory!</span>
            </div>

            {/* Prompt */}
            <h3 className="text-lg font-black text-zinc-900 leading-snug">
              {currentQ.prompt}
            </h3>

            {/* Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {currentQ.options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectOption(option)}
                  className="p-4 rounded-2xl border-2 border-zinc-200 hover:border-emerald-500 bg-white hover:bg-emerald-50/50 text-left font-bold text-sm text-zinc-800 transition-all active:scale-[0.98] shadow-sm flex items-center justify-between group"
                >
                  <span className="truncate pr-2">{option}</span>
                  <div className="w-6 h-6 rounded-full border border-zinc-200 group-hover:border-emerald-500 group-hover:bg-emerald-500 group-hover:text-white flex items-center justify-center text-[10px] font-black text-zinc-400 transition-colors shrink-0">
                    {String.fromCharCode(65 + idx)}
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* STAGE 4: RESULTS */}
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
                Cognitive Recall Assessment
              </p>
              <h3 className="text-3xl font-black text-zinc-900 tracking-tight">
                {stats.label}
              </h3>
            </div>

            {/* Big Score Card */}
            <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-100">
                <span className="text-[10px] font-black uppercase text-zinc-400 tracking-wider">Score</span>
                <p className="text-2xl font-black text-emerald-600 mt-1">{stats.score}%</p>
              </div>
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-100">
                <span className="text-[10px] font-black uppercase text-zinc-400 tracking-wider">Accuracy</span>
                <p className="text-2xl font-black text-zinc-900 mt-1">
                  {stats.correct}/{stats.total}
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-100">
                <span className="text-[10px] font-black uppercase text-zinc-400 tracking-wider">Time Limit</span>
                <p className="text-2xl font-black text-indigo-600 mt-1">15s</p>
              </div>
            </div>

            {/* Answer breakdown review */}
            <div className="text-left space-y-3 pt-4">
              <h4 className="text-xs font-black uppercase tracking-wider text-zinc-400">
                Question Review & Analysis
              </h4>
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {questions.map((q, idx) => {
                  const isCorrect = userAnswers[q.id] === q.correctAnswer;
                  return (
                    <div
                      key={q.id}
                      className={`p-3.5 rounded-2xl border text-xs flex items-start gap-3 ${
                        isCorrect ? "bg-emerald-50/70 border-emerald-200" : "bg-red-50/70 border-red-200"
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1 space-y-1">
                        <p className="font-bold text-zinc-800">
                          #{idx + 1}: {q.prompt}
                        </p>
                        <p className="text-zinc-600 text-[11px]">
                          Your answer:{" "}
                          <span className={isCorrect ? "font-bold text-emerald-700" : "font-bold text-red-600"}>
                            {userAnswers[q.id] || "(Unanswered)"}
                          </span>
                          {!isCorrect && (
                            <span className="ml-2 text-zinc-500">
                              (Correct: <strong className="text-zinc-800">{q.correctAnswer}</strong>)
                            </span>
                          )}
                        </p>
                        <p className="text-[10px] text-zinc-500 italic">{q.explanation}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Optional Grid Unveil Toggle */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowOriginalGrid((prev) => !prev)}
                className="text-xs text-indigo-600 hover:text-indigo-700 font-bold inline-flex items-center gap-1.5 transition-colors"
              >
                <Layers className="w-3.5 h-3.5" />
                {showOriginalGrid ? "Hide original 3×3 grid" : "Unveil original 3×3 grid to verify"}
              </button>

              {showOriginalGrid && (
                <div className="mt-4 grid grid-cols-3 gap-2.5 max-w-xs mx-auto aspect-square p-3 bg-zinc-50 rounded-3xl border border-zinc-200">
                  {grid.map((cell) => {
                    const IconComponent = ICON_COMPONENT_MAP[cell.item.iconName] || Brain;
                    return (
                      <div
                        key={cell.index}
                        className={`rounded-2xl p-2 flex flex-col items-center justify-center border ${cell.item.colorBg} ${cell.item.colorBorder}`}
                      >
                        <IconComponent className={`w-5 h-5 ${cell.item.colorText}`} />
                        <span className="text-[9px] font-bold text-zinc-800 mt-1 truncate max-w-full">
                          {cell.item.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
              <button
                onClick={initGame}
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
