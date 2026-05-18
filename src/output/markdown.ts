import type { DistilledNode } from "../types/distilled.js";

export function toMarkdownSummary(node: DistilledNode): string {
  const lines: string[] = [`# ${node.name}`, "", "## Layout"];

  if (node.layout === undefined) {
    lines.push("- none");
  } else {
    lines.push(`- direction: ${node.layout.direction}`);

    if (node.layout.gap !== undefined) {
      lines.push(`- gap: ${node.layout.gap}`);
    }

    if (node.layout.padding !== undefined) {
      lines.push(`- padding: ${node.layout.padding.top}/${node.layout.padding.right}/${node.layout.padding.bottom}/${node.layout.padding.left}`);
    }
  }

  lines.push("", "## Elements");
  node.children?.forEach((child) => appendElement(lines, child, 0));

  return `${lines.join("\n")}\n`;
}

function appendElement(lines: string[], node: DistilledNode, depth: number): void {
  const indent = "  ".repeat(depth);
  const text = node.text === undefined ? "" : `: ${node.text}`;
  lines.push(`${indent}- ${node.role} (${node.type})${text}`);
  node.children?.forEach((child) => appendElement(lines, child, depth + 1));
}
