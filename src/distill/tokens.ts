import type { DesignTokenSet, DistilledNode, DistilledStyle } from "../types/distilled.js";

export function extractDesignTokens(node: DistilledNode): DesignTokenSet {
  const colors = new Set<string>();
  const spacing = new Set<number>();
  const radius = new Set<number>();
  const typography = new Map<string, NonNullable<DistilledStyle["typography"]>>();

  walk(node, (current) => {
    current.style?.fills?.forEach((color) => colors.add(color));
    current.style?.strokes?.forEach((color) => colors.add(color));

    if (current.style?.radius !== undefined) {
      radius.add(current.style.radius);
    }

    if (current.layout?.gap !== undefined) {
      spacing.add(current.layout.gap);
    }

    if (current.layout?.padding !== undefined) {
      spacing.add(current.layout.padding.top);
      spacing.add(current.layout.padding.right);
      spacing.add(current.layout.padding.bottom);
      spacing.add(current.layout.padding.left);
    }

    if (current.style?.typography !== undefined) {
      typography.set(JSON.stringify(current.style.typography), current.style.typography);
    }
  });

  return {
    colors: [...colors].sort(),
    spacing: [...spacing].sort((a, b) => a - b),
    radius: [...radius].sort((a, b) => a - b),
    typography: [...typography.values()],
  };
}

function walk(node: DistilledNode, visit: (node: DistilledNode) => void): void {
  visit(node);
  node.children?.forEach((child) => walk(child, visit));
}
