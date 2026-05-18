import type { DistillationMode, DistillationOptions, DistilledNode, DistilledStyle } from "../types/distilled.js";
import type { FigmaNode } from "../types/figma.js";
import { toHexColor } from "../utils/color.js";
import { inferLayout } from "./layout.js";
import { pruneTree } from "./prune.js";
import { inferDistilledType, inferRole } from "./roles.js";

export function distillNode(node: FigmaNode, options: DistillationOptions = {}): DistilledNode {
  const mode = options.mode ?? "compact";
  const pruned = pruneTree(node);

  if (pruned === null) {
    throw new Error("Cannot distill a fully pruned node tree.");
  }

  return toDistilledNode(pruned, mode, true);
}

function toDistilledNode(node: FigmaNode, mode: DistillationMode, isRoot = false): DistilledNode {
  const children = node.children?.map((child) => toDistilledNode(child, mode));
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

  const style = inferStyle(node, mode);

  if (style !== undefined) {
    distilled.style = style;
  }

  if (children !== undefined && children.length > 0) {
    distilled.children = children;
  }

  return distilled;
}

function inferStyle(node: FigmaNode, mode: DistillationMode): DistilledStyle | undefined {
  if (mode === "compact") {
    return undefined;
  }

  const style: DistilledStyle = {};
  const fills = node.fills?.flatMap((paint) => (paint.visible !== false && paint.color !== undefined ? [toHexColor(paint.color)] : []));
  const strokes = node.strokes?.flatMap((paint) => (paint.visible !== false && paint.color !== undefined ? [toHexColor(paint.color)] : []));

  if (fills !== undefined && fills.length > 0) {
    style.fills = fills;
  }

  if (mode === "strict" && strokes !== undefined && strokes.length > 0) {
    style.strokes = strokes;
  }

  if (typeof node.cornerRadius === "number") {
    style.radius = node.cornerRadius;
  }

  if (node.style !== undefined && (mode === "balanced" || mode === "strict")) {
    style.typography = { ...node.style };
  }

  return Object.keys(style).length === 0 ? undefined : style;
}
