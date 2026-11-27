import "dotenv/config";
// import readline from "node:readline/promises";
// import { stdin as input, stdout as output } from "node:process";
import { createAgent } from "langchain";

import { ChatOpenAI } from "@langchain/openai";

const model = new ChatOpenAI({
  model: "openrouter/free",
  apiKey: process.env.OPENROUTER_API_KEY,
  configuration: {
    baseURL: "https://openrouter.ai/api/v1",
  },
});

 const agent = createAgent({
  model,
  systemPrompt:
    "You are a helpful assistant. Answer clearly and keep replies short.",
});

 const result = await agent.invoke({
    messages: [{ role: "user", content: "Why the color of the sky is blue?" }],
  });

 console.log("Agent:", result.messages.at(-1)?.content, "\n");
