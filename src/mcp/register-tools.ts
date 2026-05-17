import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerWeatherTool } from "./tools/weather.js";
import { registerMathTool } from "./tools/math.js";
import { registerAssistTool } from "./tools/assist.js";
import { registerSpeechTool } from "./tools/speech.js";

export function registerTools(server: McpServer): void {
  registerAssistTool(server);
  registerWeatherTool(server);
  registerMathTool(server);
  registerSpeechTool(server);
}
