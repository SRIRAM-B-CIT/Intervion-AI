import React, { useState, useEffect, useMemo } from "react";
import Editor from "@monaco-editor/react";
import {
  FileCode,
  Play,
  Send,
  Sparkles,
  Bot,
  Terminal,
  Clock,
  CheckCircle2,
  Loader2,
  Code2,
  Trophy,
  BookOpen,
  ArrowRight,
  RotateCcw,
  Layers,
  ListChecks,
  Briefcase,
} from "lucide-react";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import {
  PROJECT_TEMPLATES,
  resolveProjectTemplate,
  type ProjectTemplate,
} from "../data/projectTemplates";
import {
  askDevCoPilot,
  evaluateProjectWorkspace,
  type DevAgentMessage,
} from "../services/agentDevService";
import { useAppStore } from "../store/useStore";
import { useCmsStore, getActiveRoundContext } from "../store/useCmsStore";
import { useNavigate } from "react-router-dom";

type WorkspaceStage = "briefing" | "workspace";

export default function AgentProjectBuild() {
  const { currentSession, submitRound } = useAppStore();
  const { companies } = useCmsStore();
  const navigate = useNavigate();

  const { company: selectedCompany, role: activeRole, currentRound } = getActiveRoundContext(
    companies,
    currentSession,
  );

  const matchedTemplate = useMemo(
    () =>
      resolveProjectTemplate({
        templateId: currentRound?.config?.templateId,
        companyName: selectedCompany?.name,
        roundName: currentRound?.roundName,
        evaluationAreas: currentRound?.evaluationAreas,
      }),
    [
      currentRound?.config?.templateId,
      selectedCompany?.name,
      currentRound?.roundName,
      currentRound?.evaluationAreas,
    ],
  );

  const [stage, setStage] = useState<WorkspaceStage>("briefing");
  const [hasStarted, setHasStarted] = useState(false);

  const [template, setTemplate] = useState<ProjectTemplate>(matchedTemplate);
  const [files, setFiles] = useState<Record<string, string>>(matchedTemplate.starterFiles);
  const [activeFile, setActiveFile] = useState<string>(
    Object.keys(matchedTemplate.starterFiles)[0] || "index.js",
  );
  const [sidebarTab, setSidebarTab] = useState<"files" | "requirements" | "readme">("requirements");

  // Output & Execution
  const [consoleOutput, setConsoleOutput] = useState<string>(
    "Click 'Run Tests' to execute the verification suite.",
  );
  const [isRunningTests, setIsRunningTests] = useState(false);
  const [testStats, setTestStats] = useState<{
    passed: number;
    total: number;
    score: number;
  } | null>(null);

  // AI Co-Pilot State
  const [isAgentOpen, setIsAgentOpen] = useState(true);
  const [agentMessages, setAgentMessages] = useState<DevAgentMessage[]>([]);
  const [agentInput, setAgentInput] = useState("");
  const [isAgentThinking, setIsAgentThinking] = useState(false);

  // Timer & Submission
  const [timeLeft, setTimeLeft] = useState((currentRound?.duration || matchedTemplate.estimatedMinutes) * 60);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState<any>(null);

  const loadTemplate = (next: ProjectTemplate) => {
    setTemplate(next);
    setFiles({ ...next.starterFiles });
    const firstNonTest =
      Object.keys(next.starterFiles).find((f) => f !== next.testRunnerFile && f !== "index.js") ||
      Object.keys(next.starterFiles)[0];
    setActiveFile(firstNonTest);
    setTestStats(null);
    setConsoleOutput("Click 'Run Tests' to execute the verification suite.");
    setTimeLeft((currentRound?.duration || next.estimatedMinutes) * 60);
    setHasStarted(false);
    setAgentMessages([
      {
        id: "agent-welcome",
        role: "agent",
        text: `Hello! I'm your **AI Engineering Co-Pilot** for **${next.title}**${
          selectedCompany ? ` (${selectedCompany.name} — ${currentRound?.roundName || "Build Round"})` : ""
        }. Review \`Reqs\` and the \`TODO\` markers in \`${firstNonTest}\`, and ask me anytime about architecture, edge cases, or test failures.`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
  };

  useEffect(() => {
    loadTemplate(matchedTemplate);
  }, [matchedTemplate.id, currentRound?.id]);

  // Countdown starts only after candidate enters the editor workspace
  useEffect(() => {
    if (!hasStarted || evaluationResult || timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft((prev) => Math.max(0, prev - 1)), 1000);
    return () => clearInterval(timer);
  }, [hasStarted, evaluationResult, timeLeft]);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const updateFileContent = (content: string) => {
    setFiles((prev) => ({ ...prev, [activeFile]: content }));
  };

  const executeTestSuite = async (): Promise<{
    passed: number;
    total: number;
    score: number;
    logsText: string;
  }> => {
    const testCode = files[template.testRunnerFile] || files["tests.js"] || "";
    const otherFiles = { ...files };
    delete otherFiles[template.testRunnerFile];

    const logs: string[] = [];
    const customConsole = {
      log: (...args: any[]) => logs.push(args.map(String).join(" ")),
      error: (...args: any[]) => logs.push("[ERROR] " + args.map(String).join(" ")),
      warn: (...args: any[]) => logs.push("[WARN] " + args.map(String).join(" ")),
    };

    const moduleRegistry: Record<string, any> = {};
    const loadModule = (reqPath: string) => {
      const clean = reqPath.replace(/^\.\//, "").replace(/\.js$/, "");
      const key = Object.prototype.hasOwnProperty.call(otherFiles, clean + ".js")
        ? clean + ".js"
        : Object.prototype.hasOwnProperty.call(otherFiles, reqPath)
        ? reqPath
        : null;
      if (!key) return {};
      if (moduleRegistry[key]) return moduleRegistry[key];
      const mod = { exports: {} as any };
      moduleRegistry[key] = mod.exports;
      const fn = new Function("module", "exports", "require", "console", otherFiles[key]);
      fn(mod, mod.exports, loadModule, customConsole);
      moduleRegistry[key] = mod.exports;
      moduleRegistry[clean] = mod.exports;
      return mod.exports;
    };
    const makeRequire = () => loadModule;

    const testModule = { exports: {} as any };
    const testFn = new Function("module", "exports", "require", "console", testCode);
    const rawResult = testFn(testModule, testModule.exports, makeRequire(), customConsole);
    const awaitedResult =
      rawResult && typeof rawResult.then === "function" ? await rawResult : rawResult;

    const passMatches = logs.filter((l) => l.startsWith("PASS:") || l.includes("PASS:")).length;
    const failMatches = logs.filter((l) => l.startsWith("FAIL:") || l.includes("FAIL:")).length;

    const total =
      typeof awaitedResult?.total === "number"
        ? awaitedResult.total
        : passMatches + failMatches || 5;
    const passed =
      typeof awaitedResult?.passed === "number" ? awaitedResult.passed : passMatches;
    const score = total > 0 ? Math.round((passed / total) * 100) : 0;

    return {
      passed,
      total,
      score,
      logsText: logs.join("\n") || "Tests executed without stdout output.",
    };
  };

  const handleRunTests = async () => {
    setIsRunningTests(true);
    setConsoleOutput("Bundling virtual workspace and executing tests.js...");

    try {
      const res = await executeTestSuite();
      setTestStats({ passed: res.passed, total: res.total, score: res.score });
      setConsoleOutput(res.logsText);
    } catch (err: any) {
      setTestStats({ passed: 0, total: 5, score: 0 });
      setConsoleOutput(`[Execution Error]: ${err.message}\n${err.stack || ""}`);
    } finally {
      setIsRunningTests(false);
    }
  };

  const handleResetStarter = () => {
    setFiles({ ...template.starterFiles });
    setTestStats(null);
    setConsoleOutput("Workspace reset to starter scaffold. Click 'Run Tests' to verify.");
  };

  const companyContextLabel = selectedCompany
    ? `${selectedCompany.name} — ${activeRole?.roleName || selectedCompany.targetRole} (${
        currentRound?.roundName || "Agent Development Round"
      })`
    : template.roundTag;

  const handleSendAgentMessage = async (textToSend?: string) => {
    const text = (textToSend || agentInput).trim();
    if (!text || isAgentThinking) return;

    const userMsg: DevAgentMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setAgentMessages((prev) => [...prev, userMsg]);
    setAgentInput("");
    setIsAgentThinking(true);

    try {
      const reply = await askDevCoPilot({
        projectTitle: template.title,
        companyContext: companyContextLabel,
        requirementsMd: template.requirementsMd,
        readmeMd: template.readmeMd,
        currentFiles: files,
        activeFile,
        history: agentMessages,
        userPrompt: text,
      });

      const agentMsg: DevAgentMessage = {
        id: `a-${Date.now()}`,
        role: "agent",
        text: reply,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setAgentMessages((prev) => [...prev, agentMsg]);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAgentThinking(false);
    }
  };

  const handleSubmitProject = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      let currentStats = testStats;
      if (!currentStats) {
        try {
          const res = await executeTestSuite();
          currentStats = { passed: res.passed, total: res.total, score: res.score };
          setTestStats(currentStats);
          setConsoleOutput(res.logsText);
        } catch {
          currentStats = { passed: 0, total: 5, score: 0 };
        }
      }

      const evalReport = await evaluateProjectWorkspace({
        projectTitle: template.title,
        companyContext: companyContextLabel,
        requirementsMd: template.requirementsMd,
        criteria: template.evaluationCriteria,
        files,
        testPassRate: currentStats.score,
      });

      setEvaluationResult(evalReport);
    } catch (err: any) {
      console.error("Evaluation error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFinishAssessment = () => {
    if (!evaluationResult) return;
    const { overallScore, feedbackMarkdown } = evaluationResult;
    if (currentSession) {
      submitRound(overallScore, feedbackMarkdown);
      navigate("/mock-marathon");
    } else {
      navigate("/dashboard");
    }
  };

  const handleEnterWorkspace = () => {
    setHasStarted(true);
    setStage("workspace");
  };

  if (evaluationResult) {
    return (
      <div className="max-w-4xl mx-auto p-6 space-y-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white border border-zinc-200 rounded-[40px] p-8 md:p-12 shadow-xl space-y-8"
        >
          <div className="text-center space-y-3">
            <div className="w-20 h-20 rounded-3xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border-4 border-emerald-100">
              <Trophy className="w-10 h-10" />
            </div>
            <p className="text-xs uppercase tracking-widest font-black text-zinc-400">
              {companyContextLabel}
            </p>
            <h2 className="text-3xl font-black text-zinc-900">{template.title}</h2>
            <div className="flex items-center justify-center gap-3">
              <span className="text-5xl font-black text-emerald-600">
                {evaluationResult.overallScore}%
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-black uppercase">
                {evaluationResult.grade}
              </span>
            </div>
          </div>

          <div className="bg-zinc-50 rounded-3xl p-6 border border-zinc-200 prose prose-zinc max-w-none text-xs">
            <ReactMarkdown>{evaluationResult.feedbackMarkdown}</ReactMarkdown>
          </div>

          <button
            onClick={handleFinishAssessment}
            className="w-full py-4 rounded-2xl bg-zinc-900 hover:bg-zinc-800 text-white font-black text-xs uppercase tracking-widest shadow-xl transition-all"
          >
            Record Score & Return
          </button>
        </motion.div>
      </div>
    );
  }

  // PRE-EDITOR TASK INSTRUCTION BRIEFING
  if (stage === "briefing") {
    const editableFiles = Object.keys(template.starterFiles).filter(
      (f) => f !== template.testRunnerFile,
    );

    return (
      <div className="max-w-5xl mx-auto space-y-6 pb-12">
        {/* Round & PYQ Header */}
        <div className="bg-white border border-zinc-200 rounded-[32px] p-6 md:p-8 shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Agent Development Briefing
                </span>
                <span className="text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                  {template.difficulty} · {currentRound?.duration || template.estimatedMinutes} min
                </span>
                {currentRound?.cutoff && (
                  <span className="text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                    Cutoff: {currentRound.cutoff}%
                  </span>
                )}
              </div>

              <h1 className="text-2xl md:text-3xl font-black text-zinc-900 tracking-tight">
                {template.title}
              </h1>
              <p className="text-xs font-bold text-indigo-600 flex items-center gap-1.5">
                <Briefcase size={14} />
                {companyContextLabel} — {template.pyqSource}
              </p>
              <p className="text-sm text-zinc-600 leading-relaxed max-w-3xl">{template.summary}</p>
            </div>

            <button
              onClick={handleEnterWorkspace}
              className="bg-emerald-500 hover:bg-emerald-600 text-white px-7 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-emerald-500/20 inline-flex items-center justify-center gap-2 shrink-0 transition-all active:scale-95"
            >
              {hasStarted ? "Resume Editor & Co-Pilot" : "Start Task & Open Editor"}
              <ArrowRight size={16} />
            </button>
          </div>

          {/* Standalone Mode Challenge Switcher */}
          {!currentSession && (
            <div className="pt-4 border-t border-zinc-100 space-y-2.5">
              <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400 flex items-center gap-1.5">
                <Layers size={12} />
                Choose an IT Company / Product PYQ Build Task ({PROJECT_TEMPLATES.length} available)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {PROJECT_TEMPLATES.map((tpl) => {
                  const selected = tpl.id === template.id;
                  return (
                    <button
                      key={tpl.id}
                      onClick={() => loadTemplate(tpl)}
                      className={`p-3.5 rounded-2xl border text-left transition-all ${
                        selected
                          ? "bg-emerald-50/70 border-emerald-500 shadow-sm"
                          : "bg-zinc-50 border-zinc-200 hover:border-zinc-300"
                      }`}
                    >
                      <p className="text-xs font-black text-zinc-900 line-clamp-1">{tpl.title}</p>
                      <p className="text-[10px] font-bold text-zinc-500 mt-1 line-clamp-1">
                        {tpl.companyTarget}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Clear Task Instructions + Specs Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Step-by-Step Task Instructions */}
          <div className="bg-white border border-zinc-200 rounded-[28px] p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-black uppercase tracking-wider text-zinc-900 flex items-center gap-2">
              <ListChecks size={17} className="text-emerald-600" />
              Step-by-Step Task Instructions
            </h2>
            <ol className="space-y-3">
              {template.taskInstructions.map((step, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-zinc-700 leading-relaxed">
                  <span className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <div className="prose prose-sm prose-zinc max-w-none">
                    <ReactMarkdown>{step}</ReactMarkdown>
                  </div>
                </li>
              ))}
            </ol>

            <div className="pt-4 border-t border-zinc-100 space-y-2">
              <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                Workspace Files
              </p>
              <div className="flex flex-wrap gap-2">
                {editableFiles.map((f) => (
                  <span
                    key={f}
                    className="px-2.5 py-1 rounded-lg bg-zinc-100 border border-zinc-200 font-mono text-xs font-bold text-zinc-800"
                  >
                    {f} (editable)
                  </span>
                ))}
                <span className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 font-mono text-xs font-bold text-amber-800">
                  {template.testRunnerFile} (test suite)
                </span>
              </div>
            </div>
          </div>

          {/* Functional Requirements & Rubric */}
          <div className="bg-white border border-zinc-200 rounded-[28px] p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-black uppercase tracking-wider text-zinc-900 flex items-center gap-2">
              <BookOpen size={17} className="text-indigo-600" />
              API Contract & Acceptance Criteria
            </h2>
            <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-4 max-h-72 overflow-y-auto prose prose-xs prose-zinc max-w-none">
              <ReactMarkdown>{template.requirementsMd}</ReactMarkdown>
            </div>
            <div className="space-y-1.5">
              <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                Evaluation Rubric
              </p>
              <ul className="space-y-1">
                {template.evaluationCriteria.map((c, idx) => (
                  <li key={idx} className="text-xs text-zinc-600 flex items-center gap-2">
                    <CheckCircle2 size={13} className="text-emerald-500 shrink-0" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] min-h-[750px] bg-[#0f1117] text-zinc-200 rounded-3xl overflow-hidden border border-zinc-800 shadow-2xl font-sans">
      {/* Top Header */}
      <header className="h-14 bg-zinc-950 border-b border-zinc-800 px-5 flex items-center justify-between shrink-0 gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-emerald-500 text-white flex items-center justify-center font-black shrink-0">
            <Code2 size={18} />
          </div>
          <div className="min-w-0">
            <h2 className="text-xs font-black text-white tracking-tight flex items-center gap-2 truncate">
              <span className="truncate">{template.title}</span>
              <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30 uppercase shrink-0">
                Agent Dev
              </span>
            </h2>
            <p className="text-[10px] text-zinc-400 font-medium truncate">{companyContextLabel}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setStage("briefing")}
            className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-xs font-bold inline-flex items-center gap-1.5 transition-all"
          >
            <BookOpen size={13} className="text-indigo-400" />
            Task Brief
          </button>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 font-mono text-xs">
            <Clock size={13} className="text-emerald-400" />
            <span className="font-bold text-white">{formatTimer(timeLeft)}</span>
          </div>

          <button
            onClick={handleRunTests}
            disabled={isRunningTests}
            className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs inline-flex items-center gap-1.5 transition-all shadow-md shadow-emerald-600/20 disabled:opacity-50"
          >
            {isRunningTests ? <Loader2 size={13} className="animate-spin" /> : <Play size={13} />}
            Run Tests
          </button>

          <button
            onClick={() => setIsAgentOpen((p) => !p)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-all ${
              isAgentOpen
                ? "bg-zinc-800 text-emerald-300 border-emerald-500/40"
                : "bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white"
            }`}
          >
            <Bot size={13} />
            Co-Pilot
          </button>

          <button
            onClick={handleSubmitProject}
            disabled={isSubmitting}
            className="px-4 py-1.5 rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 font-black text-xs inline-flex items-center gap-1.5 transition-all disabled:opacity-50"
          >
            {isSubmitting ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
            Submit Round
          </button>
        </div>
      </header>

      {/* Main Multi-Pane Workspace */}
      <div
        className={`flex-1 grid min-h-0 divide-x divide-zinc-800 ${
          isAgentOpen ? "grid-cols-[260px_1fr_minmax(0,340px)]" : "grid-cols-[260px_1fr]"
        }`}
      >
        {/* Left Sidebar: File Tree & Specs */}
        <aside className="bg-zinc-950 flex flex-col min-h-0">
          <div className="flex border-b border-zinc-800 text-[10px] font-black uppercase tracking-wider">
            <button
              onClick={() => setSidebarTab("files")}
              className={`flex-1 py-2.5 text-center border-b-2 transition-colors ${
                sidebarTab === "files"
                  ? "border-emerald-500 text-white bg-zinc-900/50"
                  : "border-transparent text-zinc-500 hover:text-zinc-300"
              }`}
            >
              Files
            </button>
            <button
              onClick={() => setSidebarTab("requirements")}
              className={`flex-1 py-2.5 text-center border-b-2 transition-colors ${
                sidebarTab === "requirements"
                  ? "border-emerald-500 text-white bg-zinc-900/50"
                  : "border-transparent text-zinc-500 hover:text-zinc-300"
              }`}
            >
              Reqs
            </button>
            <button
              onClick={() => setSidebarTab("readme")}
              className={`flex-1 py-2.5 text-center border-b-2 transition-colors ${
                sidebarTab === "readme"
                  ? "border-emerald-500 text-white bg-zinc-900/50"
                  : "border-transparent text-zinc-500 hover:text-zinc-300"
              }`}
            >
              README
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 text-xs">
            {sidebarTab === "files" && (
              <div className="space-y-1">
                <span className="text-[9px] uppercase font-black text-zinc-600 px-2 tracking-widest">
                  Workspace Explorer
                </span>
                {Object.keys(files).map((filename) => (
                  <button
                    key={filename}
                    onClick={() => setActiveFile(filename)}
                    className={`w-full text-left px-2.5 py-2 rounded-xl flex items-center gap-2 font-mono text-xs transition-colors ${
                      activeFile === filename
                        ? "bg-zinc-800 text-emerald-400 font-bold"
                        : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
                    }`}
                  >
                    <FileCode
                      size={14}
                      className={filename.includes("test") ? "text-amber-400" : "text-emerald-400"}
                    />
                    <span className="truncate">{filename}</span>
                  </button>
                ))}
              </div>
            )}

            {sidebarTab === "requirements" && (
              <div className="prose prose-invert prose-xs max-w-none p-1">
                <ReactMarkdown>{template.requirementsMd}</ReactMarkdown>
              </div>
            )}

            {sidebarTab === "readme" && (
              <div className="prose prose-invert prose-xs max-w-none p-1">
                <ReactMarkdown>{template.readmeMd}</ReactMarkdown>
              </div>
            )}
          </div>
        </aside>

        {/* Center Panel: Editor + Bottom Terminal */}
        <main className="flex flex-col min-h-0 bg-[#1e1e1e]">
          <div className="h-9 bg-zinc-900 border-b border-zinc-800 px-4 flex items-center justify-between text-xs font-mono text-zinc-400">
            <span className="flex items-center gap-2 text-zinc-200 font-bold">
              <FileCode size={13} className="text-emerald-400" />
              {activeFile}
            </span>
            <div className="flex items-center gap-3">
              <span className="text-[10px] text-zinc-500">JavaScript (Node.js CommonJS)</span>
              <button
                onClick={handleResetStarter}
                title="Reset workspace to starter code"
                className="text-[10px] font-sans font-bold text-zinc-400 hover:text-white inline-flex items-center gap-1 px-2 py-0.5 rounded bg-zinc-800/80 border border-zinc-700"
              >
                <RotateCcw size={11} />
                Reset
              </button>
            </div>
          </div>

          <div className="flex-1 min-h-[300px]">
            <Editor
              height="100%"
              language="javascript"
              theme="vs-dark"
              value={files[activeFile] || ""}
              onChange={(val) => updateFileContent(val || "")}
              options={{
                fontSize: 13,
                minimap: { enabled: false },
                padding: { top: 16 },
                automaticLayout: true,
              }}
            />
          </div>

          {/* Bottom Terminal */}
          <div className="h-44 bg-zinc-950 border-t border-zinc-800 flex flex-col shrink-0">
            <div className="h-8 bg-zinc-900/80 px-4 border-b border-zinc-800 flex items-center justify-between text-[10px] uppercase font-black tracking-widest text-zinc-400">
              <span className="flex items-center gap-1.5">
                <Terminal size={12} className="text-emerald-400" />
                Test Output Console
              </span>
              {testStats && (
                <span
                  className={`font-mono ${
                    testStats.score === 100 ? "text-emerald-400" : "text-amber-400"
                  }`}
                >
                  Passed {testStats.passed}/{testStats.total} ({testStats.score}%)
                </span>
              )}
            </div>
            <pre className="flex-1 p-3 overflow-y-auto font-mono text-xs text-zinc-300 leading-relaxed whitespace-pre-wrap select-text">
              {consoleOutput}
            </pre>
          </div>
        </main>

        {/* Right Panel: AI Co-Pilot */}
        {isAgentOpen && (
          <aside className="bg-zinc-950 flex flex-col min-h-0">
            <div className="h-9 bg-zinc-900 border-b border-zinc-800 px-4 flex items-center justify-between text-xs">
              <span className="font-bold text-white flex items-center gap-1.5 text-xs">
                <Sparkles size={13} className="text-emerald-400" />
                Engineering Co-Pilot
              </span>
              <span className="text-[10px] text-emerald-400 font-mono uppercase font-bold">
                Online
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-xs">
              {agentMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`p-3 rounded-2xl text-xs leading-relaxed ${
                    msg.role === "agent"
                      ? "bg-zinc-900 border border-zinc-800 text-zinc-200"
                      : "bg-emerald-600 text-white ml-6 font-medium"
                  }`}
                >
                  <p className="text-[9px] font-bold text-zinc-400 mb-1 uppercase tracking-wider">
                    {msg.role === "agent" ? "Co-Pilot" : "You"}
                  </p>
                  <div className="prose prose-invert prose-xs max-w-none">
                    <ReactMarkdown>{msg.text}</ReactMarkdown>
                  </div>
                </div>
              ))}
              {isAgentThinking && (
                <div className="flex items-center gap-2 p-2.5 bg-zinc-900/60 rounded-xl text-zinc-400 text-xs">
                  <Loader2 size={12} className="animate-spin text-emerald-400" />
                  <span>Thinking...</span>
                </div>
              )}
            </div>

            <div className="px-3 py-1.5 border-t border-zinc-900 bg-zinc-950 flex gap-1 overflow-x-auto no-scrollbar">
              {template.quickPrompts.map((chip) => (
                <button
                  key={chip}
                  onClick={() => handleSendAgentMessage(chip)}
                  disabled={isAgentThinking}
                  className="px-2 py-0.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[10px] text-zinc-300 hover:text-emerald-300 whitespace-nowrap"
                >
                  {chip}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendAgentMessage();
              }}
              className="p-2.5 bg-zinc-900 border-t border-zinc-800 flex gap-2"
            >
              <input
                type="text"
                value={agentInput}
                onChange={(e) => setAgentInput(e.target.value)}
                placeholder="Ask Co-Pilot about requirements or code..."
                disabled={isAgentThinking}
                className="flex-1 bg-zinc-950 border border-zinc-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-white placeholder-zinc-500 outline-none"
              />
              <button
                type="submit"
                disabled={!agentInput.trim() || isAgentThinking}
                className="p-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 rounded-xl font-black disabled:opacity-40"
              >
                <Send size={13} />
              </button>
            </form>
          </aside>
        )}
      </div>
    </div>
  );
}
