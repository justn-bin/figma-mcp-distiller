import type { FigmaNode } from "../types/figma.js";

export interface FigmaFileResponse {
  document?: FigmaNode;
}

export interface FigmaNodesResponse {
  nodes?: Record<string, { document?: FigmaNode }>;
}

export type FigmaInput = FigmaNode | FigmaFileResponse | FigmaNodesResponse;

export function parseFigmaInput(input: FigmaInput): FigmaNode {
  if (isFigmaNode(input)) {
    return input;
  }

  if ("document" in input && input.document !== undefined) {
    return input.document;
  }

  if ("nodes" in input && input.nodes !== undefined) {
    const firstNode = Object.values(input.nodes).find((entry) => entry.document !== undefined)?.document;

    if (firstNode !== undefined) {
      return firstNode;
    }
  }

  throw new Error("Unable to parse Figma input: expected a node, file response, or nodes response.");
}

function isFigmaNode(input: FigmaInput): input is FigmaNode {
  return "id" in input && "name" in input && "type" in input;
}
