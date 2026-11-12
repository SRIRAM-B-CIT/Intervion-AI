import { GoogleGenAI } from "@google/genai";

const WORKING_GEMINI_MODELS = [
  "gemini-3.1-flash-lite",
  "gemini-3.5-flash-lite",
  "gemini-flash-lite-latest",
  "gemini-flash-latest",
  "gemini-3.8-flash",
];

const WORKING_GROQ_MODELS = [
  "qwen/qwen3.8-27b",
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
  "allam-2-7b",
];

function getGeminiApiKey(): string {
  return (
    (typeof process !== "undefined" && process.env?.GEMINI_API_KEY) ||
    (typeof import.meta !== "undefined" && (import.meta as any).env?.VITE_GEMINI_API_KEY) ||
    ""
  );
}

function getGroqApiKey(): string {
  return (
    (typeof import.meta !== "undefined" && (import.meta as any).env?.VITE_GROQ_API_KEY) ||
    ""
  );
}

async function callGemini(systemPrompt: string, userPrompt: string): Promise<string> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) throw new Error("Gemini key not configured");
  const ai = new GoogleGenAI({ apiKey });

  let lastError: unknown = null;
  for (const model of WORKING_GEMINI_MODELS) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        config: { systemInstruction: systemPrompt, temperature: 0.5 },
      });
      const text = response.text?.trim();
      if (text) return text;
    } catch (err) {
      console.warn(`DevAgent Gemini model ${model} failed:`, err);
      lastError = err;
    }
  }
  throw lastError || new Error("All Gemini models failed");
}

async function callGroq(
  messages: Array<{ role: "system" | "user" | "assistant"; content: string }>,
): Promise<string> {
  const apiKey = getGroqApiKey();
  if (!apiKey) throw new Error("Groq key not configured");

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
          messages,
          temperature: 0.5,
          max_completion_tokens: 800,
        }),
      });

      if (!response.ok) {
        throw new Error(`Groq ${model} status ${response.status}`);
      }
      const data = await response.json();
      const content = data?.choices?.[0]?.message?.content?.trim();
      if (content) return content;
    } catch (err) {
      console.warn(`DevAgent Groq model ${model} failed:`, err);
      lastError = err;
    }
  }
  throw lastError || new Error("All Groq models failed");
}

export interface DevAgentMessage {
  id: string;
  role: "agent" | "user";
  text: string;
  timestamp: string;
}

export async function askDevCoPilot(params: {
  projectTitle: string;
  requirementsMd: string;
  currentFiles: Record<string, string>;
  activeFile: string;
  history: DevAgentMessage[];
  userPrompt: string;
}): Promise<string> {
  const { projectTitle, requirementsMd, currentFiles, activeFile, history, userPrompt } = params;

  const fileSnippets = Object.entries(currentFiles)
    .map(([name, code]) => `=== File: ${name} ===\n${code}`)
    .join("\n\n");

  const systemPrompt = `You are an AI Development Partner & Technical Co-Pilot in a company product engineering round.
Project: ${projectTitle}

Requirements:
${requirementsMd}

Active File being edited: ${activeFile}

Candidate Workspace Files:
${fileSnippets}

ROLE & BEHAVIOR:
- Assist the candidate in fulfilling all requirements, answering architectural tradeoffs, explaining patterns, and advising on test edge cases.
- Provide clear, high-signal explanations. You may provide small explanatory snippets or architectural diagrams when asked, but encourage the candidate to complete the core logic.
- Keep responses constructive, organized, and focused on requirements.`;

  try {
    return await callGemini(systemPrompt, userPrompt);
  } catch (err) {
    console.warn("DevCoPilot Gemini failed, trying Groq:", err);
    try {
      const groqMsgs = [
        { role: "system" as const, content: systemPrompt },
        ...history.slice(-6).map((m) => ({
          role: (m.role === "agent" ? "assistant" : "user") as "assistant" | "user",
          content: m.text,
        })),
        { role: "user" as const, content: userPrompt },
      ];
      return await callGroq(groqMsgs);
    } catch (groqErr) {
      return "Make sure your module fulfills the constructor contract, updates internal state correctly, and handles boundary inputs (e.g. empty inputs or high bursts). Check the test runner to verify behavior!";
    }
  }
}

