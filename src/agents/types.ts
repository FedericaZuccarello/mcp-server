import type { StructuredToolInterface } from "@langchain/core/tools";

export type AgentDefinition = {
  id: string;
  description: string;
  systemPrompt: string;
  buildTools: () => StructuredToolInterface[];
};
