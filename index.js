// Imports
import { Settings, tool } from "llamaindex";
import { agent } from "@llamaindex/workflow";
import { z } from "zod";
import { ollama } from "@llamaindex/ollama";

// Local LLM via Ollama
Settings.llm = ollama({ model: process.env.OLLAMA_LLM || "llama3.2:1b" });

// A strict calculator tool
const addTool = tool({
  name: "sumNumbers",
  description: "Add two numbers and return the sum as a string.",
  parameters: z.object({
    a: z.coerce.number().describe("First addend"),
    b: z.coerce.number().describe("Second addend"),
  }),
  execute: ({ a, b }) => `${a + b}`,
});

async function main() {
  const myAgent = agent({
    systemPrompt:
      "You are a precise assistant. Use tools when helpful. After using tools, output only the final answer.",
    tools: [addTool],
  });

  const userInput = process.argv.slice(2).join(" ") || "Add 101 and 303";
  const { data } = await myAgent.run(userInput);

  
  console.log("\nUser:", userInput);
  console.log("\nAgent:", data?.result ?? String(data));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});