export async function askDebugAgent(params: {
  projectTitle: string;
  currentFiles: Record<string, string>;
  activeFile: string;
  failingOutput: string;
  history: DevAgentMessage[];
  userPrompt: string;
}): Promise<string> {
  const { projectTitle, currentFiles, activeFile, failingOutput, history, userPrompt } = params;

  const filesContext = Object.entries(currentFiles)
    .map(([name, code]) => `=== ${name} ===\n${code}`)
    .join("\n\n");

  const systemPrompt = `You are a Senior Debugging Mentor in an interactive interview.
Debugging Project: ${projectTitle}
Active File: ${activeFile}

Current Codebase:
${filesContext}

Test Suite Output (Failing/Passing Logs):
${failingOutput || "(No test run executed yet)"}

ROLE:
- Guide the candidate to discover and fix the root causes of the bugs.
- Do NOT just spit out the exact line-by-line solution immediately. Instead, explain the symptom, point to where state invariants are violated, or ask Socratic questions about edge cases.
- Be precise, direct, and supportive.`;

  try {
    return await callGemini(systemPrompt, userPrompt);
  } catch (err) {
    console.warn("DebugAgent Gemini failed, trying Groq:", err);
    try {
      const groqMsgs = [
        { role: "system" as const, content: systemPrompt },
        ...history.slice(-6).map((m) => ({
          role: (m.role === "agent" ? "assistant" : "user") as "assistant" | "user",
          content: m.text,
        })),
        { role: "user" as const, content: userPrompt },
      ];
      return await callGroq(groqMsgs);
    } catch (groqErr) {
      return "Look closely at the failing test case output. Trace the values passing into the calculation or async cycle. Are there comparisons like > that should be >=, or missing null checks?";
    }
  }
}

export interface ProjectEvaluationResult {
  overallScore: number;
  grade: string;
  feedbackMarkdown: string;
}

export async function evaluateProjectWorkspace(params: {
  projectTitle: string;
  requirementsMd: string;
  criteria: string[];
  files: Record<string, string>;
  testPassRate: number;
}): Promise<ProjectEvaluationResult> {
  const { projectTitle, requirementsMd, criteria, files, testPassRate } = params;

  const filesText = Object.entries(files)
    .map(([name, content]) => `--- File: ${name} ---\n${content}`)
    .join("\n\n");

  const prompt = `Evaluate the candidate's completed project files for: "${projectTitle}".

Requirements:
${requirementsMd}

Evaluation Rubric:
${criteria.join("\n- ")}

Automated Test Pass Rate: ${testPassRate}%

Final Files Submitted:
${filesText}

Provide an evaluation in standard Markdown:
## What You Built
- [Summary of implemented architecture, patterns used, and functional completeness]

## What Is Expected
- [Industry standard practices, edge cases that might still be missing, and code cleanliness improvements]

Conclude with a final score from 0 to 100 based on functional correctness, code quality, and test results.`;

  try {
    const raw = await callGemini("You are a Principal Engineering Interview Evaluator.", prompt);
    const scoreMatch = raw.match(/(\d{1,3})\s*\/\s*100|Score:\s*(\d{1,3})/i);
    const estimatedScore = scoreMatch ? parseInt(scoreMatch[1] || scoreMatch[2]) : Math.max(testPassRate, 75);
    const overallScore = Math.min(100, Math.max(0, estimatedScore));

    return {
      overallScore,
      grade: overallScore >= 90 ? "Strong Hire" : overallScore >= 75 ? "Hire" : "Needs Work",
      feedbackMarkdown: raw,
    };
  } catch (err) {
    return {
      overallScore: testPassRate,
      grade: testPassRate >= 80 ? "Pass" : "Incomplete",
      feedbackMarkdown: `## What You Built\n- Implemented project modules tested with a ${testPassRate}% automated test pass rate.\n\n## What Is Expected\n- Meet all requirements defined in requirements.md and handle high-throughput edge cases.`,
    };
  }
}
