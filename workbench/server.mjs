import http from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 4173);
const HOST = "127.0.0.1";
const MAX_BODY = 100_000;
export const ALLOWED_ROUTES = new Set([
  "GET /research", "GET /status", "GET /sessions", "GET /capabilities",
  "GET /memory", "GET /conversation", "POST /conversation", "GET /core-research", "GET /vidh/status",
  "POST /research/objectives", "POST /research/hypotheses", "POST /research/sources",
  "POST /research/experiments", "POST /research/results", "POST /research/findings",
  "POST /teach", "POST /assessment", "POST /tick", "POST /pause", "POST /resume", "POST /lesson"
]);

export function isAllowedRoute(method, pathname) {
  if (method === "GET" && /^\/sessions\/[A-Za-z0-9._:-]{2,100}$/.test(pathname)) return true;
  return ALLOWED_ROUTES.has(method + " " + pathname);
}

function send(res, status, body, type = "application/json; charset=utf-8") {
  res.writeHead(status, {
    "content-type": type, "cache-control": "no-store",
    "x-content-type-options": "nosniff", "x-frame-options": "DENY",
    "referrer-policy": "no-referrer",
    "content-security-policy": "default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"
  });
  res.end(type.startsWith("application/json") ? JSON.stringify(body) : body);
}

async function readBody(req) {
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > MAX_BODY) throw Object.assign(new Error("Request body exceeds 100 KB."), { status: 413 });
  }
  if (!raw) return {};
  try { return JSON.parse(raw); }
  catch { throw Object.assign(new Error("Request body must be valid JSON."), { status: 400 }); }
}

export function createWorkbenchServer({ runtimeUrl = process.env.VISHN_RUNTIME_URL, token = process.env.VISHN_LEARNING_ADMIN_TOKEN } = {}) {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    if (req.method === "GET" && url.pathname === "/") {
      try { return send(res, 200, await readFile(join(ROOT, "index.html"), "utf8"), "text/html; charset=utf-8"); }
      catch { return send(res, 500, "Workbench UI is missing.", "text/plain; charset=utf-8"); }
    }
    if (req.method === "GET" && url.pathname === "/app.js") {
      try { return send(res, 200, await readFile(join(ROOT, "app.js"), "utf8"), "text/javascript; charset=utf-8"); }
      catch { return send(res, 404, "Not found.", "text/plain; charset=utf-8"); }
    }
    if (req.method === "GET" && url.pathname === "/styles.css") {
      try { return send(res, 200, await readFile(join(ROOT, "styles.css"), "utf8"), "text/css; charset=utf-8"); }
      catch { return send(res, 404, "Not found.", "text/plain; charset=utf-8"); }
    }
    if (url.pathname === "/api/config" && req.method === "GET") {
      return send(res, 200, { configured: Boolean(runtimeUrl && token), runtime: runtimeUrl ? new URL(runtimeUrl).host : null });
    }
    if (!url.pathname.startsWith("/api/")) return send(res, 404, { error: "Not found." });
    const upstreamPath = url.pathname.slice(4);
    if (!isAllowedRoute(req.method, upstreamPath)) return send(res, 404, { error: "Route is not available through this private workbench." });
    if (!runtimeUrl || !token) return send(res, 503, { error: "Set VISHN_RUNTIME_URL and VISHN_LEARNING_ADMIN_TOKEN in the local server environment." });
    let body;
    try { body = req.method === "POST" ? await readBody(req) : undefined; }
    catch (error) { return send(res, error.status || 400, { error: error.message }); }
    try {
      const upstream = new URL(upstreamPath + url.search, runtimeUrl.endsWith("/") ? runtimeUrl : runtimeUrl + "/");
      const response = await fetch(upstream, {
        method: req.method,
        headers: { authorization: "Bearer " + token, ...(req.method === "POST" ? { "content-type": "application/json" } : {}) },
        body: req.method === "POST" ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(30_000)
      });
      const payload = await response.text();
      res.writeHead(response.status, {
        "content-type": response.headers.get("content-type") || "application/json; charset=utf-8",
        "cache-control": "no-store", "x-content-type-options": "nosniff",
        "x-frame-options": "DENY", "referrer-policy": "no-referrer",
        "content-security-policy": "default-src 'none'; frame-ancestors 'none'"
      });
      return res.end(payload);
    } catch (error) {
      return send(res, 502, { error: "Runtime request failed: " + String(error.message || error).slice(0, 240) });
    }
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (!process.env.VISHN_RUNTIME_URL || !process.env.VISHN_LEARNING_ADMIN_TOKEN) {
    console.error("Missing VISHN_RUNTIME_URL or VISHN_LEARNING_ADMIN_TOKEN. The token is read only by this local server and is never sent to the browser.");
    process.exit(1);
  }
  const server = createWorkbenchServer();
  server.listen(PORT, HOST, () => console.log("Private research workbench: http://" + HOST + ":" + PORT));
}
