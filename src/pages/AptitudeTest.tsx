"use client";

import React, { useState, useEffect } from 'react';
import {
  Brain, Clock, ChevronRight, ChevronLeft, CheckCircle2,
  AlertCircle, Loader2, Timer, Target, Info, XCircle, Trophy, Grid3x3,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCmsStore, getActiveRoundContext, AptitudeQuestion } from '../store/useCmsStore';
import { useAppStore } from '../store/useStore';
import { useNavigate, Link } from 'react-router-dom';
import { getCompanyQuestionsForRound } from '../data/companyQuestionBank';

// --- Fallback Dummy Data ---
const DUMMY_QUESTIONS: AptitudeQuestion[] = [
  { id: 'd1', qn: '1', question: 'If a train travels 60 miles in 45 minutes, what is its speed in miles per hour?', options: ['75 mph', '80 mph', '90 mph', '100 mph'], answer: '80 mph', topic: 'Mathematics' },
  { id: 'd2', qn: '2', question: 'Which number should come next in the pattern: 3, 9, 27, 81, ...?', options: ['162', '243', '216', '324'], answer: '243', topic: 'Logical Reasoning' },
  { id: 'd3', qn: '3', question: 'If all Z are Y, and some Y are X, which of the following must be true?', options: ['All Z are X', 'Some Z are X', 'Some Y are Z', 'No Z are X'], answer: 'Some Y are Z', topic: 'Syllogism' },
  { id: 'd4', qn: '4', question: 'A shirt originally costs $40. It is on sale for 20% off. What is the sale price?', options: ['$28', '$30', '$32', '$34'], answer: '$32', topic: 'Percentages' },
  { id: 'd5', qn: '5', question: 'OASIS is to SAND as ISLAND is to:', options: ['WATER', 'OCEAN', 'TREES', 'LAND'], answer: 'WATER', topic: 'Verbal Analogies' },
  { id: 'd6', qn: '6', question: 'If 5 machines take 5 minutes to make 5 widgets, how long would it take 100 machines to make 100 widgets?', options: ['5 minutes', '100 minutes', '50 minutes', '1 minute'], answer: '5 minutes', topic: 'Quantitative Logic' },
  { id: 'd7', qn: '7', question: 'What is the probability of flipping two coins and getting two heads?', options: ['1/2', '1/3', '1/4', '1/8'], answer: '1/4', topic: 'Probability' },
  { id: 'd8', qn: '8', question: 'Find the odd one out:', options: ['Apple', 'Banana', 'Carrot', 'Potato'], answer: 'Potato', topic: 'Classification' },
  { id: 'd9', qn: '9', question: 'A person starts walking north, turns right, then turns right again. Which direction are they facing?', options: ['North', 'East', 'South', 'West'], answer: 'South', topic: 'Direction Sense' },
  { id: 'd10', qn: '10', question: 'If x + y = 10 and x - y = 4, what is the value of x * y?', options: ['21', '24', '16', '25'], answer: '21', topic: 'Algebra' },
];

// ==========================================
// Groq Aptitude Question Generation
// ==========================================
const WORKING_GROQ_MODELS = [
  "qwen/qwen3.8-27b",
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
  "allam-2-7b",
];

async function callGroq(systemPrompt: string, userMessage: string): Promise<string> {
  const apiKey =
    (import.meta.env.VITE_GROQ_API_KEY as string | undefined) || "";
  if (!apiKey) throw new Error("VITE_GROQ_API_KEY is missing");

  let lastError: unknown = null;
  for (const model of WORKING_GROQ_MODELS) {
    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userMessage },
          ],
          temperature: 0.7,
          max_completion_tokens: 2048,
        }),
      });

      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`Groq API error (${response.status}) on ${model}: ${errorBody}`);
      }
      const data = await response.json();
      const content = data?.choices?.[0]?.message?.content?.trim();
      if (content) {
        return content;
      }
    } catch (err) {
      console.warn(`Aptitude model ${model} failed, trying next:`, err);
      lastError = err;
    }
  }

  throw lastError || new Error("All Groq models failed for aptitude generation");
}

