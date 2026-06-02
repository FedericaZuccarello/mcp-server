import "dotenv/config";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { registerTools } from "./register-tools.js";

const server = new McpServer({
  name: "assistant-mcp",
  version: "0.1.0"
});

registerTools(server);

async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("MCP server ready (stdio). Waiting for the host on stdin/stdout.");
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
