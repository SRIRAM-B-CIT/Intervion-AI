import React, { useState, useRef, useEffect } from "react";
import {
  Sparkles,
  Bot,
  Send,
  X,
  ChevronDown,
  ChevronUp,
  Loader2,
  Lightbulb,
  ShieldAlert,
  Cpu,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import type { AgentChatMessage } from "../services/codingAgentService";

interface CodingAgentPanelProps {
  isOpen: boolean;
  onClose: () => void;
  messages: AgentChatMessage[];
  isAnalyzing: boolean;
  onSendMessage: (question: string) => Promise<void>;
  problemTitle: string;
  verdict: string;
  score: number;
}

const QUICK_PROMPTS = [
  "How can I reach O(N) time?",
  "What data structure should I use?",
  "Can I solve this with O(1) space?",
  "Which edge cases might fail?",
];

export default function CodingAgentPanel({
  isOpen,
  onClose,
  messages,
  isAnalyzing,
  onSendMessage,
  problemTitle,
  verdict,
  score,
}: CodingAgentPanelProps) {
  const [inputText, setInputText] = useState("");
  const [isMinimized, setIsMinimized] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isAnalyzing, isOpen, isMinimized]);

  const handleSend = async (textToSend?: string) => {
    const question = (textToSend || inputText).trim();
    if (!question || isAnalyzing) return;
    setInputText("");
    await onSendMessage(question);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 30, scale: 0.95 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="fixed bottom-6 right-6 z-50 w-full max-w-[480px] sm:w-[480px] shadow-2xl rounded-[28px] overflow-hidden border border-emerald-500/20 bg-zinc-950 text-white flex flex-col font-sans"
        style={{ maxHeight: isMinimized ? "72px" : "85vh" }}
      >
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-zinc-900 via-zinc-900 to-emerald-950/70 border-b border-zinc-800 flex items-center justify-between select-none">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-zinc-950 font-black shadow-lg shadow-emerald-500/20">
                <Bot className="w-5 h-5 text-zinc-950" />
              </div>
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-sm tracking-tight text-white flex items-center gap-1.5">
                  AI Optimization Mentor
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                </h3>
              </div>
              <p className="text-[11px] text-zinc-400 font-medium truncate max-w-[220px]">
                {problemTitle} · <span className={score === 100 ? "text-emerald-400 font-bold" : "text-amber-400 font-bold"}>{verdict}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setIsMinimized((prev) => !prev)}
              aria-label={isMinimized ? "Expand agent" : "Minimize agent"}
              className="p-1.5 rounded-xl hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
            >
              {isMinimized ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            <button
              onClick={onClose}
              aria-label="Close optimization mentor"
              className="p-1.5 rounded-xl hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Minimized teaser */}
        {isMinimized && (
          <div
            onClick={() => setIsMinimized(false)}
            className="p-3 bg-zinc-900/90 text-xs text-zinc-300 flex items-center justify-between cursor-pointer hover:bg-zinc-850"
          >
            <span className="flex items-center gap-2 font-medium">
              <Lightbulb className="w-3.5 h-3.5 text-emerald-400" />
              Click to resume optimization coaching
            </span>
            <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">Expand</span>
          </div>
        )}

        {/* Body content */}
        {!isMinimized && (
          <>
            {/* Strict Policy Banner */}
            <div className="px-4 py-2 bg-emerald-950/40 border-b border-emerald-900/40 flex items-center gap-2 text-[11px] text-emerald-300">
              <ShieldAlert className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>
                <strong>Coaching Mode:</strong> Algorithmic advice & complexity hints only. <em>No code provided.</em>
              </span>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-[220px] max-h-[50vh] text-xs">
              {messages.length === 0 && isAnalyzing && (
                <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
                  <div className="relative">
                    <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
                    <Sparkles className="w-4 h-4 text-emerald-300 absolute -top-1 -right-1" />
                  </div>
                  <div>
                    <p className="font-bold text-zinc-200">Analyzing your code structure...</p>
                    <p className="text-[11px] text-zinc-500 mt-1">Estimating time & space complexity</p>
                  </div>
                </div>
              )}

              {messages.map((message) => {
                const isAgent = message.role === "agent";
                return (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex flex-col ${isAgent ? "items-start" : "items-end"}`}
                  >
                    <div className="flex items-center gap-1.5 mb-1 px-1">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                        {isAgent ? "Optimization Mentor" : "You"}
                      </span>
                      <span className="text-[9px] text-zinc-600">{message.timestamp}</span>
                    </div>

                    <div
                      className={`rounded-2xl p-3.5 leading-relaxed max-w-[92%] shadow-sm ${
                        isAgent
                          ? "bg-zinc-900 border border-zinc-800 text-zinc-200"
                          : "bg-emerald-600 text-white font-medium"
                      }`}
                    >
                      {isAgent ? (
                        <div className="prose prose-invert prose-xs max-w-none space-y-2 [&>h3]:text-emerald-400 [&>h3]:text-xs [&>h3]:font-black [&>h3]:uppercase [&>h3]:tracking-wider [&>h3]:mt-3 [&>h3:first-child]:mt-0 [&>ul]:list-disc [&>ul]:pl-4 [&>ul]:space-y-1 [&>p]:leading-relaxed [&>strong]:text-white [&>blockquote]:border-l-2 [&>blockquote]:border-amber-400 [&>blockquote]:pl-3 [&>blockquote]:italic [&>blockquote]:text-amber-300">
                          <ReactMarkdown>{message.content}</ReactMarkdown>
                        </div>
                      ) : (
                        <p className="whitespace-pre-wrap">{message.content}</p>
                      )}
                    </div>
                  </motion.div>
                );
              })}

              {isAnalyzing && messages.length > 0 && (
                <div className="flex items-center gap-2 p-3 bg-zinc-900/60 rounded-2xl border border-zinc-800 text-zinc-400 w-fit">
                  <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                  <span className="text-[11px] font-medium">Formulating guidance...</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Action Chips */}
            <div className="px-4 py-2 border-t border-zinc-900 bg-zinc-950/80 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              <span className="text-[9px] uppercase font-black tracking-widest text-zinc-500 shrink-0 mr-1 flex items-center gap-1">
                <Cpu className="w-3 h-3 text-emerald-500" />
                Ask:
              </span>
              {QUICK_PROMPTS.map((prompt, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => handleSend(prompt)}
                  className="px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-emerald-500/40 text-[11px] text-zinc-300 hover:text-emerald-300 whitespace-nowrap transition-colors shrink-0 disabled:opacity-40"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Input Bar */}
            <div className="p-3 bg-zinc-900 border-t border-zinc-800">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleSend();
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Ask for an optimization hint (e.g. 'Can I avoid nested loops?')"
                  disabled={isAnalyzing}
                  className="flex-1 bg-zinc-950 border border-zinc-800 focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-xs text-zinc-200 placeholder-zinc-500 outline-none transition-all disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim() || isAnalyzing}
                  aria-label="Send question to AI mentor"
                  className="p-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-md shadow-emerald-500/20 active:scale-95 shrink-0"
                >
                  {isAnalyzing ? (
                    <Loader2 className="w-4 h-4 animate-spin text-zinc-950" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </button>
              </form>
            </div>
          </>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