async function generateAptitudeQuestions(params: {
  topics: string[];
  questionCount: number;
  companyName?: string;
  roleName?: string;
  roundName?: string;
}): Promise<AptitudeQuestion[]> {
  const { topics, questionCount, companyName, roleName, roundName } = params;

  const topicChoices = Array.isArray(topics) && topics.length > 0 ? topics : ["General"];
  const topicHint = topicChoices.join(", ");
  const bankReferences = companyName
    ? getCompanyQuestionsForRound(companyName, "aptitude", 4).map((q) => q.questionText)
    : [];
  const referenceHint = bankReferences.length > 0
    ? `\n- Company historical assessment focus examples (create original MCQs matching these styles/themes): ${bankReferences.join(" | ")}`
    : "";

  const systemPrompt =
    "You are an expert aptitude test creator. Generate ONLY valid JSON.";

  const userPrompt = `Generate ${questionCount} aptitude/technical MCQ questions tailored for${companyName ? ` ${companyName}` : ' a fresher assessment'}${roleName ? ` (${roleName})` : ''}${roundName ? ` — Stage: ${roundName}` : ''}.

Rules:
- Topics to cover (guidance): ${topicHint}${referenceHint}
- Each question must be single-correct-answer MCQ with exactly 4 options.
- Difficulty: intermediate.
- Return ONLY a JSON array of ${questionCount} items.
- Each item must match this schema exactly:
  {
    "id": "q1" | "q2" | ...,
    "qn": string ("1"..),
    "question": string,
    "options": [string, string, string, string],
    "answer": string (must equal one of the options exactly),
    "topic": string (must be EXACTLY one of the provided topics array)
  }
- Provided topics array (topic must be one of these exact strings): ${JSON.stringify(topicChoices)}
- Do NOT add explanations, markdown, or extra keys.`;

  const raw = await callGroq(systemPrompt, userPrompt);
  // Remove markdown code fences if the model adds them.
  const cleaned = raw
    .replace(/```json\s*/gi, "")
    .replace(/```\s*/gi, "")
    .trim();

  const parsed = JSON.parse(cleaned);
  if (!Array.isArray(parsed)) throw new Error("AI did not return an array");


  // Validate minimally & normalize ids
  return parsed.map((q: any, idx: number) => {
    const topic = String(q.topic ?? topics?.[idx % (topics?.length || 1)] ?? "General");
    const options = Array.isArray(q.options) ? q.options.map(String) : [];
    const answer = String(q.answer ?? "");

    if (options.length !== 4) throw new Error("Invalid options length");
    if (!options.includes(answer)) throw new Error("Answer not present in options");

    return {
      id: String(q.id ?? `ai_${idx + 1}`),
      qn: String(q.qn ?? idx + 1),
      question: String(q.question ?? ""),
      options,
      answer,
      topic,
    } as AptitudeQuestion;
  });
}

