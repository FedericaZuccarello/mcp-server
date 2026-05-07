import type { AgentDefinition } from "../types.js";
import { buildWeatherTools } from "../tools/weather-tools.js";
import { buildMathTools } from "../tools/math-tools.js";

export const ASSIST_AGENT_ID = "general";

export const generalAgent = {
  id: ASSIST_AGENT_ID,
  description: "Weather and arithmetic: uses get_current_weather plus add and multiply.",
  systemPrompt: `You only have tools: get_current_weather, add, multiply, subtract.

Rules:
- For any weather/conditions question about a place, you MUST call get_current_weather before stating numbers. Do not invent weather.
- For any arithmetic result, you MUST use add, multiply, or subtract. Do not compute sums, products, or differences in your head.
- Use subtract for subtraction (including expressions like "56-8").
- If the user asks for something outside these tools (e.g. division), say you cannot do it with the available tools.

After tool results, answer briefly in the user's language using only what the tools returned.`,
  buildTools: () => [...buildWeatherTools(), ...buildMathTools()]
} satisfies AgentDefinition;
