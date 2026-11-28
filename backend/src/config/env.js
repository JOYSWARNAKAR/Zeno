import dotenv from "dotenv";

// Load the backend env file once before service modules read process.env.
dotenv.config({ path: new URL("../../.env", import.meta.url) });

export const PORT = Number(process.env.PORT) || 3001;
export const CLERK_PUBLISHABLE_KEY = process.env.CLERK_PUBLISHABLE_KEY
  || process.env.VITE_CLERK_PUBLISHABLE_KEY;
export const CLERK_SECRET_KEY = process.env.CLERK_SECRET_KEY;
export const CLERK_AUTHORIZED_PARTIES = (
  process.env.CLERK_AUTHORIZED_PARTIES
  || process.env.VITE_CLERK_AUTHORIZED_PARTIES
  || "http://localhost:5173"
)
  .split(",")
  .map((party) => party.trim())
  .filter(Boolean);

export const missingClerkKeys = [
  !CLERK_PUBLISHABLE_KEY && "CLERK_PUBLISHABLE_KEY (or VITE_CLERK_PUBLISHABLE_KEY)",
  !CLERK_SECRET_KEY && "CLERK_SECRET_KEY",
].filter(Boolean);

export const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
