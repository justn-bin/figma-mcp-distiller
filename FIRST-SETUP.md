# figma-mcp-distiller

## Product Overview

figma-mcp-distiller는:

```txt
Figma MCP raw context를
AI code generation에 적합한 compact semantic context로 변환하는 MCP wrapper
```

이다.

핵심 문제:

```txt
Figma MCP
→ context 너무 큼
→ layer noise 많음
→ token 낭비 심함
→ dirty Figma file에 취약
→ AI가 layout intent보다 raw node tree에 매몰됨
```

figma-mcp-distiller의 역할:

```txt
Figma raw data
→ semantic extraction
→ context reduction
→ token optimization
→ codegen-oriented spec generation
```

---

# Core Vision

이 프로젝트의 목표는:

```txt
Figma JSON 압축
```

이 아니다.

진짜 목표:

```txt
디자인의 의도를 추출해서
LLM이 구현 가능한 구조로 재정리하는 것
```

이다.

---

# Problem Statement

현재 Figma MCP workflow:

```txt
Figma MCP
→ gigantic raw node tree
→ Claude/Codex
→ token waste
→ inconsistent generation
```

문제:

```txt
- unnecessary layers
- duplicated styles
- dirty auto layout
- deeply nested frames
- variant noise
- irrelevant metadata
- rate limit pressure
- token explosion
```

---

# Solution

figma-mcp-distiller:

```txt
Figma MCP
→ distiller
→ compact semantic design spec
→ Claude/Codex/OpenCode
```

---

# Positioning

NOT:

```txt
Figma exporter
```

NOT:

```txt
design-to-code AI
```

Closer to:

```txt
Design Context Distillation Layer
```

---

# Primary Goals

## 1. Reduce Token Usage

Raw Figma MCP context를:

```txt
semantic summary
```

로 변환.

---

## 2. Improve Code Generation Quality

LLM이:

```txt
absolute coordinates
```

보다:

```txt
layout intent
```

를 이해하게 만든다.

---

## 3. Preserve Important Design Semantics

보존 대상:

```txt
layout hierarchy
auto layout intent
component relationships
design tokens
spacing system
typography roles
```

---

## 4. Framework-aware Output

출력은:

```txt
React
Tailwind
shadcn
Next.js
React Native
```

등 코드 생성에 최적화되어야 한다.

---

# Initial Scope (v0.1)

## Supported Inputs

```txt
Figma node
Figma frame
Figma component
Figma component set
```

---

## Supported Outputs

```txt
Compact JSON
Markdown summary
Prompt-ready spec
```

---

## Supported AI Clients

```txt
Claude Code
Codex
OpenCode
Cursor
```

---

# Core Architecture

## Pipeline

```txt
Figma API / MCP
→ Raw Node Tree
→ Pruning
→ Semantic Extraction
→ Layout Analysis
→ Token Extraction
→ Compact Spec Generation
→ AI Client
```

---

# High-level System Architecture

```txt
Claude/Codex/OpenCode
        ↓
figma-mcp-distiller MCP
        ↓
Figma MCP or Figma API
        ↓
Figma Design File
```

---

# Core Concepts

## 1. Raw Node Tree

Original Figma node structure.

Preserved internally.

Never directly exposed to AI unless explicitly requested.

---

## 2. Distilled Context

Compact semantic representation.

Example:

```json
{
  "component": "LoginCard",
  "layout": {
    "direction": "column",
    "padding": 24,
    "gap": 16
  },
  "elements": [
    {
      "role": "title",
      "type": "text",
      "content": "로그인"
    },
    {
      "role": "email_input",
      "type": "input"
    },
    {
      "role": "submit",
      "type": "button"
    }
  ]
}
```

---

## 3. Context Budgeting

AI context window를 고려해:

```txt
maxTokens
```

기준으로 자동 압축.

---

## 4. Semantic Roles

Raw layer names보다:

```txt
button
title
card
navigation
hero section
input field
modal
```

같은 semantic role 추출.

---

# Distillation Modes

## compact

최소 context.

목표:

```txt
minimum tokens
maximum structure
```

보존:

```txt
layout hierarchy
semantic roles
major spacing
```

---

## balanced

기본 권장.

보존:

```txt
layout
styles
important typography
component structure
```

---

## strict

거의 raw에 가까움.

