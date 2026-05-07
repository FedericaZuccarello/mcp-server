import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createAgent } from "langchain";
import { ChatOpenAI } from "@langchain/openai";
import { MultiServerMCPClient } from "@langchain/mcp-adapters";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const mcpServerPath = path.join(projectRoot, "dist", "mcp", "index.js");

function printReply(result: { messages?: { content?: unknown }[] } | undefined): void {
  const last = result?.messages?.at(-1);
  const content = last?.content;
  if (typeof content === "string") {
    console.log(content);
    return;
  }
  console.log(JSON.stringify(content ?? result, null, 2));
}

async function main(): Promise<void> {
  if (!process.env.OPENAI_API_KEY) {
    console.error("Missing OPENAI_API_KEY. Copy .env.example to .env and set your key.");
    process.exit(1);
  }

  const client = new MultiServerMCPClient({
    weather: {
      transport: "stdio",
      command: "node",
      args: [mcpServerPath]
    }
  });

  const tools = await client.getTools();
  const model = new ChatOpenAI({
    model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
    temperature: 0
  });
  const agent = createAgent({
    model,
    tools,
    systemPrompt: `You only answer via MCP tools—do not compute arithmetic, guess weather, or use your own facts for tasks the server can handle.

For any natural-language question (including math, weather, or chit-chat), call the assist tool once with message = the user's full text.

Only call getWeather or addNumbers when the user clearly wants raw structured output (known city for JSON, or exactly two numbers to add with no other reasoning).`
  });

  const question =
    process.argv.slice(2).join(" ").trim() ||
    "What is the weather in London? Reply in one short friendly sentence.";

  const result = await agent.invoke({
    messages: [{ role: "user", content: question }]
  });

  printReply(result);
  await client.close();
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
