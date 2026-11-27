# Zeno

Zeno is a responsive AI chat workspace built with Node.js, LangChain, and OpenRouter. It streams assistant responses and can use Tavily for web search and page extraction.

## Features

- Streaming AI responses in the browser or terminal
- Optional web search and page extraction with Tavily
- Conversation history sent with browser chat requests
- Responsive chat interface with a scrollable message area

## Requirements

- Node.js 20 or later
- pnpm 10.15.0
- An OpenRouter API key
- A Tavily API key to use web search and page extraction

## Setup

Install dependencies:

```powershell
pnpm install
```

Create a local environment file from the example:

```powershell
Copy-Item .env.example .env
```

Add your API keys to `.env`:

```dotenv
OPENROUTER_API_KEY=your_openrouter_api_key
TAVILY_API_KEY=your_tavily_api_key
```

`OPENROUTER_API_KEY` is required for AI responses. `TAVILY_API_KEY` is required when web search or page extraction is used. The server listens on port `3000` by default; set `PORT` in `.env` to use a different port.

## Run

Start the development server with automatic restarts:

```powershell
pnpm dev
```

Or start the server normally:

```powershell
pnpm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser. The app keeps conversation history in the current page session; it is not saved across reloads.

To run the terminal chat agent:

```powershell
pnpm cli
```

Type `exit` to leave the terminal chat.

## Chat API

The browser sends chat requests to `POST /api/chat`:

```json
{
  "message": "What is an AI agent?",
  "webSearch": false,
  "history": []
}
```

The endpoint streams responses as server-sent events. Web search is off unless `webSearch` is explicitly set to `true`. The server accepts user and assistant messages from the most recent 20 valid history entries.

## Project structure

```text
src/
  index.js           HTTP server and streaming chat API
  chat.js            Minimal LangChain chat example
  streams.js         Terminal streaming chat agent
  tools/
    tool.js          Tavily web search and page extraction tools
  public/
    index.html       Responsive browser chat interface
.env.example        Environment variable template
```
