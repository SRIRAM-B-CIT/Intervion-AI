import React, { useState, useEffect } from "react";
import Editor from "@monaco-editor/react";
import {
  Bug,
  Terminal,
  Play,
  Send,
  Sparkles,
  CheckCircle2,
  XCircle,
  Clock,
  Loader2,
  AlertCircle,
  FileCode,
  Trophy,
  HelpCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { BUGGY_PROJECTS, type BuggyProject } from "../data/buggyProjects";
import { askDebugAgent, type DevAgentMessage } from "../services/agentDevService";
import { useAppStore } from "../store/useStore";
import { useCmsStore } from "../store/useCmsStore";
import { useNavigate } from "react-router-dom";

export default function AgentDebugChallenge() {
  const { currentSession, submitRound } = useAppStore();
  const { companies } = useCmsStore();
  const navigate = useNavigate();

  const selectedCompany = companies.find((c) => c.id === currentSession?.companyId);
  const currentRound = selectedCompany?.workflow[currentSession?.currentRoundIndex || 0];

  const [project, setProject] = useState<BuggyProject>(BUGGY_PROJECTS[0]);
  const [files, setFiles] = useState<Record<string, string>>(project.files);
  const [activeFile, setActiveFile] = useState<string>("cart.js");

  // Expanded hints
  const [expandedHints, setExpandedHints] = useState<Record<string, boolean>>({});

  // Output & Execution
  const [consoleOutput, setConsoleOutput] = useState<string>("Click 'Run Tests' to see failing bug symptoms.");
  const [isRunningTests, setIsRunningTests] = useState(false);
  const [testStats, setTestStats] = useState<{ passed: number; total: number; score: number }>({
    passed: 0,
    total: 4,
    score: 0,
  });

  // AI Debug Agent State
  const [isAgentOpen, setIsAgentOpen] = useState(true);
  const [agentMessages, setAgentMessages] = useState<DevAgentMessage[]>([
    {
      id: "agent-welcome",
      role: "agent",
      text: `Welcome to the Debugging Round. We have ${project.bugs.length} failing issues in the codebase. Click **Run Tests** to see the initial errors. If you're stuck, ask me for diagnostic advice!`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [agentInput, setAgentInput] = useState("");
  const [isAgentThinking, setIsAgentThinking] = useState(false);

  // Timer & Submission
  const [timeLeft, setTimeLeft] = useState((currentRound?.duration || 30) * 60);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    // Run tests once initially so user sees the initial failures
    setTimeout(() => {
      handleRunTests();
    }, 600);
  }, []);

  // Timer
  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const updateFileContent = (content: string) => {
    setFiles((prev) => ({ ...prev, [activeFile]: content }));
  };

  const toggleHint = (bugId: string) => {
    setExpandedHints((prev) => ({ ...prev, [bugId]: !prev[bugId] }));
  };

  const handleRunTests = async () => {
    setIsRunningTests(true);
    setConsoleOutput("Executing test suite against updated code...");

    try {
      const testCode = files[project.testRunnerFile] || files["tests.js"] || "";
      const otherFiles = { ...files };
      delete otherFiles[project.testRunnerFile];

      const logs: string[] = [];
      const customConsole = {
        log: (...args: any[]) => logs.push(args.map(String).join(" ")),
        error: (...args: any[]) => logs.push("[ERROR] " + args.map(String).join(" ")),
        warn: (...args: any[]) => logs.push("[WARN] " + args.map(String).join(" ")),
      };

      const moduleRegistry: Record<string, any> = {};

      for (const [filename, code] of Object.entries(otherFiles)) {
        const cleanName = filename.replace(/\.js$/, "");
        const module = { exports: {} as any };
        const fn = new Function("module", "exports", "require", "console", code);
        const customRequire = (path: string) => {
          const reqClean = path.replace(/^\.\//, "").replace(/\.js$/, "");
          return moduleRegistry[reqClean] || moduleRegistry[path] || {};
        };
        fn(module, module.exports, customRequire, customConsole);
        moduleRegistry[cleanName] = module.exports;
        moduleRegistry[filename] = module.exports;
      }

      const testModule = { exports: {} as any };
      const customRequire = (path: string) => {
        const reqClean = path.replace(/^\.\//, "").replace(/\.js$/, "");
        return moduleRegistry[reqClean] || moduleRegistry[path] || {};
      };
      const testFn = new Function("module", "exports", "require", "console", testCode);
      testFn(testModule, testModule.exports, customRequire, customConsole);

      const passMatches = logs.filter((l) => l.includes("PASS")).length;
      const failMatches = logs.filter((l) => l.includes("FAIL")).length;
      const total = passMatches + failMatches || 4;
      const score = Math.round((passMatches / total) * 100);

      setTestStats({ passed: passMatches, total, score });
      setConsoleOutput(logs.join("\n") || "Tests finished.");
    } catch (err: any) {
      setConsoleOutput(`[Test Runner Error]: ${err.message}\n${err.stack || ""}`);
    } finally {
      setIsRunningTests(false);
    }
  };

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
      const reply = await askDebugAgent({
        projectTitle: project.title,
        currentFiles: files,
        activeFile,
        failingOutput: consoleOutput,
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

  const handleSubmitFixes = () => {
    setIsFinished(true);
  };

  const handleRecordScore = () => {
    const { score, passed, total } = testStats;
    const feedback = `### Debugging Round: ${project.title}
**Score: ${score}% (${passed}/${total} bugs resolved)**

## What You Did
- Identified and fixed ${passed} out of ${total} targeted defects in the codebase.
- Executed continuous test suite regression checks and consulted the AI Debugging Mentor.

## What Is Expected
- Verify edge cases (off-by-one boundary comparisons, null reference propagation, reference mutations, and precision truncation).
- Achieve 100% test suite pass rate without introducing side effects in dependent modules.`;

    if (currentSession) {
      submitRound(score, feedback);
      navigate("/mock-marathon");
    } else {
      navigate("/dashboard");
    }
  };

  if (isFinished) {
    return (
      <div className="max-w-3xl mx-auto p-6 space-y-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white border border-zinc-200 rounded-[40px] p-8 md:p-12 shadow-xl text-center space-y-8"
        >
          <div className="w-20 h-20 rounded-3xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border-4 border-emerald-100">
            <Trophy className="w-10 h-10" />
          </div>
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-widest font-black text-zinc-400">
              Debugging Assessment Complete
            </p>
            <h2 className="text-3xl font-black text-zinc-900">{project.title}</h2>
          </div>

          <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
            <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-100">
              <span className="text-[10px] font-black uppercase text-zinc-400">Bugs Fixed</span>
              <p className="text-2xl font-black text-emerald-600 mt-1">
                {testStats.passed}/{testStats.total}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-100">
              <span className="text-[10px] font-black uppercase text-zinc-400">Pass Rate</span>
              <p className="text-2xl font-black text-zinc-900 mt-1">{testStats.score}%</p>
            </div>
            <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-100">
              <span className="text-[10px] font-black uppercase text-zinc-400">Target</span>
              <p className="text-2xl font-black text-indigo-600 mt-1">{project.companyTarget.split("/")[0]}</p>
            </div>
          </div>

          <button
            onClick={handleRecordScore}
            className="w-full py-4 rounded-2xl bg-zinc-900 hover:bg-zinc-800 text-white font-black text-xs uppercase tracking-widest shadow-xl transition-all"
          >
            Record Score & Return to Dashboard
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] min-h-[750px] bg-[#0f1117] text-zinc-200 rounded-3xl overflow-hidden border border-zinc-800 shadow-2xl font-sans">
      {/* Top Header */}
      <header className="h-14 bg-zinc-950 border-b border-zinc-800 px-5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-rose-500 to-amber-500 text-white flex items-center justify-center font-black">
            <Bug size={18} />
          </div>
          <div>
            <h2 className="text-xs font-black text-white tracking-tight flex items-center gap-2">
              {project.title}
              <span className="text-[9px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 font-bold border border-rose-500/30 uppercase">
                Agent Debugging Round
              </span>
            </h2>
            <p className="text-[10px] text-zinc-400 font-medium">Target: {project.companyTarget}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 font-mono text-xs">
            <Clock size={13} className="text-rose-400" />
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
            className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-all ${
              isAgentOpen
                ? "bg-zinc-800 text-emerald-300 border-emerald-500/40"
                : "bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white"
            }`}
          >
            <Sparkles size={13} />
            Debug Mentor
          </button>

          <button
            onClick={handleSubmitFixes}
            className="px-4 py-1.5 rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 font-black text-xs inline-flex items-center gap-1.5 transition-all"
          >
            <Send size={13} />
            Submit Fixes
          </button>
        </div>
      </header>

      {/* Main 3-Pane Workspace */}
      <div className="flex-1 grid grid-cols-[280px_1fr_minmax(0,340px)] min-h-0 divide-x divide-zinc-800">
        {/* Left Sidebar: Bug Checklist & Files */}
        <aside className="bg-zinc-950 flex flex-col min-h-0">
          <div className="p-3 border-b border-zinc-800">
            <span className="text-[10px] uppercase font-black tracking-widest text-zinc-500">
              Files to Debug
            </span>
            <div className="mt-2 space-y-1">
              {Object.keys(files).map((filename) => (
                <button
                  key={filename}
                  onClick={() => setActiveFile(filename)}
                  className={`w-full text-left px-2.5 py-1.5 rounded-xl flex items-center gap-2 font-mono text-xs transition-colors ${
                    activeFile === filename
                      ? "bg-zinc-800 text-emerald-400 font-bold"
                      : "text-zinc-400 hover:bg-zinc-900"
                  }`}
                >
                  <FileCode size={13} className={filename.includes("test") ? "text-amber-400" : "text-rose-400"} />
                  <span className="truncate">{filename}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2.5 text-xs">
            <div className="flex items-center justify-between pb-1 border-b border-zinc-800/80">
              <span className="text-[9px] uppercase font-black text-zinc-400 tracking-wider">
                Defect Checklist ({project.bugs.length})
              </span>
              <span className="text-[10px] font-mono text-emerald-400 font-bold">
                {testStats.passed}/{testStats.total} Fixed
              </span>
            </div>

            {project.bugs.map((bug, idx) => (
              <div
                key={bug.id}
                className="p-3 rounded-2xl bg-zinc-900/70 border border-zinc-800 space-y-2 text-xs"
              >
                <div className="flex items-start justify-between gap-1.5">
                  <span className="font-bold text-zinc-200">
                    #{idx + 1} {bug.title}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400 leading-relaxed">{bug.symptom}</p>

                <button
                  onClick={() => toggleHint(bug.id)}
                  className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
                >
                  <HelpCircle size={11} />
                  {expandedHints[bug.id] ? "Hide diagnostic hint" : "Show diagnostic hint"}
                </button>

                {expandedHints[bug.id] && (
                  <p className="text-[10px] text-amber-300 bg-amber-950/30 p-2 rounded-xl border border-amber-900/40 italic">
                    {bug.hint}
                  </p>
                )}
              </div>
            ))}
          </div>
        </aside>

        {/* Center Panel: Editor + Live Console */}
        <main className="flex flex-col min-h-0 bg-[#1e1e1e]">
          <div className="h-9 bg-zinc-900 border-b border-zinc-800 px-4 flex items-center justify-between text-xs font-mono text-zinc-400">
            <span className="flex items-center gap-2 text-zinc-200 font-bold">
              <FileCode size={13} className="text-emerald-400" />
              {activeFile}
            </span>
            <span className="text-[10px] text-zinc-500">Edit and click 'Run Tests'</span>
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

          {/* Bottom Console */}
          <div className="h-44 bg-zinc-950 border-t border-zinc-800 flex flex-col shrink-0">
            <div className="h-8 bg-zinc-900/80 px-4 border-b border-zinc-800 flex items-center justify-between text-[10px] uppercase font-black tracking-widest text-zinc-400">
              <span className="flex items-center gap-1.5">
                <Terminal size={12} className="text-emerald-400" />
                Test Verification Console
              </span>
              <span className="text-xs font-mono font-bold text-emerald-400">
                {testStats.passed}/{testStats.total} Tests Passing ({testStats.score}%)
              </span>
            </div>
            <pre className="flex-1 p-3 overflow-y-auto font-mono text-xs text-zinc-300 leading-relaxed whitespace-pre-wrap select-text">
              {consoleOutput}
            </pre>
          </div>
        </main>

        {/* Right Panel: AI Debug Mentor */}
        {isAgentOpen && (
          <aside className="bg-zinc-950 flex flex-col min-h-0">
            <div className="h-9 bg-zinc-900 border-b border-zinc-800 px-4 flex items-center justify-between text-xs">
              <span className="font-bold text-white flex items-center gap-1.5 text-xs">
                <Sparkles size={13} className="text-emerald-400" />
                Debug Mentor
              </span>
              <span className="text-[10px] text-emerald-400 font-mono font-bold uppercase">Online</span>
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
                    {msg.role === "agent" ? "Mentor" : "You"}
                  </p>
                  <div className="prose prose-invert prose-xs max-w-none">
                    <ReactMarkdown>{msg.text}</ReactMarkdown>
                  </div>
                </div>
              ))}
              {isAgentThinking && (
                <div className="flex items-center gap-2 p-2.5 bg-zinc-900/60 rounded-xl text-zinc-400 text-xs">
                  <Loader2 size={12} className="animate-spin text-emerald-400" />
                  <span>Diagnosing...</span>
                </div>
              )}
            </div>

            <div className="px-3 py-1.5 border-t border-zinc-900 bg-zinc-950 flex gap-1 overflow-x-auto no-scrollbar">
              {[
                "Why is Test #1 failing?",
                "How to fix null coupon?",
                "Explain object reference mutation",
              ].map((chip) => (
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
                placeholder="Ask about a stack trace, bug or fix..."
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
