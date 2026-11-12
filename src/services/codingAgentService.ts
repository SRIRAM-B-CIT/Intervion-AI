import { GoogleGenAI } from "@google/genai";
import type { CodingLanguage } from "../data/codingProblemBank";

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

export interface CodeAnalysisContext {
  problemTitle: string;
  problemStatement: string;
  constraints: string[];
  language: CodingLanguage;
  code: string;
  verdict: string;
  passed: number;
  total: number;
  score: number;
  failedCasesSummary?: string;
}

export interface AgentChatMessage {
  id: string;
  role: "agent" | "user";
  content: string;
  timestamp: string;
  verdictTag?: string;
}

const STRICT_MENTOR_SYSTEM_PROMPT = `You are a Principal Software Engineer & AI Coding Optimization Mentor inside an interactive technical interview platform.

The candidate has just submitted a coding solution. Your job is to coach them toward a cleaner, faster, and more memory-efficient solution.

STRICT NON-NEGOTIABLE RULES:
1. NEVER write, output, or reveal ANY code, code snippets, syntax, or pseudocode. Do NOT use triple-backtick code blocks (\`\`\`) or write implementation lines in any language.
2. You MAY mention algorithmic concepts, data structure names (e.g., Hash Map, Set, Two Pointers, Sliding Window, Prefix Sum, Stack, Monotonic Queue), and Big-O complexity notation (e.g., O(N), O(N log N), O(1)).
3. Guide using conceptual analysis, bottleneck diagnosis, optimization strategies, and Socratic hints so the candidate writes the optimized code themselves.
4. If the user explicitly asks you to write the code or show syntax, politely refuse and instead explain the step-by-step mental model in plain English.
5. Keep responses crisp, structured, encouraging, and easy to scan in a side panel.`;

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

/**
 * Programmatic safeguard: removes any accidental fenced code blocks
 * so the "advice only, no code" rule is guaranteed even if an LLM slips.
 */
function enforceNoCodeOutput(rawText: string): string {
  const withoutCodeFences = rawText.replace(
    /```[\s\S]*?```/g,
    "\n> *[Code snippet withheld — apply this concept directly in your editor!]*\n",
  );
  return withoutCodeFences.trim();
}

async function callGemini(systemPrompt: string, userPrompt: string): Promise<string> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) throw new Error("Gemini API key not configured");

  const ai = new GoogleGenAI({ apiKey });
  let lastError: unknown = null;

  for (const model of WORKING_GEMINI_MODELS) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.4,
        },
      });
      const text = response.text?.trim();
      if (text) return text;
    } catch (err) {
      console.warn(`CodingAgent Gemini model ${model} failed:`, err);
      lastError = err;
    }
  }

  throw lastError || new Error("All Gemini models failed");
}

async function callGroq(
  messages: Array<{ role: "system" | "user" | "assistant"; content: string }>,
): Promise<string> {
  const apiKey = getGroqApiKey();
  if (!apiKey) throw new Error("Groq API key not configured");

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
          temperature: 0.4,
          max_completion_tokens: 700,
        }),
      });

      if (!response.ok) {
        const errBody = await response.text();
        throw new Error(`Groq ${model} (${response.status}): ${errBody}`);
      }

      const data = await response.json();
      const content = data?.choices?.[0]?.message?.content?.trim();
      if (content) return content;
    } catch (err) {
      console.warn(`CodingAgent Groq model ${model} failed:`, err);
      lastError = err;
    }
  }

  throw lastError || new Error("All Groq models failed");
}

function buildContextBlock(ctx: CodeAnalysisContext): string {
  return `Problem Title: ${ctx.problemTitle}
Problem Statement: ${ctx.problemStatement}
Constraints: ${ctx.constraints.join(", ")}
Language: ${ctx.language}
Submission Verdict: ${ctx.verdict} (${ctx.passed}/${ctx.total} tests passed, ${ctx.score}%)
${ctx.failedCasesSummary ? `Failed Cases Context:\n${ctx.failedCasesSummary}\n` : ""}
Candidate's Submitted Solution (${ctx.language}):
${ctx.code}`;
}

