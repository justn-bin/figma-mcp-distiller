import type { DistilledLayout, LayoutDirection } from "../types/distilled.js";
import type { FigmaNode, FigmaRectangle } from "../types/figma.js";

export function inferLayout(node: FigmaNode): DistilledLayout | undefined {
  const direction = inferDirection(node);

  if (direction === "none") {
    return undefined;
  }

  const layout: DistilledLayout = { direction };
  const gap = inferGap(node, direction);
  const padding = inferPadding(node);

  if (gap !== undefined) {
    layout.gap = gap;
  }

  if (padding !== undefined) {
    layout.padding = padding;
  }

  return layout;
}

function inferDirection(node: FigmaNode): LayoutDirection {
  if (node.layoutMode === "HORIZONTAL") {
    return "row";
  }

  if (node.layoutMode === "VERTICAL") {
    return "column";
  }

  const boxes = childBoxes(node);

  if (boxes.length < 2) {
    return "none";
  }

  const xSpread = spread(boxes.map((box) => box.x));
  const ySpread = spread(boxes.map((box) => box.y));

  return ySpread >= xSpread ? "column" : "row";
}

function inferGap(node: FigmaNode, direction: LayoutDirection): number | undefined {
  if (typeof node.itemSpacing === "number") {
    return node.itemSpacing;
  }

  const boxes = childBoxes(node);

  if (boxes.length < 2 || direction === "none") {
    return undefined;
  }

  const sorted = [...boxes].sort((a, b) => (direction === "column" ? a.y - b.y : a.x - b.x));
  const gaps = sorted.slice(1).map((box, index) => {
    const previous = sorted[index];
    return direction === "column" ? box.y - (previous.y + previous.height) : box.x - (previous.x + previous.width);
  });

  const nonNegativeGaps = gaps.filter((gap) => gap >= 0);

  if (nonNegativeGaps.length === 0) {
    return undefined;
  }

  return Math.round(nonNegativeGaps.reduce((total, gap) => total + gap, 0) / nonNegativeGaps.length);
}

function inferPadding(node: FigmaNode): DistilledLayout["padding"] | undefined {
  if (
    typeof node.paddingTop === "number" &&
    typeof node.paddingRight === "number" &&
    typeof node.paddingBottom === "number" &&
    typeof node.paddingLeft === "number"
  ) {
    return {
      top: node.paddingTop,
      right: node.paddingRight,
      bottom: node.paddingBottom,
      left: node.paddingLeft,
    };
  }

  const parentBox = node.absoluteBoundingBox;
  const boxes = childBoxes(node);

  if (parentBox === undefined || boxes.length === 0) {
    return undefined;
  }

  const minX = Math.min(...boxes.map((box) => box.x));
  const minY = Math.min(...boxes.map((box) => box.y));
  const maxX = Math.max(...boxes.map((box) => box.x + box.width));
  const maxY = Math.max(...boxes.map((box) => box.y + box.height));

  return {
    top: Math.max(0, Math.round(minY - parentBox.y)),
    right: Math.max(0, Math.round(parentBox.x + parentBox.width - maxX)),
    bottom: Math.max(0, Math.round(parentBox.y + parentBox.height - maxY)),
    left: Math.max(0, Math.round(minX - parentBox.x)),
  };
}

function childBoxes(node: FigmaNode): FigmaRectangle[] {
  return node.children?.flatMap((child) => (child.absoluteBoundingBox === undefined ? [] : [child.absoluteBoundingBox])) ?? [];
}

function spread(values: number[]): number {
  return Math.max(...values) - Math.min(...values);
}
