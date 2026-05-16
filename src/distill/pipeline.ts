import type { DistillationOptions, DistilledNode } from "../types/distilled.js";
import type { FigmaNode } from "../types/figma.js";
import { inferLayout } from "./layout.js";
import { pruneTree } from "./prune.js";
import { inferDistilledType, inferRole } from "./roles.js";

export function distillNode(node: FigmaNode, options: DistillationOptions = {}): DistilledNode {
  const mode = options.mode ?? "compact";
  const pruned = pruneTree(node);

  if (mode !== "compact") {
    throw new Error(`Distillation mode '${mode}' is declared but not implemented yet.`);
  }

  if (pruned === null) {
    throw new Error("Cannot distill a fully pruned node tree.");
  }

  return toDistilledNode(pruned, true);
}

function toDistilledNode(node: FigmaNode, isRoot = false): DistilledNode {
  const children = node.children?.map((child) => toDistilledNode(child));
  const text = node.characters?.trim();
  const layout = inferLayout(node);
  const role = isRoot ? "root" : inferRole(node);
  const distilled: DistilledNode = {
    id: node.id,
    name: node.name,
    type: inferDistilledType(node),
    role,
  };

  if (text) {
    distilled.text = text;
  }

  if (layout !== undefined) {
    distilled.layout = layout;
  }

  if (children !== undefined && children.length > 0) {
    distilled.children = children;
  }

  return distilled;
}
