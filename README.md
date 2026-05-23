# figma-mcp-distiller

Distills raw Figma node trees and Figma API/MCP payloads into compact semantic specs for AI code generation.

## Is This Usable Today?

Yes, for a specific workflow: reducing Figma Desktop MCP `get_metadata` output into compact structure that an agent can reason over before code generation.

This is useful when you want to:

- Pull a selected Figma frame through Figma Desktop MCP.
- Convert the XML-like `get_metadata` text into a normalized `FigmaNode` tree.
- Distill that tree into compact JSON, layout summaries, token candidates, or prompt-ready briefs.
- Keep LLM context smaller than raw Figma metadata.

The verified path is:

```text
Figma Desktop selection
  -> Figma Desktop MCP get_metadata
  -> adaptFigmaMcpContext(metadataText)
  -> distillNode(...)
  -> getCompactNode / getLayoutSummary / getCodegenBrief
```

This has been tested against a real Figma Desktop MCP selection. See [Figma Desktop MCP Before/After Verification](docs/figma-mcp-before-after.md).

What it is not yet:

- Not a full Figma-to-code generator by itself.
- Not a complete style extractor for Desktop MCP output.
- Not a replacement for Figma MCP `get_design_context`, which can return generated code and asset URLs.
- Not fully validated against every possible Figma Desktop MCP metadata shape.

A practical way to use it is to feed `get_metadata` into this distiller first, then use the compact output as planning/context for an implementation agent. Use Figma MCP `get_screenshot` or `get_design_context` alongside it when visual fidelity or generated code/assets matter.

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
import { adaptFigmaMcpContext, distillNode } from "figma-mcp-distiller";

const node = adaptFigmaMcpContext(figmaInputOrMcpMetadataText);
const distilled = distillNode(node, { mode: "compact" });
```

Use `parseFigmaInput` directly when you know the input is REST-style JSON:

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
npm run smoke:figma-mcp
```

`npm run smoke:figma-mcp` builds the package, starts the built stdio MCP server through an MCP client, sends Figma Desktop MCP-style `get_metadata` text to the registered tools, and verifies compact/layout/codegen/budgeted outputs.

## Development Notes

- The current MCP input schema intentionally accepts unknown `node` payloads, then normalizes REST-style JSON or Figma Desktop MCP metadata text through `adaptFigmaMcpContext`.
- Token budgeting is best-effort: large leaf nodes can still exceed the requested budget and report `truncated: true`.
- Figma Desktop MCP `get_metadata` returns XML-like text, not raw Figma REST JSON; validation should preserve that shape.
