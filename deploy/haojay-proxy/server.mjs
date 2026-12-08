// opencode Go OpenAI-compatible proxy
// AIHOT's LLM client only sends content-type + authorization. opencode Go requires
// an x-opencode-session header on every request, otherwise it returns 400.
// This tiny proxy injects that header so the framework can talk to opencode Go
// without modifying framework code (survives upstream upgrades).
import http from "node:http";
import { randomUUID } from "node:crypto";
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const UPSTREAM = (process.env.OPENCODE_BASE_URL || "https://opencode.ai/inference/go/openai/v1").replace(/\/$/, "");
const PORT = Number(process.env.PROXY_PORT || 8317);
const HOST = process.env.PROXY_HOST || "127.0.0.1";

// --- usage accounting -------------------------------------------------------
// opencode Go returns usage.opencode.allowance (subscription dollars burned) on
// every response. We record it to a mounted log and warn when the daily spend
// crosses a configurable threshold, so an exhausted allowance never goes unseen.
const LOG_DIR = process.env.USAGE_LOG_DIR || "/app/logs";
const DAILY_LIMIT = Number(process.env.USAGE_DAILY_LIMIT || 5); // dollars/day; alerts above this
try { mkdirSync(LOG_DIR, { recursive: true }); } catch {}
const beijingDay = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const statePath = `${LOG_DIR}/daily-state.json`;
function dailySpend(day) {
  try {
    const s = JSON.parse(readFileSync(statePath, "utf8"));
    return s.day === day ? Number(s.allowance) || 0 : 0;
  } catch { return 0; }
}
function recordUsage(u) {
  const op = u?.opencode || {};
  const allowance = Number(op.allowance) || 0;
  if (!allowance) return;
  const day = beijingDay();
  const spent = dailySpend(day) + allowance;
  try {
    appendFileSync(`${LOG_DIR}/usage-${day}.jsonl`, JSON.stringify({
      t: new Date().toISOString(),
      allowance,
      list_cost: Number(op.list_cost) || 0,
      tokens: op.tokens || {},
    }) + "\n");
    writeState({ day, allowance: spent });
  } catch (e) { console.error("usage log failed", String(e)); }
  if (spent >= DAILY_LIMIT && dailySpend(day) < DAILY_LIMIT) {
    console.warn(JSON.stringify({ level: "warn", msg: "opencode daily allowance threshold crossed", day, spent, limit: DAILY_LIMIT }));
  }
}
function writeState(s) { try { writeFileSync(statePath, JSON.stringify(s)); } catch {} }

const server = http.createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "content-type": "text/plain" });
    res.end("ok");
    return;
  }
  if (req.url === "/usage") {
    const day = beijingDay();
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ day, spent: dailySpend(day), limit: DAILY_LIMIT }));
    return;
  }
  const chunks = [];
  req.on("data", (c) => chunks.push(c));
  req.on("end", async () => {
    const body = Buffer.concat(chunks);
    // AIHOT points at http://llm-proxy:8317/v1, so incoming paths look like
    // /v1/chat/completions. UPSTREAM already ends in /v1, so strip that prefix.
    let path = req.url || "/chat/completions";
    path = path.replace(/^\/v1(?=\/|$)/, "");
    const target = UPSTREAM + path;
    const headers = {
      "content-type": "application/json",
      authorization: req.headers.authorization || `Bearer ${process.env.OPENCODE_API_KEY || ""}`,
      "x-opencode-session": req.headers["x-opencode-session"] || `haojay-${randomUUID()}`,
    };
    // pass through optional headers useful for opencode
    for (const h of ["x-opencode-client", "user-agent"]) {
      if (req.headers[h]) headers[h] = req.headers[h];
    }
    try {
      const up = await fetch(target, { method: "POST", headers, body });
      const text = await up.text();
      // Record spend from a successful response; never let accounting break the reply.
      if (up.ok) {
        try {
          const parsed = JSON.parse(text);
          if (parsed?.usage) recordUsage(parsed.usage);
        } catch {}
      }
      res.writeHead(up.status, { "content-type": up.headers.get("content-type") || "application/json" });
      res.end(text);
    } catch (e) {
      res.writeHead(502, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: { type: "proxy_error", message: String(e) } }));
    }
  });
});

server.listen(PORT, HOST, () => console.log(`haojay-proxy listening on http://${HOST}:${PORT} -> ${UPSTREAM}`));
