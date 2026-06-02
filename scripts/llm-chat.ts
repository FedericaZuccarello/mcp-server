import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createAgent } from "langchain";
import { ChatOpenAI } from "@langchain/openai";
import { MultiServerMCPClient } from "@langchain/mcp-adapters";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const mcpServerPath = path.join(projectRoot, "dist", "mcp", "index.js");

function getReplyText(result: { messages?: { content?: unknown }[] } | undefined): string {
  const last = result?.messages?.at(-1);
  const content = last?.content;
  if (typeof content === "string") {
    return content;
  }
  return JSON.stringify(content ?? result, null, 2);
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
    systemPrompt: `You are a strict MCP host router.

For every user message, call the assist tool exactly once using message = the user's full text.
Do not call any other MCP tools directly.
Do not answer from your own knowledge.

After the assist tool returns, return that text to the user.`
  });

  const question =
    process.argv.slice(2).join(" ").trim() ||
    "What is the weather in London? Reply in one short friendly sentence.";

  const result = await agent.invoke({
    messages: [{ role: "user", content: question }]
  });

  const replyText = getReplyText(result);
  console.log(replyText);
  await client.close();
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
