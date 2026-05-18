import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { fitToTokenBudget } from "../distill/budget.js";
import { distillNode } from "../distill/pipeline.js";
import { extractDesignTokens } from "../distill/tokens.js";
import { adaptFigmaMcpContext } from "../figma/mcp-adapter.js";
import { toMarkdownSummary } from "../output/markdown.js";
import { toCodegenBrief, toPromptReadySpec } from "../output/prompt.js";
import type { DistillationMode } from "../types/distilled.js";
import type { FigmaMcpContext } from "../figma/mcp-adapter.js";

export interface DistillerToolInput {
  node: FigmaMcpContext;
  mode?: DistillationMode;
  maxTokens?: number;
}

export function getCompactNode(input: DistillerToolInput): CallToolResult {
  const node = distillNode(adaptFigmaMcpContext(input.node), { mode: input.mode });
  return jsonResult(node);
}

export function getLayoutSummary(input: DistillerToolInput): CallToolResult {
  const node = distillNode(adaptFigmaMcpContext(input.node), { mode: input.mode });
  const markdown = toMarkdownSummary(node);

  return {
    content: [{ type: "text", text: markdown }],
    structuredContent: { markdown },
  };
}

export function getDesignTokens(input: DistillerToolInput): CallToolResult {
  const node = distillNode(adaptFigmaMcpContext(input.node), { mode: input.mode ?? "balanced" });
  return jsonResult(extractDesignTokens(node));
}

export function getCodegenBrief(input: DistillerToolInput): CallToolResult {
  const node = distillNode(adaptFigmaMcpContext(input.node), { mode: input.mode ?? "balanced" });
  const brief = toCodegenBrief(node);

  return {
    content: [{ type: "text", text: toPromptReadySpec(node) }],
    structuredContent: toStructuredContent(brief),
  };
}

export function getContextBudgeted(input: DistillerToolInput): CallToolResult {
  const maxTokens = input.maxTokens ?? 500;
  const node = distillNode(adaptFigmaMcpContext(input.node), { mode: input.mode });
  return jsonResult(fitToTokenBudget(node, maxTokens));
}

function jsonResult(value: object): CallToolResult {
  return {
    content: [{ type: "text", text: JSON.stringify(value, null, 2) }],
    structuredContent: toStructuredContent(value),
  };
}

function toStructuredContent(value: object): Record<string, unknown> {
  return JSON.parse(JSON.stringify(value)) as Record<string, unknown>;
}
