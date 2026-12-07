// opencode Go OpenAI-compatible proxy
// AIHOT's LLM client only sends content-type + authorization. opencode Go requires
// an x-opencode-session header on every request, otherwise it returns 400.
// This tiny proxy injects that header so the framework can talk to opencode Go
// without modifying framework code (survives upstream upgrades).
import http from "node:http";
import { randomUUID } from "node:crypto";

const UPSTREAM = (process.env.OPENCODE_BASE_URL || "https://opencode.ai/inference/go/openai/v1").replace(/\/$/, "");
const PORT = Number(process.env.PROXY_PORT || 8317);
const HOST = process.env.PROXY_HOST || "127.0.0.1";

const server = http.createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "content-type": "text/plain" });
    res.end("ok");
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
      res.writeHead(up.status, { "content-type": up.headers.get("content-type") || "application/json" });
      res.end(text);
    } catch (e) {
      res.writeHead(502, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: { type: "proxy_error", message: String(e) } }));
    }
  });
});

server.listen(PORT, HOST, () => console.log(`haojay-proxy listening on http://${HOST}:${PORT} -> ${UPSTREAM}`));
