const LANGUAGE_CONFIG: Record<string, { language: string; versionIndex: string }> = {
  javascript: { language: "nodejs", versionIndex: "4" },
  python: { language: "python3", versionIndex: "4" },
  cpp: { language: "cpp17", versionIndex: "1" },
  java: { language: "java", versionIndex: "4" },
};

export default async function handler(req: any, res: any) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  try {
    const clientId = (process.env.JDOODLE_CLIENT_ID || process.env.VITE_JDOODLE_CLIENT_ID || "").trim();
    const clientSecret = (process.env.JDOODLE_CLIENT_SECRET || process.env.VITE_JDOODLE_CLIENT_SECRET || "").trim();

    if (!clientId || !clientSecret) {
      return res.status(503).json({
        error: "JDoodle credentials are missing on the server. Set JDOODLE_CLIENT_ID and JDOODLE_CLIENT_SECRET.",
      });
    }

    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const code = String(body.code || "");
    const language = String(body.language || "");
    const stdin = String(body.stdin || "");

    if (!code.trim()) {
      return res.status(400).json({ error: "Code is required" });
    }

    const selected = LANGUAGE_CONFIG[language];
    if (!selected) {
      return res.status(400).json({ error: "Unsupported language" });
    }

    const response = await fetch("https://api.jdoodle.com/v1/execute", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clientId,
        clientSecret,
        script: code,
        stdin,
        language: selected.language,
        versionIndex: selected.versionIndex,
        compileOnly: false,
      }),
      signal: AbortSignal.timeout(20_000),
    });

    const data = (await response.json()) as {
      statusCode?: number;
      output?: string;
      error?: string;
      memory?: string;
      cpuTime?: string;
      isExecutionSuccess?: boolean;
      isCompiled?: boolean;
      compilationStatus?: number | string | null;
    };

    if (!response.ok || data.statusCode !== 200) {
      return res.status(502).json({
        error: data.error || data.output || `JDoodle execution failed (${response.status})`,
      });
    }

    const compilationFailed =
      data.isCompiled === false || (data.compilationStatus != null && Number(data.compilationStatus) !== 0);
    const executionFailed = data.isExecutionSuccess === false;
    const errorType = compilationFailed
      ? "Compilation Error"
      : executionFailed
        ? "Runtime Error"
        : null;

    return res.status(200).json({
      output: data.output ?? "",
      memory: data.memory ?? "-",
      cpuTime: data.cpuTime ?? "-",
      executionSucceeded: !errorType,
      errorType,
      message: errorType ? data.output || data.error || errorType : undefined,
    });
  } catch (error) {
    return res.status(502).json({
      error: error instanceof Error ? error.message : "Code execution failed",
    });
  }
}
