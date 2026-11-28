# Zeno

Zeno is an AI-powered research workspace for computing and technology topics. Ask a question, optionally enable web search, and get a streamed response with links to the sources used.

## Features

- **Research workspace** with suggested prompts and a responsive layout.
- **Streaming answers** that appear as they are generated, with an option to stop a response.
- **Optional web research** using Tavily search and page extraction, with source links shown alongside answers.
- **Sign-in and sign-up** with Clerk; the workspace and chat API require an authenticated session.
- **Local chat history** saved in the browser per signed-in user.
- **Light and dark themes**, with the selected theme remembered in the browser.
- **Technology-focused answers** for programming, software development, computer science, AI, and related topics.

## How it works

```text
Browser (React + Clerk)
        │  authenticated POST /api/chat
        ▼
Node.js API ── verifies the Clerk session
        │
        ├── Search off: sends the conversation to the language model
        │
        └── Search on: retrieves web results with Tavily,
                       then sends the question and research context
                       to the language model
        ▼
OpenRouter streams the answer back to the workspace
```

The frontend sends the current question, recent conversation history, and web-search setting to the backend. The backend verifies the Clerk bearer token before processing the request. When web search is enabled, it retrieves up to five results and attempts to extract page content from the first three. Retrieved content and source URLs are passed to the language model, which streams its answer back to the browser using Server-Sent Events.

The workspace saves up to 100 messages per user in browser `localStorage`; chat history is not stored in a server-side database or shared between browsers. The backend limits the prompt history sent to the model to the latest 20 messages.

Code reviews, project plans, and web-research requests require the **Search the web** toggle to be on. The API also enforces this requirement. Zeno is designed for computing and technology topics and may decline unrelated requests.

## Tech stack

- **Frontend:** React, Vite, Tailwind CSS, React Router, Lucide icons
- **Authentication:** Clerk React SDK and Clerk backend SDK
- **Backend:** Node.js HTTP server
- **AI:** LangChain with `openrouter/free` through OpenRouter
- **Web research:** Tavily search and content extraction
- **Package manager:** pnpm

## Project structure

```text
.
├── backend/
│   └── src/
│       ├── config/       # Environment variables and server settings
│       ├── controllers/  # Chat request handling and response streaming
│       ├── middleware/   # Clerk session verification
│       ├── routes/       # API route dispatch
│       ├── tools/        # Tavily search and page extraction
│       └── index.js      # HTTP server and health endpoint
├── frontend/
│   └── src/
│       ├── components/   # Shared UI components
│       ├── lib/          # Chat API client and local history
│       ├── pages/        # Showcase and research workspace
│       ├── theme/        # Theme context and persistence
│       ├── App.jsx       # Application routes and route protection
│       └── main.jsx      # React, Clerk, and router setup
└── package.json          # Root development, build, and start scripts
```

## Requirements

- Node.js 20.19+ or 22.12+
- pnpm 10.15.0 (the version declared in the root `package.json`)
- A Clerk application
- An OpenRouter API key
- A Tavily API key to use web search

## Local setup

### 1. Install dependencies

Run these commands from the repository root:

```powershell
pnpm install
pnpm --dir backend install
pnpm --dir frontend install
```

### 2. Configure environment variables

Create `frontend/.env` and `backend/.env` from the corresponding `.env.example` files, then edit the values. Never commit real secrets.

**`frontend/.env`**

```dotenv
VITE_CLERK_PUBLISHABLE_KEY=pk_test_your_publishable_key
VITE_API_URL=
```

Use the publishable key from your Clerk application. Leave `VITE_API_URL` empty for local development so Vite proxies `/api` requests to `http://localhost:3001`. If the frontend and backend are deployed separately, set it to the backend's origin instead.

**`backend/.env`**

```dotenv
OPENROUTER_API_KEY=your_openrouter_api_key
TAVILY_API_KEY=your_tavily_api_key
CLERK_PUBLISHABLE_KEY=pk_test_your_publishable_key
CLERK_SECRET_KEY=sk_test_your_secret_key

# Comma-separated frontend origins allowed to create Clerk sessions.
CLERK_AUTHORIZED_PARTIES=http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173
```

Use the same Clerk publishable key in both environment files. `CLERK_SECRET_KEY` belongs only in the backend environment and must never be exposed to the browser. `TAVILY_API_KEY` is only needed when web search is enabled. For a deployed frontend, add its origin to `CLERK_AUTHORIZED_PARTIES` and configure `FRONTEND_URL` as needed for API CORS.

### 3. Start the application

From the repository root:

```powershell
pnpm dev
```

This starts the backend on port `3001` and the Vite frontend on port `5173`.

- Showcase: <http://localhost:5173/>
- Sign in: <http://localhost:5173/sign-in>
- Sign up: <http://localhost:5173/sign-up>
- Research workspace: <http://localhost:5173/workspace>
- Backend health check: <http://localhost:3001/api/health>

The workspace requires you to sign in. The backend loads its environment from `backend/.env`; restart the backend after changing those values.

## Scripts

Run scripts from the repository root unless noted otherwise:

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the backend and frontend together for local development. |
| `pnpm build` | Create a production build of the frontend in `frontend/dist`. |
| `pnpm start` | Start the backend in production mode. |
| `pnpm --dir frontend dev` | Start only the Vite development server. |
| `pnpm --dir backend dev` | Start only the backend with Node's watch mode. |

The backend API provides `GET /api/health` and the authenticated `POST /api/chat` endpoint. Chat requests use a Clerk bearer token and stream response events to the frontend.

## Troubleshooting

- **Clerk configuration message in the frontend:** Set `VITE_CLERK_PUBLISHABLE_KEY` in `frontend/.env`, then restart Vite.
- **Chat reports authentication is not configured:** Set `CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` in `backend/.env`, then restart the backend.
- **Web search cannot run:** Check that `TAVILY_API_KEY` is set in `backend/.env` and that **Search the web** is enabled.
- **The frontend cannot reach the local backend:** Confirm the backend is running on port `3001` and that `VITE_API_URL` is empty for local development.
- **Clerk rejects the session:** Make sure the frontend and backend keys belong to the same Clerk application and that the frontend origin is included in `CLERK_AUTHORIZED_PARTIES`.
