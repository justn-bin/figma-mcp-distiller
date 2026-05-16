import type { FigmaNode } from "../types/figma.js";

const STRUCTURAL_TYPES = new Set(["FRAME", "GROUP"]);

export function pruneTree(node: FigmaNode): FigmaNode | null {
  if (node.visible === false) {
    return null;
  }

  const children = node.children?.map(pruneTree).filter((child): child is FigmaNode => child !== null);
  const next: FigmaNode = children === undefined ? { ...node } : { ...node, children };

  if (isEmptyStructuralNode(next)) {
    return null;
  }

  if (isRedundantWrapper(next)) {
    return next.children?.[0] ?? null;
  }

  return next;
}

function isEmptyStructuralNode(node: FigmaNode): boolean {
  return STRUCTURAL_TYPES.has(node.type) && (node.children?.length ?? 0) === 0 && !node.characters?.trim();
}

function isRedundantWrapper(node: FigmaNode): boolean {
  const childCount = node.children?.length ?? 0;
  const normalizedName = node.name.toLowerCase();

  return (
    STRUCTURAL_TYPES.has(node.type) &&
    childCount === 1 &&
    (normalizedName.includes("wrapper") || normalizedName.includes("container"))
  );
}