보존:

```txt
pixel values
more style metadata
layout precision
```

---

# Core Features

## 1. Layout Distillation

목표:

```txt
absolute coordinates
→ layout intent
```

예:

```txt
x=32,y=48,width=300
```

보다:

```txt
vertical stack
padding 24
gap 16
```

을 우선.

---

## 2. Layer Pruning

자동 제거:

```txt
hidden layers
redundant wrappers
decorative noise
empty frames
irrelevant metadata
```

---

## 3. Token Extraction

추출 대상:

```txt
colors
spacing
radius
typography
shadow
```

---

## 4. Component Mapping

목표:

```txt
raw frame
→ likely React component intent
```

예:

```txt
rectangle + text
→ button
```

---

## 5. Codebase-aware Suggestions

Future feature.

예:

```txt
Use existing Button component.
Use Card from shadcn.
Avoid duplicate Input implementation.
```

---

# MCP Tools

## get_compact_node

Returns compact semantic spec.

---

## get_layout_summary

Returns layout hierarchy.

---

## get_design_tokens

Returns extracted token candidates.

---

## get_codegen_brief

Returns implementation-oriented summary.

Example:

```txt
Use flex column.
Prefer existing Button component.
Use Tailwind spacing scale.
```

---

## get_context_budgeted

Returns context compressed to token limit.

---

# Repository Structure

```txt
figma-mcp-distiller/
├─ package.json
├─ tsconfig.json
├─ README.md
├─ src/
│  ├─ mcp/
│  │  ├─ server.ts
│  │  ├─ tools.ts
│  │  └─ transport.ts
│  ├─ figma/
│  │  ├─ api.ts
│  │  ├─ mcp_adapter.ts
│  │  └─ parser.ts
│  ├─ distill/
│  │  ├─ prune.ts
│  │  ├─ semantics.ts
│  │  ├─ layout.ts
│  │  ├─ tokens.ts
│  │  ├─ roles.ts
│  │  └─ budget.ts
│  ├─ output/
│  │  ├─ compact_json.ts
│  │  ├─ markdown.ts
│  │  └─ prompt.ts
│  ├─ utils/
│  │  ├─ tree.ts
│  │  └─ token_estimate.ts
│  └─ config.ts
└─ tests/
```

---

# Recommended Stack

## Language

```txt
TypeScript
```

이유:

```txt
MCP ecosystem compatibility
Figma ecosystem alignment
Node tooling friendliness
```

---

## Runtime

```txt
Node.js
```

---

## MCP SDK

```txt
@modelcontextprotocol/sdk
```

---

# Output Examples

## Compact JSON

```json
{
  "name": "LoginCard",
  "intent": "login form",
  "layout": {
    "direction": "column",
    "padding": 24,
    "gap": 16,
    "radius": 20
  },
  "elements": [
    {
      "role": "title",
      "type": "text",
      "content": "로그인"
    },
    {
      "role": "email",
      "type": "input"
    },
    {
      "role": "submit",
      "type": "button"
    }
  ]
}
```

---

## Markdown Output

```md
# LoginCard

Layout:
- vertical stack
- padding: 24
- gap: 16

Elements:
- title text
- email input
- submit button
```

---

# Initial Development Roadmap

## v0.1

```txt
Figma API integration
Raw node parsing
Layer pruning
Compact JSON output
```

---

## v0.2

```txt
MCP server
Context budgeting
Markdown output
```

---

## v0.3

```txt
Semantic role extraction
Layout summarization
Token extraction
```

---

## v0.4

```txt
Codegen brief generation
Tailwind-aware output
shadcn hints
```

---

## v0.5

```txt
Codebase-aware component mapping
Existing component reuse hints
```

---

# Non Goals

초기에는 제외:

```txt
Direct React code generation
Visual rendering
Figma editing
Design syncing
Multi-user collaboration
```

---

# Performance Goals

## compact mode

```txt
Reduce token usage by 70%+
```

---

## balanced mode

```txt
Maintain design intent while reducing token usage
```

---

# Long-term Vision

현재:

```txt
Figma → raw context → LLM
```

목표:

```txt
Figma
→ distilled semantic context
→ implementation-aware design spec
→ LLM
```

즉:

```txt
Design
→ distilled intent
→ implementation
```

pipeline 구축.
