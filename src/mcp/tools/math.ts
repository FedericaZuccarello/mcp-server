import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { addNumbers } from "../../services/math.js";

export function registerMathTool(server: McpServer): void {
  server.registerTool(
    "addNumbers",
    {
      description: "Return the sum of two numbers (thin MCP tool; no LLM).",
      inputSchema: z.object({
        a: z.number().describe("First number"),
        b: z.number().describe("Second number")
      })
    },
    async ({ a, b }: { a: number; b: number }) => {
      try {
        return { content: [{ type: "text", text: JSON.stringify({ sum: addNumbers(a, b) }) }] };
      } catch (err) {
        return {
          isError: true,
          content: [{ type: "text", text: err instanceof Error ? err.message : String(err) }],
        };
      }
    }
  );
}
