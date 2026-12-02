# AI Agent Masterclass

A small Node.js project demonstrating conversational agents built with LangChain. It includes a streaming command-line agent with web search, a basic model-only example, and a LangGraph workflow that researches a topic and saves study notes to Notion.

## Requirements

- Node.js with a version that supports the project dependencies and top-level `await` (Node.js 20 or newer is a good choice).
- [pnpm](https://pnpm.io/).
- API credentials for the providers used by the script you want to run.

## Setup

Install dependencies and create your local environment file:

```sh
pnpm install
cp .env.example .env
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp` if needed. Put your own credentials in `.env`; do not commit that file.

### Environment variables

| Variable | Used for |
| --- | --- |
| `OPENROUTER_API_KEY` | Model requests made by `src/chat.js`, `src/streams.js`, and the LangGraph workflow. |
| `TAVILY_API_KEY` | Web search and page extraction in the streaming agent and research workflow. |
| `NOTION_API_KEY` | Creating a Notion page from the workflow's generated notes. |
| `NOTION_PAGE_ID` | The parent Notion page where the workflow creates its notes page. Share that page with the Notion integration. |

The interactive agent in `src/index.js` configures `gpt-4o-mini` without an OpenRouter base URL, so it uses the default OpenAI endpoint and needs an `OPENAI_API_KEY`. That variable is not currently listed in `.env.example`.

## Running examples

| Command | Entry point | What it does |
| --- | --- | --- |
| `pnpm cli` | `src/streams.js` | Starts an interactive, streaming agent that can search the web and extract a page with Tavily. Type `exit` to quit. |
| `pnpm start` | `src/index.js` | Intended to start an interactive, streaming agent with web search. As currently written, it imports `./tools/index.js`, but that file is not present, so this command fails until that import is fixed or the module is added. |
| `pnpm dev` | `src/index.js` | Runs the same entry point as `pnpm start` in Node's watch mode, with the same missing-module issue. |
| `node src/chat.js` | `src/chat.js` | Sends one hard-coded question to a model-only agent and prints the answer. |
| `node src/workflow/workflow.js` | `src/workflow/workflow.js` | Starts an interactive workflow: searches for a topic, writes study notes, then creates a Notion page. Requires all four variables above. |

The commands that use Tavily need `TAVILY_API_KEY`. The Notion workflow also needs a valid `NOTION_API_KEY` and a `NOTION_PAGE_ID` accessible to that integration.

## Project files

```text
.
├── .env.example           # Names of the environment variables expected by the examples
├── .gitignore              # Excludes node_modules, .env, and note.txt from Git
├── package.json            # Package metadata, dependencies, and start/dev/cli scripts
├── pnpm-lock.yaml          # Locked dependency versions for reproducible pnpm installs
└── src/
    ├── chat.js             # One-shot model-only agent example
    ├── index.js            # Interactive streaming agent (currently imports a missing tools/index.js)
    ├── streams.js          # Interactive streaming agent using Tavily tools
    ├── tools/
    │   └── tool.js         # Defines the web_search and visit_page Tavily tools
    └── workflow/
        └── workflow.js     # LangGraph research, note-writing, and Notion publishing workflow
```

### Source details

- **`src/tools/tool.js`** exports `webSearch` (searches the web and returns up to five results) and `visitPage` (extracts page content as Markdown). `src/streams.js` imports these tools directly.
- **`src/streams.js`** uses the OpenRouter `openrouter/free` model and streams text as it arrives. It is the entry point used by `pnpm cli`.
- **`src/index.js`** defines a second interactive streaming agent using `gpt-4o-mini`. Its import points at `src/tools/index.js`, which is absent from the repository; the tools currently exist in `src/tools/tool.js`.
- **`src/chat.js`** is a minimal one-question example. It does not use the web tools or prompt for input.
- **`src/workflow/workflow.js`** builds a LangGraph with two steps: `writeNotes` searches Tavily and asks a model to produce Markdown study notes; `saveToNotion` creates a child page under the configured Notion page.

## Dependencies

The main libraries are LangChain and LangGraph for agents and workflows, `@langchain/openai` for chat-model integration, Tavily for search and extraction, Zod for tool and state schemas, and `dotenv` for loading `.env`.
