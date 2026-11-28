import { chatController } from "../controllers/chatController.js";
import { requireClerkAuth } from "../middleware/requireClerkAuth.js";

const chatRoutes = {
  POST: [requireClerkAuth, chatController],
};

function sendMethodNotAllowed(res) {
  res.writeHead(405, {
    Allow: Object.keys(chatRoutes).join(", "),
    "Content-Type": "application/json",
  });
  res.end(JSON.stringify({
    error: "Chat requires an authenticated POST request. Sign in and send a message from the workspace.",
  }));
}

async function runMiddleware(req, res, handlers, index = 0) {
  const handler = handlers[index];
  if (!handler || res.writableEnded) return;
  await handler(req, res, () => runMiddleware(req, res, handlers, index + 1));
}

/** Dispatch the chat endpoint through auth middleware and then its controller. */
export async function chatRouter(req, res) {
  const handlers = chatRoutes[req.method];
  if (!handlers) {
    sendMethodNotAllowed(res);
    return;
  }

  await runMiddleware(req, res, handlers);
}
