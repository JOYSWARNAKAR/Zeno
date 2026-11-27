import dotenv from "dotenv";
import { createAgent } from "langchain";
import { ChatOpenAI } from "@langchain/openai";

dotenv.config({ path: new URL("../.env", import.meta.url) });

const model = new ChatOpenAI({ model: "openrouter/free", apiKey: process.env.OPENROUTER_API_KEY, configuration: { baseURL: "https://openrouter.ai/api/v1" } });
const agent = createAgent({ model, systemPrompt: "You are a helpful assistant. Answer clearly and keep replies short." });
const result = await agent.invoke({ messages: [{ role: "user", content: "Why is the sky blue?" }] });
console.log("Agent:", result.messages.at(-1)?.content, "\n");
