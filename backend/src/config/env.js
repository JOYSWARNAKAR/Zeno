
import dotenv from "dotenv";

// Load backend environment variables
dotenv.config({
  path: new URL("../../.env", import.meta.url),
});

export const PORT = Number(process.env.PORT) || 3001;

// Clerk backend configuration
export const CLERK_PUBLISHABLE_KEY =
  process.env.CLERK_PUBLISHABLE_KEY || "";

export const CLERK_SECRET_KEY =
  process.env.CLERK_SECRET_KEY || "";

// Authorized frontend origins
export const CLERK_AUTHORIZED_PARTIES = (
  process.env.CLERK_AUTHORIZED_PARTIES ||
  process.env.FRONTEND_URL ||
  "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173"
)
  .split(",")
  .map((party) => party.trim())
  .filter(Boolean);

export const missingClerkKeys = [
  !CLERK_PUBLISHABLE_KEY && "CLERK_PUBLISHABLE_KEY",
  !CLERK_SECRET_KEY && "CLERK_SECRET_KEY",
].filter(Boolean);

export const OPENROUTER_API_KEY =
  process.env.OPENROUTER_API_KEY;