function generateHeuristicFallback(ctx: CodeAnalysisContext): string {
  const loopMatches = ctx.code.match(/\b(for|while)\b/g) || [];
  const hasNestedLoops = loopMatches.length >= 2;
  const usesSort = /\.(sort|sorted)\b|std::sort|Arrays\.sort/.test(ctx.code);
  const allPassed = ctx.passed === ctx.total && ctx.total > 0;

  const bullets: string[] = [];

  if (!allPassed) {
    bullets.push(
      `### Diagnosis\n- Your submission passed **${ctx.passed} of ${ctx.total}** test cases (**${ctx.verdict}**). Focus first on correctness before micro-optimizing.`,
    );
    bullets.push(
      `### Edge Cases to Trace\n- Check boundary inputs from the constraints (single-element arrays, negative values, duplicate items, or values larger than array length).\n- Verify that your input parsing handles whitespace and multiple lines cleanly without off-by-one indexing.`,
    );
  } else {
    bullets.push(
      `### Complexity Review\n- Great work passing all **${ctx.total}/${ctx.total}** test cases! Let's look at how your solution scales under maximum constraints.`,
    );
  }

  if (hasNestedLoops) {
    bullets.push(
      `### Optimization Opportunity (Time Complexity)\n- Multiple loop constructs were detected, which often leads to **O(N²)** quadratic time on large inputs.\n- Ask yourself: can you replace an inner search or scan with a **Hash Map / Frequency Array** or a **Two-Pointer** pass to bring this down to **O(N)** linear time?`,
    );
  } else if (usesSort) {
    bullets.push(
      `### Optimization Opportunity (Sorting Overhead)\n- Sorting introduces an **O(N log N)** bottleneck.\n- Consider whether maintaining a small number of tracking variables (like running max/second-max) or using a **Hash Table** lets you solve this in a single **O(N)** pass without sorting.`,
    );
  } else {
    bullets.push(
      `### Space & Cleanliness Check\n- Your loop structure looks lean. Double-check whether any intermediate arrays or string copies can be replaced with **in-place index tracking** or **O(1) auxiliary variables**.\n- Ensure your algorithm stays **O(N)** time even on worst-case constraints.`,
    );
  }

  bullets.push(
    `### Next Step\n- Try refactoring one bottleneck at a time and click **Submit** again — I'll review your updated approach!`,
  );

  return bullets.join("\n\n");
}

export async function getInitialOptimizationAdvice(
  context: CodeAnalysisContext,
): Promise<string> {
  const prompt = `Review this candidate's code submission and provide conceptual optimization coaching (NO code or pseudocode).

${buildContextBlock(context)}

Format your response cleanly with these Markdown sections:
### 1. Complexity & Bottleneck
- Estimate their current Time and Space complexity and pinpoint the main bottleneck or correctness issue.

### 2. Optimization Strategy
- Recommend the optimal algorithm or data structure conceptually (explain WHY it improves efficiency without showing any code).

### 3. Actionable Next Steps
- 2–3 concise plain-English steps the candidate should try in their editor next.`;

  try {
    const raw = await callGemini(STRICT_MENTOR_SYSTEM_PROMPT, prompt);
    return enforceNoCodeOutput(raw);
  } catch (geminiErr) {
    console.warn("Gemini coding agent failed, trying Groq fallback:", geminiErr);
    try {
      const raw = await callGroq([
        { role: "system", content: STRICT_MENTOR_SYSTEM_PROMPT },
        { role: "user", content: prompt },
      ]);
      return enforceNoCodeOutput(raw);
    } catch (groqErr) {
      console.warn("Groq coding agent failed, using heuristic fallback:", groqErr);
      return generateHeuristicFallback(context);
    }
  }
}

export async function askCodingAgentFollowUp(
  context: CodeAnalysisContext,
  history: AgentChatMessage[],
  userQuestion: string,
): Promise<string> {
  const recentHistory = history.slice(-8);
  const formattedTranscript = recentHistory
    .map((m) => `${m.role === "agent" ? "Mentor" : "Candidate"}: ${m.content}`)
    .join("\n\n");

  const prompt = `Context of the candidate's latest submission:
${buildContextBlock(context)}

Conversation so far:
${formattedTranscript}

Candidate's follow-up question:
"${userQuestion}"

Respond concisely (3–6 sentences max or short bullets). Remember: STRICTLY NO code snippets, NO pseudocode, NO syntax examples. Conceptual advice and guidance only.`;

  try {
    const raw = await callGemini(STRICT_MENTOR_SYSTEM_PROMPT, prompt);
    return enforceNoCodeOutput(raw);
  } catch (geminiErr) {
    console.warn("Gemini follow-up failed, trying Groq fallback:", geminiErr);
    try {
      const groqMessages: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
        {
          role: "system",
          content: `${STRICT_MENTOR_SYSTEM_PROMPT}\n\nProblem & Code Context:\n${buildContextBlock(context)}`,
        },
        ...recentHistory.map((m) => ({
          role: (m.role === "agent" ? "assistant" : "user") as "assistant" | "user",
          content: m.content,
        })),
        {
          role: "user",
          content: `${userQuestion}\n\n(Reminder: explain conceptually without writing any code or pseudocode.)`,
        },
      ];
      const raw = await callGroq(groqMessages);
      return enforceNoCodeOutput(raw);
    } catch (groqErr) {
      console.warn("Groq follow-up failed, using fallback guidance:", groqErr);
      return "Think about how each element is accessed during your current pass. Can you store previously seen values or positions in a fast lookup structure (like a Hash Map or Set), or track state with two indices so you never revisit elements unnecessarily? Try adjusting that part of your logic and re-submit!";
    }
  }
}
