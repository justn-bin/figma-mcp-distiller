# figma-mcp-distiller

Distills raw Figma node trees and Figma API/MCP payloads into compact semantic specs for AI code generation.

## What It Does

`figma-mcp-distiller` turns verbose Figma node data into smaller, code-oriented representations:

1. Parses raw Figma node trees, Figma file responses, and Figma nodes responses.
2. Prunes hidden nodes, empty structural noise, and redundant wrappers.
3. Infers layout direction, spacing, padding, semantic roles, and component intent.
4. Emits compact JSON, markdown summaries, prompt-ready briefs, and design token candidates.
5. Exposes the same behavior through a local MCP stdio server.

## Distillation Modes

- `compact`: semantic structure only. Omits style metadata for the smallest output.
- `balanced`: includes useful style signals such as fills, radius, and typography.
- `strict`: includes balanced output plus stricter details such as strokes.

```ts
import { distillNode } from "figma-mcp-distiller";

const distilled = distillNode(figmaNode, { mode: "balanced" });
```

## Outputs

The public API includes helpers for several downstream uses:

- `toCompactJson(node)`: stable compact JSON string.
- `toMarkdownSummary(node)`: layout and element hierarchy markdown.
- `extractDesignTokens(node)`: color, spacing, radius, and typography candidates.
- `toCodegenBrief(node)`: structured implementation brief.
- `toPromptReadySpec(node)`: prompt-ready text for code generation.
- `fitToTokenBudget(node, maxTokens)`: best-effort context trimming by estimated tokens.

```ts
import {
  distillNode,
  extractDesignTokens,
  toPromptReadySpec,
} from "figma-mcp-distiller";

const distilled = distillNode(figmaNode, { mode: "strict" });
const tokens = extractDesignTokens(distilled);
const prompt = toPromptReadySpec(distilled);
```

## Figma Input Support

Use `parseFigmaInput` when input may come from Figma REST-style surfaces:

- raw node: `{ id, name, type, ... }`
- file response: `{ document }`
- nodes response: `{ nodes: { [id]: { document } } }`

Use `adaptFigmaMcpContext` for inputs that may also include Figma Desktop MCP `get_metadata` text.

```ts
import { parseFigmaInput, distillNode } from "figma-mcp-distiller";

const node = parseFigmaInput(figmaResponse);
const distilled = distillNode(node, { mode: "compact" });
```

`FigmaApiClient` can fetch and normalize file or node responses from the Figma REST API:

```ts
import { FigmaApiClient } from "figma-mcp-distiller";

const client = new FigmaApiClient({ accessToken: process.env.FIGMA_TOKEN! });
const node = await client.getNode("fileKey", "1:2");
```

## MCP Server

Build the package, then start the stdio MCP server:

```sh
npm run build
node dist/src/mcp/cli.js
```

The package also exposes a bin entry after install:

```sh
figma-mcp-distiller
```

Available MCP tools:

- `get_compact_node`: returns the distilled JSON node.
- `get_layout_summary`: returns a markdown layout and element summary.
- `get_design_tokens`: returns token candidates from balanced output by default.
- `get_codegen_brief`: returns a structured codegen brief and prompt text.
- `get_context_budgeted`: returns distilled context trimmed to a token budget.

All tools accept:

```json
{
  "node": { "id": "1:1", "name": "Example", "type": "FRAME" },
  "mode": "balanced"
}
```

`get_context_budgeted` also accepts `maxTokens`.

## Scripts

```sh
npm run build
npm run typecheck
npm test
```

## Development Notes

- The current MCP input schema intentionally accepts unknown `node` payloads, then normalizes REST-style JSON or Figma Desktop MCP metadata text through `adaptFigmaMcpContext`.
- Token budgeting is best-effort: large leaf nodes can still exceed the requested budget and report `truncated: true`.
- Figma Desktop MCP `get_metadata` returns XML-like text, not raw Figma REST JSON; validation should preserve that shape.
