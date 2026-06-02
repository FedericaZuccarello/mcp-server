import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { getWeatherForCity } from "../../services/weather.js";

export function registerWeatherTool(server: McpServer): void {
  server.registerTool(
    "getWeather",
    {
      description: "Get current temperature and wind for a city (Open-Meteo, no API key).",
      inputSchema: z.object({
        city: z.string().describe("City name, e.g. London or Tokyo")
      })
    },
    async ({ city }: { city: string }) => {
      try {
        const data = await getWeatherForCity(city);
        if ("error" in data) {
          return {
            isError: true,
            content: [{ type: "text", text: JSON.stringify({ error: data.error, city }) }]
          };
        }
        return { content: [{ type: "text", text: JSON.stringify(data) }] };
      } catch (err) {
        return {
          isError: true,
          content: [{ type: "text", text: err instanceof Error ? err.message : String(err) }]
        };
      }
    }
  );
}
