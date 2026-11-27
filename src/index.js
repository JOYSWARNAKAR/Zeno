import "dotenv/config";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { createAgent } from "langchain";
import { ChatOpenAI } from "@langchain/openai";
import { webSearch, visitPage } from "./tools/tool.js";

const model = new ChatOpenAI({
  model: "openrouter/free",
  apiKey: process.env.OPENROUTER_API_KEY,
  configuration: {
    baseURL: "https://openrouter.ai/api/v1",
  },
});

 const agent = createAgent({
  model,
  tools: [webSearch, visitPage],
  systemPrompt:
    "You are a helpful assistant. Answer clearly and keep replies short. You have access to the following tools: web_search and visit_page. Use them when appropriate to answer questions.",
});

const rl = readline.createInterface({ input, output });
console.log('Chat agent. Type "exit" to quit.\n');

while (true) {
  const question = await rl.question("You: ");
  if (question.trim().toLowerCase() === "exit") break;
  
  const result = await agent.invoke({
    messages: [{ role: "user", content: question }],
  });
  
  console.log("Agent:", result.messages.at(-1)?.content, "\n");
}

rl.close();
