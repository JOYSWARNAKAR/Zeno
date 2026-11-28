import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./styles.css";
import { ThemeProvider } from "./theme/ThemeProvider";
import { ClerkProvider } from "@clerk/react";

const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!publishableKey) {
  createRoot(document.getElementById("root")).render(
    <div className="grid min-h-screen place-items-center bg-[#f8f7f4] px-6 text-[#26322b]">
      <div className="max-w-xl rounded-2xl border border-[#dfe5dd] bg-white p-8 shadow-sm">
        <h1 className="text-xl font-semibold">Clerk authentication needs configuration</h1>
        <p className="mt-3 text-sm leading-6 text-[#647168]">
          Add <code>VITE_CLERK_PUBLISHABLE_KEY</code> to <code>frontend/.env</code>, then restart the frontend.
          See <code>frontend/.env.example</code> for the expected variable.
        </p>
      </div>
    </div>,
  );
} else {
  createRoot(document.getElementById("root")).render(
    <React.StrictMode>
      <ClerkProvider publishableKey={publishableKey}>
        <BrowserRouter>
          <ThemeProvider>
            <App />
          </ThemeProvider>
        </BrowserRouter>
      </ClerkProvider>
    </React.StrictMode>,
  );
}
