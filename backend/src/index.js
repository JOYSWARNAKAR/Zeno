
import http from "node:http";
import { PORT } from "./config/env.js";
import { chatRouter } from "./routes/chatRoutes.js";

const allowedOrigins = [
  process.env.FRONTEND_URL,
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
].filter(Boolean);

function sendJson(res, statusCode, body, extraHeaders = {}) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    ...extraHeaders,
  });
  res.end(JSON.stringify(body));
}

const server = http.createServer(async (req, res) => {
  // CORS configuration
  const origin = req.headers.origin;

  if (allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization"
    );
  }

  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(
    req.url || "/",
    `http://${req.headers.host || "localhost"}`
  );

  if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/api/health")) {
    sendJson(res, 200, {
      status: "ok",
      service: "zeno-backend",
    });
    return;
  }

  if (url.pathname === "/api/chat" && req.method !== "POST") {
    sendJson(
      res,
      405,
      { error: "Chat requires an authenticated POST request. Send a message from the workspace." },
      { Allow: "POST" }
    );
    return;
  }

  if (url.pathname === "/api/chat" && req.method === "POST") {
    await chatRouter(req, res);
    return;
  }

  sendJson(res, 404, { error: "Not found." });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Zeno backend running at http://localhost:${PORT}`);
});
