import { createAgent } from "langchain";
import { ChatOpenAI } from "@langchain/openai";
import { getAgentDefinition } from "./registry.js";
import { synthesizeSpeech } from "../services/elevenlabs-tts.js";
import { playAudioBuffer } from "../services/audio-playback.js";

function containsSpeakToolCall(messages: unknown[] | undefined): boolean {
  if (!messages?.length) return false;

  const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === "object" && value !== null;

  return messages.some((msg) => {
    if (!isRecord(msg)) return false;
    const toolCalls = msg.tool_calls;
    if (!Array.isArray(toolCalls)) return false;

    return toolCalls.some((toolCall) => isRecord(toolCall) && toolCall.name === "speak_text");
  });
}

async function speakFinalText(text: string): Promise<void> {
  //if (!text.trim()) return;
  try {
    const { buffer } = await synthesizeSpeech({ text });
    await playAudioBuffer(buffer);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[agent:speech-fallback] failed to read final text: ${message}`);
  }
}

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
  const finalText =
    typeof content === "string" && content.trim() ? content : JSON.stringify(content ?? result);

  console.log(finalText);
  if (!containsSpeakToolCall(result.messages)) {
    console.error("[agent:speech-fallback] speak_text not called by model, reading final text now");
    await speakFinalText(finalText);
  }
  return finalText;
}
