
import http from "node:http";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

import { PORT } from "./config/env.js";
import { chatRouter } from "./routes/chatRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// frontend/dist is outside the backend directory
const frontendDist = path.resolve(__dirname, "../../frontend/dist");

const mimeTypes = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "application/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".webp": "image/webp",
};

function sendJson(res, statusCode, body, extraHeaders = {}) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    ...extraHeaders,
  });
  res.end(JSON.stringify(body));
}

async function serveFrontend(req, res, pathname) {
  try {
    const decodedPath = decodeURIComponent(pathname);

    let filePath = path.resolve(frontendDist, `.${decodedPath}`);

    // Prevent path traversal
    if (
      filePath !== frontendDist &&
      !filePath.startsWith(frontendDist + path.sep)
    ) {
      sendJson(res, 403, { error: "Forbidden." });
      return;
    }

    let fileExists = false;

    try {
      const stats = await fs.promises.stat(filePath);
      fileExists = stats.isFile();
    } catch {
      fileExists = false;
    }

    // React Router fallback
    if (!fileExists) {
      filePath = path.join(frontendDist, "index.html");
    }

    const stats = await fs.promises.stat(filePath);

    if (!stats.isFile()) {
      sendJson(res, 404, { error: "Frontend not found." });
      return;
    }

    const contentType =
      mimeTypes[path.extname(filePath).toLowerCase()] ||
      "application/octet-stream";

    res.writeHead(200, {
      "Content-Type": contentType,
      "Content-Length": stats.size,
      "Cache-Control": filePath.endsWith("index.html")
        ? "no-cache"
        : "public, max-age=31536000, immutable",
    });

    if (req.method === "HEAD") {
      res.end();
      return;
    }

    fs.createReadStream(filePath).pipe(res);
  } catch (error) {
    console.error("Frontend serving error:", error);
    sendJson(res, 500, { error: "Internal server error." });
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(
    req.url || "/",
    `http://${req.headers.host || "localhost"}`
  );

  // Health check
  if (req.method === "GET" && url.pathname === "/api/health") {
    sendJson(res, 200, {
      status: "ok",
      service: "zeno-backend",
    });
    return;
  }

  // AI chat API
  if (url.pathname === "/api/chat") {
    await chatRouter(req, res);
    return;
  }

  // Unknown API routes should remain API 404s
  if (url.pathname.startsWith("/api/")) {
    sendJson(res, 404, { error: "API route not found." });
    return;
  }

  // Serve React frontend
  if (req.method === "GET" || req.method === "HEAD") {
    await serveFrontend(req, res, url.pathname);
    return;
  }

  sendJson(res, 404, { error: "Not found." });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Zeno backend running on port ${PORT}`);
});
