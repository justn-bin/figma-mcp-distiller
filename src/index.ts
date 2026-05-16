export type {
  FigmaColor,
  FigmaLayoutMode,
  FigmaNode,
  FigmaNodeType,
  FigmaPaint,
  FigmaRectangle,
  FigmaTypeStyle,
} from "./types/figma.js";
export type {
  DistillationMode,
  DistillationOptions,
  DistilledLayout,
  DistilledNode,
  DistilledNodeType,
  DistilledSchema,
  DistilledSchemaVersion,
  LayoutDirection,
  SemanticRole,
} from "./types/distilled.js";

export { DISTILLED_SCHEMA } from "./types/distilled.js";
export { distillNode } from "./distill/pipeline.js";
export { inferLayout } from "./distill/layout.js";
export { pruneTree } from "./distill/prune.js";
export { inferRole } from "./distill/roles.js";
export { toCompactJson } from "./output/compact-json.js";
