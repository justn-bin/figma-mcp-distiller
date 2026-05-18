import type { DistilledNode } from "../types/distilled.js";
import { estimateTokens } from "../utils/token-estimate.js";

export interface BudgetResult {
  node: DistilledNode;
  estimatedTokens: number;
  maxTokens: number;
  truncated: boolean;
}

export function fitToTokenBudget(node: DistilledNode, maxTokens: number): BudgetResult {
  const copy = cloneNode(node);

  if (estimateTokens(copy) <= maxTokens) {
    return { node: copy, estimatedTokens: estimateTokens(copy), maxTokens, truncated: false };
  }

  trimNode(copy, maxTokens);

  return {
    node: copy,
    estimatedTokens: estimateTokens(copy),
    maxTokens,
    truncated: estimateTokens(copy) > maxTokens,
  };
}

function trimNode(node: DistilledNode, maxTokens: number): void {
  while (node.children !== undefined && node.children.length > 0 && estimateTokens(node) > maxTokens) {
    node.children.pop();
  }

  node.children?.forEach((child) => trimNode(child, maxTokens));
}

function cloneNode(node: DistilledNode): DistilledNode {
  return JSON.parse(JSON.stringify(node)) as DistilledNode;
}
