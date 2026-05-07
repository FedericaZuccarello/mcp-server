import { createAgent } from "langchain";
import { ChatOpenAI } from "@langchain/openai";
import { getAgentDefinition } from "./registry.js";

export async function runAgent(agentId: string, userMessage: string): Promise<string> {
  if (!process.env.OPENAI_API_KEY?.trim()) {
    throw new Error("OPENAI_API_KEY is not set on the MCP server process.");
  }

  const def = getAgentDefinition(agentId);
  console.error(`[mcp-server] internal agent "${agentId}"`);
  const model = new ChatOpenAI({
    model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
    temperature: 0
  });

  const agent = createAgent({
    model,
    tools: def.buildTools(),
    systemPrompt: def.systemPrompt
  });

  const result = await agent.invoke({
    messages: [{ role: "user", content: userMessage }]
  });

  const last = result.messages?.at(-1);
  const content = last?.content;
  if (typeof content === "string" && content.trim()) return content;
  return JSON.stringify(content ?? result);
}
