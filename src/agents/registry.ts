import type { AgentDefinition } from "./types.js";
import { generalAgent } from "./definitions/general.agent.js";

const agents = new Map<string, AgentDefinition>([[generalAgent.id, generalAgent]]);

export function listAgentIds(): string[] {
  return [...agents.keys()];
}

export function getAgentDefinition(id: string): AgentDefinition {
  const def = agents.get(id);
  if (!def) {
    throw new Error(`Unknown agentId "${id}". Known: ${listAgentIds().join(", ")}`);
  }
  return def;
}
