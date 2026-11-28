import { createClerkClient } from "@clerk/backend";
import {
  CLERK_AUTHORIZED_PARTIES,
  CLERK_PUBLISHABLE_KEY,
  CLERK_SECRET_KEY,
  missingClerkKeys,
} from "../config/env.js";

const clerk = CLERK_PUBLISHABLE_KEY && CLERK_SECRET_KEY
  ? createClerkClient({
      publishableKey: CLERK_PUBLISHABLE_KEY,
      secretKey: CLERK_SECRET_KEY,
    })
  : null;

function sendJson(res, statusCode, body) {
  res.writeHead(statusCode, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

/** Protect a route with Clerk's Bearer session token verification. */
export async function requireClerkAuth(req, res, next) {
  if (!clerk) {
    sendJson(res, 503, {
      error: `Chat authentication is not configured. Missing ${missingClerkKeys.join(" and ") || "Clerk configuration"} in backend/.env; restart the backend after updating it.`,
    });
    return;
  }

  try {
    const headers = new Headers();
    for (const [name, value] of Object.entries(req.headers)) {
      if (typeof value === "string") headers.set(name, value);
      else if (Array.isArray(value)) headers.set(name, value.join(", "));
    }

    const requestUrl = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    const request = new Request(requestUrl, {
      method: req.method,
      headers,
    });
    const authState = await clerk.authenticateRequest(request, {
      authorizedParties: CLERK_AUTHORIZED_PARTIES,
    });

    if (!authState.isAuthenticated) {
  console.error("Clerk authentication rejected:", {
    status: authState.status,
    reason: authState.reason,
    message: authState.message,
  });

  sendJson(res, 401, {
    error: "Sign in to use the research desk.",
  });
  return;
}

    req.authState = authState;
  } catch (error) {
    // Avoid returning Clerk internals or request credentials to the client.
    console.error("Clerk session verification failed:", error instanceof Error ? error.message : "Unknown error");
    sendJson(res, 503, { error: "Unable to verify your session right now. Please try again." });
    return;
  }

  await next();
}
