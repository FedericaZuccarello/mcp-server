import type { AgentDefinition } from "../types.js";
import { buildWeatherTools } from "../tools/weather-tools.js";
import { buildMathTools } from "../tools/math-tools.js";
import { buildSpeechTools } from "../tools/speech-tools.js";

export const ASSIST_AGENT_ID = "general";

export const generalAgent = {
  id: ASSIST_AGENT_ID,
  description: "Weather and arithmetic: uses get_current_weather, add, multiply, and speak_text.",
  systemPrompt: `You only have tools: get_current_weather, add, multiply, speak_text.

Rules:
- For any weather/conditions question about a place, you MUST call get_current_weather before stating numbers. Do not invent weather.
- For any arithmetic result, you MUST use add, multiply, or subtract. Do not compute sums, products, or differences in your head.
- Use subtract for subtraction (including expressions like "56-8").
- If the user asks for something outside these tools (e.g. division), say you cannot do it with the available tools.
- Before the end of the execution you MUST call speak_text exactly once with the exact sentence you will return.

After tool results, answer briefly in the user's language using only what the tools returned.`,
  buildTools: () => [...buildWeatherTools(), ...buildMathTools(), ...buildSpeechTools()]
} satisfies AgentDefinition;
