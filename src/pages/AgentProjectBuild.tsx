import React, { useState, useEffect, useRef } from "react";
import Editor from "@monaco-editor/react";
import {
  FileCode,
  FolderTree,
  FileText,
  Play,
  Send,
  Sparkles,
  Bot,
  Terminal,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  ChevronRight,
  Plus,
  Trash2,
  Code2,
  HelpCircle,
  Trophy,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { PROJECT_TEMPLATES, type ProjectTemplate } from "../data/projectTemplates";
import {
  askDevCoPilot,
  evaluateProjectWorkspace,
  type DevAgentMessage,
} from "../services/agentDevService";
import { useAppStore } from "../store/useStore";
import { useCmsStore } from "../store/useCmsStore";
import { useNavigate } from "react-router-dom";

export default function AgentProjectBuild() {
  const { currentSession, submitRound } = useAppStore();
  const { companies } = useCmsStore();
  const navigate = useNavigate();

  const selectedCompany = companies.find((c) => c.id === currentSession?.companyId);
  const currentRound = selectedCompany?.workflow[currentSession?.currentRoundIndex || 0];

  // Pick template
  const [template, setTemplate] = useState<ProjectTemplate>(PROJECT_TEMPLATES[0]);
  const [files, setFiles] = useState<Record<string, string>>(template.starterFiles);
  const [activeFile, setActiveFile] = useState<string>("rateLimiter.js");
  const [sidebarTab, setSidebarTab] = useState<"files" | "requirements" | "readme">("files");

  // Output & Execution
  const [consoleOutput, setConsoleOutput] = useState<string>("Click 'Run Test Suite' to execute.");
  const [isRunningTests, setIsRunningTests] = useState(false);
  const [testStats, setTestStats] = useState<{ passed: number; total: number; score: number } | null>(null);

  // AI Co-Pilot State
  const [isAgentOpen, setIsAgentOpen] = useState(true);
  const [agentMessages, setAgentMessages] = useState<DevAgentMessage[]>([
    {
      id: "agent-welcome",
      role: "agent",
      text: `Hello! I'm your AI Engineering Co-Pilot for this project build round. Review the \`requirements.md\` and starter files. Feel free to ask me about architecture patterns, algorithm choices, or how to structure your implementation!`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [agentInput, setAgentInput] = useState("");
  const [isAgentThinking, setIsAgentThinking] = useState(false);

  // Timer & Submission
  const [timeLeft, setTimeLeft] = useState((currentRound?.duration || 45) * 60);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState<any>(null);

  useEffect(() => {
    // Check if company has custom template configuration or select best fit
    const chosen = PROJECT_TEMPLATES[0];
    setTemplate(chosen);
    setFiles(chosen.starterFiles);
    const initialFile = Object.keys(chosen.starterFiles)[0];
    setActiveFile(initialFile);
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

  // Safe in-browser execution runner for JavaScript modules
  const handleRunTests = async () => {
    setIsRunningTests(true);
    setConsoleOutput("Bundling virtual workspace and executing tests.js...");

    try {
      // Build an in-memory module execution harness
      const testCode = files[template.testRunnerFile] || files["tests.js"] || "";
      const otherFiles = { ...files };
      delete otherFiles[template.testRunnerFile];

      const logs: string[] = [];
      const customConsole = {
        log: (...args: any[]) => logs.push(args.map(String).join(" ")),
        error: (...args: any[]) => logs.push("[ERROR] " + args.map(String).join(" ")),
        warn: (...args: any[]) => logs.push("[WARN] " + args.map(String).join(" ")),
      };

      // Virtual CommonJS module registry
      const moduleRegistry: Record<string, any> = {};

      // Execute dependencies first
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

      // Execute tests
      const testModule = { exports: {} as any };
      const customRequire = (path: string) => {
        const reqClean = path.replace(/^\.\//, "").replace(/\.js$/, "");
        return moduleRegistry[reqClean] || moduleRegistry[path] || {};
      };
      const testFn = new Function("module", "exports", "require", "console", testCode);
      const testResult = testFn(testModule, testModule.exports, customRequire, customConsole);

      const passMatches = logs.filter((l) => l.includes("PASS")).length;
      const failMatches = logs.filter((l) => l.includes("FAIL")).length;
      const total = passMatches + failMatches || 5;
      const score = Math.round((passMatches / total) * 100);

      setTestStats({ passed: passMatches, total, score });
      setConsoleOutput(logs.join("\n") || "Tests executed without stdout output.");
    } catch (err: any) {
      setConsoleOutput(`[Execution Error]: ${err.message}\n${err.stack || ""}`);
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
      const reply = await askDevCoPilot({
        projectTitle: template.title,
        requirementsMd: template.requirementsMd,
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
      const passRate = testStats?.score ?? 80;
      const evalReport = await evaluateProjectWorkspace({
        projectTitle: template.title,
        requirementsMd: template.requirementsMd,
        criteria: template.evaluationCriteria,
        files,
        testPassRate: passRate,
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
              Agent-Based Product Round Evaluation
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

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] min-h-[750px] bg-[#0f1117] text-zinc-200 rounded-3xl overflow-hidden border border-zinc-800 shadow-2xl font-sans">
      {/* Top Header */}
      <header className="h-14 bg-zinc-950 border-b border-zinc-800 px-5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-emerald-500 text-white flex items-center justify-center font-black">
            <Code2 size={18} />
          </div>
          <div>
            <h2 className="text-xs font-black text-white tracking-tight flex items-center gap-2">
              {template.title}
              <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30 uppercase">
                Agent Development Round
              </span>
            </h2>
            <p className="text-[10px] text-zinc-400 font-medium">Target: {template.companyTarget}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 font-mono text-xs">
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
            className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-all ${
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
      <div className="flex-1 grid grid-cols-[240px_1fr_minmax(0,340px)] min-h-0 divide-x divide-zinc-800">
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
                    <FileCode size={14} className={filename.includes("test") ? "text-amber-400" : "text-emerald-400"} />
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
          {/* Active file tab */}
          <div className="h-9 bg-zinc-900 border-b border-zinc-800 px-4 flex items-center justify-between text-xs font-mono text-zinc-400">
            <span className="flex items-center gap-2 text-zinc-200 font-bold">
              <FileCode size={13} className="text-emerald-400" />
              {activeFile}
            </span>
            <span className="text-[10px] text-zinc-500">JavaScript (Node.js CommonJS)</span>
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
                <span className="text-emerald-400 font-mono">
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
              <span className="text-[10px] text-emerald-400 font-mono uppercase font-bold">Online</span>
            </div>

            {/* Conversation */}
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

            {/* Quick Chips */}
            <div className="px-3 py-1.5 border-t border-zinc-900 bg-zinc-950 flex gap-1 overflow-x-auto no-scrollbar">
              {[
                "Explain requirements",
                "Review my code",
                "How to pass tests.js?",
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

            {/* Input */}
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
