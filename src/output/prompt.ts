import { extractDesignTokens } from "../distill/tokens.js";
import type { CodegenBrief, DistilledNode, SemanticRole } from "../types/distilled.js";

export function toCodegenBrief(node: DistilledNode): CodegenBrief {
  const roles = collectRoles(node);
  const layout = collectLayoutNotes(node);

  return {
    component: node.name,
    intent: inferIntent(node, roles),
    layout,
    roles,
    tokens: extractDesignTokens(node),
    recommendations: buildRecommendations(roles, layout),
  };
}

export function toPromptReadySpec(node: DistilledNode): string {
  const brief = toCodegenBrief(node);

  return [
    `Implement ${brief.component}.`,
    `Intent: ${brief.intent}.`,
    `Layout: ${brief.layout.join("; ") || "not specified"}.`,
    `Roles: ${brief.roles.join(", ")}.`,
    `Tokens: colors=${brief.tokens.colors.join(", ") || "none"}; spacing=${brief.tokens.spacing.join(", ") || "none"}; radius=${brief.tokens.radius.join(", ") || "none"}.`,
    `Recommendations: ${brief.recommendations.join(" ")}`,
  ].join("\n");
}

function collectRoles(node: DistilledNode): SemanticRole[] {
  const roles = new Set<SemanticRole>();
  walk(node, (current) => roles.add(current.role));
  return [...roles];
}

function collectLayoutNotes(node: DistilledNode): string[] {
  const notes: string[] = [];
  walk(node, (current) => {
    if (current.layout !== undefined) {
      notes.push(`${current.name}: ${current.layout.direction}${current.layout.gap === undefined ? "" : ` gap ${current.layout.gap}`}`);
    }
  });
  return notes;
}

function inferIntent(node: DistilledNode, roles: SemanticRole[]): string {
  const name = node.name.toLowerCase();

  if (roles.includes("modal") || name.includes("modal") || name.includes("dialog")) {
    return "modal dialog";
  }

  if (roles.includes("navigation") || name.includes("nav")) {
    return "navigation section";
  }

  if (roles.includes("product") || name.includes("product")) {
    return "product card";
  }

  if (roles.includes("input") && roles.includes("button")) {
    return "form component";
  }

  return `${node.role} component`;
}

function buildRecommendations(roles: SemanticRole[], layout: string[]): string[] {
  const recommendations = ["Preserve semantic structure over absolute coordinates."];

  if (layout.some((entry) => entry.includes("column"))) {
    recommendations.push("Use a vertical stack for column layouts.");
  }

  if (layout.some((entry) => entry.includes("row"))) {
    recommendations.push("Use a horizontal stack for row layouts.");
  }

  if (roles.includes("button")) {
    recommendations.push("Map button roles to the project button component when available.");
  }

  if (roles.includes("input")) {
    recommendations.push("Map input roles to accessible form controls.");
  }

  return recommendations;
}

function walk(node: DistilledNode, visit: (node: DistilledNode) => void): void {
  visit(node);
  node.children?.forEach((child) => walk(child, visit));
}
