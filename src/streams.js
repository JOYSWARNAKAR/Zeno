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

const rl = readline.createInterface({ input, output });
console.log('Chat agent. Type "exit" to quit.\n');

const agent = createAgent({
  model,
  streaming: true,
  tools: [webSearch, visitPage],
  systemPrompt: "Use the tools web_search and visit_page to answer questions. Keep answers short. Be accurate.",
});

while (true) {
  const question = await rl.question("You: ");
  if (question.trim().toLowerCase() === "exit") break;

  const stream = await agent.stream(
  { messages: [{ role: "user", content: question }] },
  { streamMode: "messages" },
);

process.stdout.write("Agent: ");
for await(const [token] of stream) {
    if(token.type!=="ai" || typeof token.content !== "string") continue;
    process.stdout.write(token.content);
}

console.log("\n");
}


