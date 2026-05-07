/**
 * Simulates an external consumer: official MCP Client + stdio transport.
 * No LangChain — same idea Cursor / MultiServerMCPClient use under the hood.
 *
 * Usage:
 *   npm run mcp:demo-client
 *   npm run mcp:demo-client -- getWeather '{"city":"London"}'
 *   npm run mcp:demo-client -- assist '{"message":"What is 3+4 and weather in Paris?"}'
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const serverEntry = path.join(projectRoot, "dist", "mcp", "index.js");

const client = new Client({ name: "external-demo-client", version: "0.0.1" });
const transport = new StdioClientTransport({
  command: "node",
  args: [serverEntry],
  cwd: projectRoot
});

await client.connect(transport);

const { tools } = await client.listTools();
console.log("Tool names:", tools.map((t) => t.name).join(", "));

const toolName = process.argv[2] ?? "assist";
const toolArgs = process.argv[3]
  ? (JSON.parse(process.argv[3]) as Record<string, unknown>)
  : { message: "What is the weather in London? One sentence." };

const out = await client.callTool({ name: toolName, arguments: toolArgs });
console.log("callTool result:", JSON.stringify(out, null, 2));

await client.close();
