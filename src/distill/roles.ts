import type { DistilledNodeType, SemanticRole } from "../types/distilled.js";
import type { FigmaNode } from "../types/figma.js";

export function inferRole(node: FigmaNode): SemanticRole {
  const haystack = `${node.name} ${node.characters ?? ""}`.toLowerCase();

  if (haystack.includes("button") || haystack.includes("submit")) {
    return "button";
  }

  if (haystack.includes("input") || haystack.includes("email") || haystack.includes("password")) {
    return "input";
  }

  if (node.type === "TEXT" && (haystack.includes("title") || (node.style?.fontSize ?? 0) >= 20)) {
    return "title";
  }

  if (haystack.includes("image") || haystack.includes("photo") || haystack.includes("thumbnail")) {
    return "image";
  }

  if (haystack.includes("nav") || haystack.includes("navigation")) {
    return node.type === "TEXT" ? "nav_item" : "navigation";
  }

  if (node.type === "TEXT") {
    return "body_text";
  }

  if (haystack.includes("modal") || haystack.includes("dialog")) {
    return "modal";
  }

  if (haystack.includes("product")) {
    return "product";
  }

  if (haystack.includes("card")) {
    return "card";
  }

  if (hasButtonShape(node)) {
    return "button";
  }

  if (node.type === "RECTANGLE" || node.type === "ELLIPSE" || node.type === "VECTOR") {
    return "decorative";
  }

  return "container";
}

export function inferDistilledType(node: FigmaNode): DistilledNodeType {
  if (node.type === "TEXT") {
    return "text";
  }

  if (node.type === "COMPONENT" || node.type === "COMPONENT_SET" || node.type === "INSTANCE") {
    return "component";
  }

  if (node.type === "RECTANGLE" || node.type === "ELLIPSE" || node.type === "VECTOR") {
    return "shape";
  }

  return "frame";
}

function hasButtonShape(node: FigmaNode): boolean {
  const textChild = node.children?.some((child) => child.type === "TEXT" && child.characters?.trim()) ?? false;
  const hasRoundedRectangle = node.cornerRadius !== undefined || node.children?.some((child) => child.type === "RECTANGLE" && child.cornerRadius !== undefined) === true;

  return textChild && hasRoundedRectangle;
}
