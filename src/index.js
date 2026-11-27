import "dotenv/config";
import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createAgent } from "langchain";
import { ChatOpenAI } from "@langchain/openai";
import { webSearch, visitPage } from "./tools/tool.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;

const model = new ChatOpenAI({
  model: "openrouter/free",
  apiKey: process.env.OPENROUTER_API_KEY,
  configuration: {
    baseURL: "https://openrouter.ai/api/v1",
  },
});

function createChatAgent(tools) {
  return createAgent({
    model,
    streaming: true,
    ...(tools ? { tools } : {}),
    systemPrompt: tools
      ? "You are a helpful assistant. Answer clearly and keep replies short. You have access to the following tools: web_search and visit_page. Use them when appropriate to answer questions."
      : "You are a helpful assistant. Answer clearly and keep replies short.",
  });
}

const agentWithTools = createChatAgent([webSearch, visitPage]);
const agentChat = createChatAgent();

function textOf(content) {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return "";

  return content
    .map((part) => {
      if (typeof part === "string") return part;
      if (part && typeof part.text === "string") return part.text;
      return "";
    })
    .join("");
}

function addSource(sources, seen, item) {
  const url = typeof item === "string" ? item : item?.url;
  if (!url || seen.has(url)) return;
  seen.add(url);
  sources.push({
    title: (typeof item === "object" && item?.title) || url,
    url,
  });
}

function collectSources(token, sources, seen) {
  const calls = token.tool_calls || [];
  for (const call of calls) {
    let args = call.args;
    if (typeof args === "string") {
      try {
        args = JSON.parse(args);
      } catch {
        args = null;
      }
    }
    if (call.name === "visit_page" && args?.url) {
      addSource(sources, seen, { url: args.url, title: args.url });
    }
  }

  if (token.type !== "tool" || token.name !== "web_search") return;

  try {
    const results = JSON.parse(textOf(token.content));
    if (Array.isArray(results)) {
      for (const item of results) addSource(sources, seen, item);
    }
  } catch {
    // Tool payload was not a list of search results.
  }
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;

    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > 1_000_000) {
        reject(new Error("Request body is too large."));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error("Request body must be JSON."));
      }
    });

    req.on("error", reject);
  });
}

function toMessages(history, message) {
  const messages = [];

  if (Array.isArray(history)) {
    for (const item of history.slice(-20)) {
      if (!item || (item.role !== "user" && item.role !== "assistant")) continue;
      if (typeof item.content !== "string" || !item.content.trim()) continue;
      messages.push({ role: item.role, content: item.content });
    }
  }

  messages.push({ role: "user", content: message });
  return messages;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);

  if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
    const html = await readFile(path.join(__dirname, "public", "index.html"));
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(html);
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/chat") {
    try {
      const body = await readBody(req);
      const message = typeof body.message === "string" ? body.message.trim() : "";

      if (!message) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Message is required." }));
        return;
      }

      const agent = body.webSearch === false ? agentChat : agentWithTools;
      const stream = await agent.stream(
        { messages: toMessages(body.history, message) },
        { streamMode: "messages" },
      );

      res.writeHead(200, {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      });

      const sources = [];
      const seen = new Set();

      for await (const chunk of stream) {
        const token = Array.isArray(chunk) ? chunk[0] : chunk;
        if (!token) continue;

        collectSources(token, sources, seen);
        if (token.type !== "ai") continue;

        const text = textOf(token.content);
        if (!text) continue;
        res.write(`data: ${JSON.stringify({ token: text })}\n\n`);
      }

      res.write(`data: ${JSON.stringify({ done: true, sources })}\n\n`);
      res.end();
      return;
    } catch (error) {
      const payload = JSON.stringify({
        error: error instanceof Error ? error.message : "Agent request failed.",
      });

      if (!res.headersSent) {
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(payload);
        return;
      }

      res.write(`data: ${payload}\n\n`);
      res.end();
      return;
    }
  }

  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "Not found." }));
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Zeno workspace running at http://localhost:${PORT}`);
});
