import { parseFigmaInput } from "./parser.js";
import type { FigmaInput } from "./parser.js";
import type { FigmaNode } from "../types/figma.js";

export function adaptFigmaMcpContext(context: FigmaInput): FigmaNode {
  return parseFigmaInput(context);
}
