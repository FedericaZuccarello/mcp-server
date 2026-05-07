import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { getWeatherForCity } from "../../services/weather.js";

export function buildWeatherTools() {
  return [
    tool(
      async ({ city }: { city: string }) => {
        const w = await getWeatherForCity(city);
        return w ? JSON.stringify(w) : JSON.stringify({ error: "city not found", city });
      },
      {
        name: "get_current_weather",
        description:
          "Get current temperature, wind, and observation time for a city (Open-Meteo, no API key).",
        schema: z.object({
          city: z.string().describe("City name, e.g. London or Tokyo")
        })
      }
    )
  ];
}
