# figma-mcp-distiller

Distills raw Figma node trees into compact semantic specs for AI code generation.

## v0.1 Scope

The first milestone focuses on the core distillation pipeline only:

1. Parse a raw Figma-like node tree fixture.
2. Prune hidden and empty structural noise.
3. Infer basic layout intent.
4. Infer basic semantic roles.
5. Emit compact JSON.

MCP transport and live Figma API integration are intentionally deferred until the core pipeline is testable.

## Scripts

```sh
npm run build
npm run typecheck
npm test
```