export default function AptitudeTest() {
  const { globalAptitudeBank, companies } = useCmsStore();
  const { currentSession, submitRound } = useAppStore();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState<AptitudeQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(0);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [finalScore, setFinalScore] = useState({ score: 0, correct: 0 });

  const { company: selectedCompany, role: activeRole, currentRound } = getActiveRoundContext(companies, currentSession);
  const targetCutoff = currentRound?.cutoff || 70;

  useEffect(() => {
    if (questions.length > 0) return;

    let targetCount = 10;
    let targetDuration = 15;

    if (currentSession && currentRound && currentRound.type === 'aptitude') {
      targetCount = currentRound.config?.questionCount || 10;
      targetDuration = currentRound.duration || 15;
    }

    const loadQuestions = async (): Promise<void> => {
      try {
        setQuestions([]);

        let topics: string[] = [];

        if (currentSession && currentRound && currentRound.type === "aptitude") {
          topics = currentRound.config?.topics || currentRound.evaluationAreas || [];
        }

        const generated = await generateAptitudeQuestions({
          topics,
          questionCount: targetCount,
          companyName: selectedCompany?.name,
          roleName: activeRole?.roleName || currentSession?.selectedRoleName,
          roundName: currentRound?.roundName,
        });

        setQuestions(generated);
        setTimeLeft(targetDuration * 60);
      } catch (err) {
        console.error("Groq Failed:", err);

        // fallback
        if (globalAptitudeBank.length > 0) {
          const shuffled = [...globalAptitudeBank].sort(() => Math.random() - 0.5);
          setQuestions(shuffled.slice(0, targetCount));
        } else {
          const shuffled = [...DUMMY_QUESTIONS].sort(() => Math.random() - 0.5);
          setQuestions(shuffled.slice(0, targetCount));
        }

        setTimeLeft(targetDuration * 60);
      }
    };

    loadQuestions();
  }, [currentSession?.companyId, currentSession?.selectedRoleId, currentSession?.currentRoundIndex, companies, globalAptitudeBank, questions.length]);

  // Timer Logic
  useEffect(() => {
    if (timeLeft > 0 && questions.length > 0 && !isFinished) {
      const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
      return () => clearInterval(timer);
    } else if (timeLeft === 0 && questions.length > 0 && !isSubmitting && !isFinished) {
      handleSubmit();
    }
  }, [timeLeft, questions.length, isFinished, isSubmitting]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAnswer = (questionId: string, option: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: option }));
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      let correctCount = 0;
      questions.forEach(q => {
        if (answers[q.id] === q.answer) {
          correctCount++;
        }
      });

      const score = Math.round((correctCount / questions.length) * 100);
      setFinalScore({ score, correct: correctCount });

      // Submit score to global store but NO AI feedback text
      const genericFeedback = `Aptitude Test Completed. Score: ${score}%. Passed: ${score >= targetCutoff}`;
      submitRound(score, genericFeedback);

      setIsFinished(true);
    } catch (error) {
      console.error('Aptitude submission failed:', error);
      alert('Failed to submit test. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Loading State
  if (questions.length === 0) {
    return (
      <div className="h-[400px] flex flex-col items-center justify-center space-y-4 bg-white rounded-3xl md:rounded-[40px] border border-zinc-200">
        <Loader2 className="w-12 h-12 text-emerald-500 animate-spin" />
        <p className="text-zinc-500 font-medium">Preparing your aptitude questions...</p>
      </div>
    );
  }

  // ==========================================
  // REVIEW SCORECARD VIEW (AFTER SUBMISSION)
  // ==========================================
  if (isFinished) {
    const passed = finalScore.score >= targetCutoff;

    return (
      <div className="max-w-4xl mx-auto space-y-8 p-4">
        {/* Score Header */}
        <div className="bg-white p-6 md:p-10 rounded-3xl md:rounded-[40px] border border-zinc-200 shadow-sm text-center">
          <div className={`w-24 h-24 rounded-full mx-auto flex items-center justify-center mb-6 border-4 ${passed ? 'bg-emerald-50 border-emerald-100 text-emerald-500' : 'bg-red-50 border-red-100 text-red-500'}`}>
            <Trophy size={40} />
          </div>
          <h2 className="text-4xl font-black text-zinc-900 tracking-tight mb-2">Test Completed</h2>
          <p className="text-zinc-500 font-medium mb-8">Here is the review of your answers.</p>

          <div className="flex items-center justify-center gap-6 md:p-12">
            <div className="text-center">
              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1">Final Score</p>
              <p className={`text-5xl font-black ${passed ? 'text-emerald-500' : 'text-red-500'}`}>{finalScore.score}%</p>
            </div>
            <div className="w-px h-16 bg-zinc-200" />
            <div className="text-center">
              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1">Accuracy</p>
              <p className="text-3xl font-black text-zinc-900">{finalScore.correct} <span className="text-lg text-zinc-400">/ {questions.length}</span></p>
            </div>
            <div className="w-px h-16 bg-zinc-200" />
            <div className="text-center">
              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1">Status</p>
              <p className={`text-2xl font-black uppercase tracking-widest ${passed ? 'text-emerald-500' : 'text-red-500'}`}>
                {passed ? 'Passed' : 'Failed'}
              </p>
            </div>
          </div>
        </div>

        {/* Detailed Answer Review */}
        <div className="space-y-4">
          <h3 className="text-xl font-black text-zinc-900 tracking-tight pl-2">Answer Review</h3>
          {questions.map((q, idx) => {
            const userAnswer = answers[q.id];
            const isCorrect = userAnswer === q.answer;
            const isUnanswered = !userAnswer;

            return (
              <div key={q.id} className="bg-white p-6 rounded-[24px] border border-zinc-200 shadow-sm flex gap-6">
                <div className="shrink-0 mt-1">
                  {isCorrect ? (
                    <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                      <CheckCircle2 size={20} />
                    </div>
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-red-100 text-red-600 flex items-center justify-center">
                      <XCircle size={20} />
                    </div>
                  )}
                </div>
                <div className="flex-1 space-y-4">
                  <div>
                    <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Q{idx + 1} • {q.topic}</span>
                    <p className="text-zinc-900 font-bold mt-1 leading-relaxed">{q.question}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-100">
                      <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block mb-1">Your Answer</span>
                      <span className={`text-sm font-bold ${isCorrect ? 'text-emerald-600' : isUnanswered ? 'text-zinc-400 italic' : 'text-red-600'}`}>
                        {isUnanswered ? 'Not Attempted' : userAnswer}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-100">
                      <span className="text-[10px] font-black text-emerald-600/70 uppercase tracking-widest block mb-1">Correct Answer</span>
                      <span className="text-sm font-bold text-emerald-700">{q.answer}</span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <button
          onClick={() => navigate('/mock-marathon')}
          className="w-full bg-zinc-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-zinc-800 transition-all shadow-xl active:scale-95 flex items-center justify-center gap-2"
        >
          Proceed to Next Round <ChevronRight size={18} />
        </button>
      </div>
    );
  }

  // ==========================================
  // ACTIVE TEST VIEW
  // ==========================================
  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="max-w-4xl mx-auto space-y-8 p-4">
      {/* Header Info */}
      <div className="flex items-center justify-between bg-white p-6 rounded-[32px] border border-zinc-200 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 border border-emerald-100">
            <Brain className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-zinc-900 tracking-tight">Aptitude Evaluation</h2>
            <p className="text-[10px] text-zinc-400 font-black uppercase tracking-widest mt-1">
              Question {currentQuestionIndex + 1} of {questions.length}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {!currentSession && (
            <Link
              to="/memory-grid"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold border border-indigo-200 transition-colors"
            >
              <Grid3x3 className="w-3.5 h-3.5" />
              3×3 Memory Grid
            </Link>
          )}
          <div className={`flex items-center gap-2 px-5 py-3 rounded-2xl border-2 transition-colors ${timeLeft < 60 ? 'bg-red-50 border-red-200 text-red-600 shadow-[0_0_15px_rgba(239,68,68,0.2)]' : 'bg-zinc-50 border-zinc-100 text-zinc-900'
            }`}>
            <Timer className={`w-5 h-5 ${timeLeft < 60 ? 'animate-pulse' : ''}`} />
            <span className="text-lg font-mono font-bold tracking-tighter">{formatTime(timeLeft)}</span>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-2 bg-zinc-100 rounded-full overflow-hidden shadow-inner">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          className="h-full bg-emerald-500"
        />
      </div>

      {/* Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="bg-white p-6 md:p-10 rounded-3xl md:rounded-[40px] border border-zinc-200 shadow-sm space-y-8"
        >
          <div className="space-y-4">
            <span className="px-3 py-1 bg-zinc-100 rounded-full text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
              {currentQuestion.topic}
            </span>
            <h3 className="text-2xl font-bold text-zinc-900 leading-tight">
              {currentQuestion.question}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentQuestion.options.map((option, i) => (
              <button
                key={i}
                onClick={() => handleAnswer(currentQuestion.id, option)}
                className={`p-6 rounded-3xl border-2 text-left transition-all flex items-center gap-4 group active:scale-[0.98] ${answers[currentQuestion.id] === option
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900 shadow-lg shadow-emerald-500/10'
                    : 'border-zinc-100 hover:border-emerald-200 bg-zinc-50/50 text-zinc-600 hover:bg-white'
                  }`}
              >
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 transition-colors ${answers[currentQuestion.id] === option
                    ? 'bg-emerald-500 text-white'
                    : 'bg-white border border-zinc-200 text-zinc-400 group-hover:border-emerald-200'
                  }`}>
                  {String.fromCharCode(65 + i)}
                </div>
                <span className="font-medium text-sm">{option}</span>
              </button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
          disabled={currentQuestionIndex === 0}
          className="flex items-center gap-2 px-6 py-3 rounded-2xl font-bold text-zinc-500 hover:bg-zinc-100 transition-all disabled:opacity-0"
        >
          <ChevronLeft className="w-5 h-5" />
          Previous
        </button>

        {currentQuestionIndex === questions.length - 1 ? (
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="bg-zinc-900 text-white px-10 py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-zinc-800 transition-all shadow-xl shadow-zinc-900/10 flex items-center gap-3 disabled:opacity-50 active:scale-95"
          >
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
            Finish & Submit
          </button>
        ) : (
          <button
            onClick={() => setCurrentQuestionIndex(prev => Math.min(questions.length - 1, prev + 1))}
            className="bg-emerald-500 text-white px-10 py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-500/20 flex items-center gap-2 active:scale-95"
          >
            Next Question
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Footer Info */}
      <div className="flex items-center justify-center gap-4 md:p-8 pt-4">
        <div className="flex items-center gap-2 text-[10px] font-black text-zinc-400 uppercase tracking-widest">
          <Info className="w-4 h-4 text-zinc-300" />
          Auto-saving answers
        </div>
        <div className="flex items-center gap-2 text-[10px] font-black text-zinc-400 uppercase tracking-widest">
          <Target className="w-4 h-4 text-emerald-500" />
          Target Cutoff: {targetCutoff}%
        </div>
      </div>
    </div>
  );
}
