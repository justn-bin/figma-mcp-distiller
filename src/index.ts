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
  CodegenBrief,
  DesignTokenSet,
  DistillationMode,
  DistillationOptions,
  DistilledLayout,
  DistilledNode,
  DistilledNodeType,
  DistilledSchema,
  DistilledSchemaVersion,
  DistilledStyle,
  LayoutDirection,
  SemanticRole,
} from "./types/distilled.js";
export type { FigmaApiClientOptions } from "./figma/api.js";
export type { FigmaMcpContext } from "./figma/mcp-adapter.js";
export type { FigmaFileResponse, FigmaInput, FigmaNodesResponse } from "./figma/parser.js";
export type { BudgetResult } from "./distill/budget.js";

export { FigmaApiClient } from "./figma/api.js";
export { adaptFigmaMcpContext, parseFigmaMcpMetadata } from "./figma/mcp-adapter.js";
export { parseFigmaInput } from "./figma/parser.js";
export { DISTILLED_SCHEMA } from "./types/distilled.js";
export { fitToTokenBudget } from "./distill/budget.js";
export { distillNode } from "./distill/pipeline.js";
export { inferLayout } from "./distill/layout.js";
export { pruneTree } from "./distill/prune.js";
export { inferRole } from "./distill/roles.js";
export { extractDesignTokens } from "./distill/tokens.js";
export { toCompactJson } from "./output/compact-json.js";
export { toMarkdownSummary } from "./output/markdown.js";
export { toCodegenBrief, toPromptReadySpec } from "./output/prompt.js";
export { createDistillerServer, startStdioServer } from "./mcp/server.js";
export {
  getCodegenBrief,
  getCompactNode,
  getContextBudgeted,
  getDesignTokens,
  getLayoutSummary,
} from "./mcp/tools.js";
