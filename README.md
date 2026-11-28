# Zeno

Zeno is a tool-enabled AI workspace built with a Node.js/LangChain backend and a React + Tailwind CSS frontend.

## Structure

```text
backend/
  src/index.js              HTTP API and streaming chat endpoint
  src/tools/tool.js         Tavily search and page extraction tools
frontend/
  src/pages/ShowcasePage    Product showcase at /
  src/pages/WorkspacePage   AI chat workspace at /workspace
  src/components            Shared UI components
  src/lib/chat.js           Streaming API client
```

## Run locally

Install dependencies for the root, backend, and frontend packages:

```powershell
pnpm install
pnpm --dir backend install
pnpm --dir frontend install
```

Start both applications together from the root:

```powershell
pnpm dev
```

Open `http://localhost:5173` for the showcase or `http://localhost:5173/workspace` for the AI workspace. The Vite development server proxies `/api` to the backend on port 3001.

Set `OPENROUTER_API_KEY` in `backend/.env` for chat responses. `TAVILY_API_KEY` is also required when web search is enabled.

Code reviews, project plans, and requests for web research require the **Search the web** toggle in the workspace. When it is off, the backend asks the user to turn it on and resend the request. The guard is enforced by the chat API as well as described in the assistant instructions.

Create a production frontend build with `pnpm --dir frontend build`.
