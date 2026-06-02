import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { runAgent } from "../../agents/run.js";
import { ASSIST_AGENT_ID } from "../../agents/definitions/general.agent.js";

export function registerAssistTool(server: McpServer): void {
  server.registerTool(
    "assist",
    {
      description:
        "Primary entry for natural language: pass the user's message. The server runs the internal assistant (routing and tool use happen server-side). For deterministic integrations without an LLM, use getWeather or addNumbers instead.",
      inputSchema: z.object({
        message: z.string().describe("Full user message in any language")
      })
    },
    async ({ message }: { message: string }) => {
      try {
        const text = await runAgent(ASSIST_AGENT_ID, message);
        return { content: [{ type: "text", text }] };
      } catch (err) {
        return {
          isError: true,
          content: [
            { type: "text", text: err instanceof Error ? err.message : String(err) }
          ],
        };
      }
    }
  );
}
