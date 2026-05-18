import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import * as z from "zod";
import {
  getCodegenBrief,
  getCompactNode,
  getContextBudgeted,
  getDesignTokens,
  getLayoutSummary,
} from "./tools.js";
import type { DistillationMode } from "../types/distilled.js";
import type { FigmaMcpContext } from "../figma/mcp-adapter.js";

const modeSchema = z.enum(["compact", "balanced", "strict"]);
const figmaInputSchema = z.unknown();
const toolInputSchema = z.object({
  node: figmaInputSchema,
  mode: modeSchema.optional(),
});
const budgetInputSchema = toolInputSchema.extend({
  maxTokens: z.number().int().positive().optional(),
});

type ToolInput = z.infer<typeof toolInputSchema>;
type BudgetToolInput = z.infer<typeof budgetInputSchema>;

export function createDistillerServer(): McpServer {
  const server = new McpServer({ name: "figma-mcp-distiller", version: "0.1.0" });

  server.registerTool(
    "get_compact_node",
    {
      title: "Get Compact Node",
      description: "Return a compact semantic JSON spec for a Figma node or Figma API response.",
      inputSchema: toolInputSchema,
      annotations: { readOnlyHint: true, idempotentHint: true },
    },
    async (input: ToolInput) => getCompactNode(toDistillerInput(input)),
  );

  server.registerTool(
    "get_layout_summary",
    {
      title: "Get Layout Summary",
      description: "Return a markdown layout and element hierarchy summary.",
      inputSchema: toolInputSchema,
      annotations: { readOnlyHint: true, idempotentHint: true },
    },
    async (input: ToolInput) => getLayoutSummary(toDistillerInput(input)),
  );

  server.registerTool(
    "get_design_tokens",
    {
      title: "Get Design Tokens",
      description: "Return extracted color, spacing, radius, and typography token candidates.",
      inputSchema: toolInputSchema,
      annotations: { readOnlyHint: true, idempotentHint: true },
    },
    async (input: ToolInput) => getDesignTokens(toDistillerInput(input)),
  );

  server.registerTool(
    "get_codegen_brief",
    {
      title: "Get Codegen Brief",
      description: "Return an implementation-oriented prompt-ready design brief.",
      inputSchema: toolInputSchema,
      annotations: { readOnlyHint: true, idempotentHint: true },
    },
    async (input: ToolInput) => getCodegenBrief(toDistillerInput(input)),
  );

  server.registerTool(
    "get_context_budgeted",
    {
      title: "Get Context Budgeted",
      description: "Return compact context trimmed to an estimated token budget.",
      inputSchema: budgetInputSchema,
      annotations: { readOnlyHint: true, idempotentHint: true },
    },
    async (input: BudgetToolInput) => getContextBudgeted(toDistillerInput(input)),
  );

  return server;
}

export async function startStdioServer(): Promise<void> {
  const server = createDistillerServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

function toDistillerInput(input: ToolInput | BudgetToolInput) {
  return {
    node: input.node as FigmaMcpContext,
    mode: input.mode as DistillationMode | undefined,
    maxTokens: "maxTokens" in input ? input.maxTokens : undefined,
  };
}
