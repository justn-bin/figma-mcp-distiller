# Figma Desktop MCP Before/After Verification

This document records the real before/after behavior for Figma Desktop MCP `get_metadata` input.

## Setup

- Figma Desktop MCP endpoint: `http://127.0.0.1:3845/mcp`
- Figma MCP tool used: `get_metadata`
- Node ID used: `1112:6849`
- Selected node name: `로드맵 추가`
- Metadata payload size: `3187` characters

The metadata returned by Figma Desktop MCP is XML-like text, not raw Figma REST JSON.

```xml
<frame id="1112:6849" name="로드맵 추가" x="3280" y="1291" width="1440" height="1043">
  ...
</frame>
```

## Before

Commit: `033ce93` (`docs: document MCP distiller usage`)

The package received real Figma Desktop MCP metadata successfully, but failed when the metadata string was passed to the distiller tool path.

Command path:

```ts
const metadata = await client.callTool({ name: "get_metadata", arguments: { nodeId: "1112:6849" } });
const text = metadata.content.find((item) => item.type === "text")?.text;
getCompactNode({ node: text });
```

Result:

```json
{
  "version": "before-033ce93",
  "ok": false,
  "metadataChars": 3187,
  "metadataPreview": "<frame id=\"1112:6849\" name=\"로드맵 추가\" x=\"3280\" y=\"1291\" width=\"1440\" height=\"1043\"",
  "error": "Cannot use 'in' operator to search for 'id' in <frame ...>"
}
```

Why it failed:

- `parseFigmaInput` expected REST-style Figma JSON.
- Figma Desktop MCP returned XML-like text.
- The string was treated like a Figma input object and crashed at the object-shape check.

## After

Commit: `bb39b05` (`docs: document desktop MCP metadata support`)

The same real Figma Desktop MCP metadata now passes through `adaptFigmaMcpContext`, converts to `FigmaNode`, and works through `getCompactNode`.

Command path:

```ts
const metadata = await client.callTool({ name: "get_metadata", arguments: { nodeId: "1112:6849" } });
const text = metadata.content.find((item) => item.type === "text")?.text;
const node = adaptFigmaMcpContext(text);
const compact = getCompactNode({ node: text }).structuredContent;
```

Result from the first after comparison:

```json
{
  "version": "after-bb39b05",
  "ok": true,
  "metadataChars": 3187,
  "adapted": {
    "id": "1112:6849",
    "name": "로드맵 추가",
    "type": "FRAME",
    "childCount": 2,
    "rootX": 3280,
    "firstChildX": 3280
  },
  "distilledPadding": {
    "top": 0,
    "right": 0,
    "bottom": 0,
    "left": 0
  },
  "compact": {
    "name": "로드맵 추가",
    "role": "root",
    "childCount": 2
  }
}
```

Result from the repeat after run:

```json
{
  "ok": true,
  "commit": "bb39b05",
  "metadataChars": 3187,
  "adapted": {
    "id": "1112:6849",
    "name": "로드맵 추가",
    "type": "FRAME",
    "childCount": 2,
    "rootX": 3280,
    "firstChildX": 3280
  },
  "distilledPadding": {
    "top": 0,
    "right": 0,
    "bottom": 0,
    "left": 0
  },
  "compact": {
    "name": "로드맵 추가",
    "role": "root",
    "childCount": 2
  }
}
```

## What Changed

- `adaptFigmaMcpContext` now accepts REST-style Figma JSON or Figma Desktop MCP metadata text.
- `parseFigmaMcpMetadata` converts XML-like metadata text into the existing `FigmaNode` shape.
- Parent-relative MCP coordinates are normalized into absolute coordinates for `absoluteBoundingBox`.
- Parser limits protect against oversized metadata, excessive nodes, deep nesting, and oversized attributes/text.
- MCP tool handlers route all `node` input through `adaptFigmaMcpContext`.

## Verification

After the change:

```text
npm test
3 test files passed, 14 tests passed
```

The before comparison worktree was removed after the comparison, and the main worktree remained on `main`.

## Conclusion

The behavior is fixed.

- Before: real Figma Desktop MCP metadata caused a runtime failure.
- After: the same metadata is adapted, distilled, and returned as compact structured output.
- Repeat after run: still passes with the same real MCP endpoint and node ID.
