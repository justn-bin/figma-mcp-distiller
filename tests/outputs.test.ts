import { describe, expect, it } from "vitest";
import { modalFixture } from "../src/fixtures/modal.js";
import { navbarFixture } from "../src/fixtures/navbar.js";
import { productCardFixture } from "../src/fixtures/product-card.js";
import { fitToTokenBudget } from "../src/distill/budget.js";
import { distillNode } from "../src/distill/pipeline.js";
import { extractDesignTokens } from "../src/distill/tokens.js";
import { parseFigmaInput } from "../src/figma/parser.js";
import {
  getCodegenBrief,
  getCompactNode,
  getContextBudgeted,
  getDesignTokens,
  getLayoutSummary,
} from "../src/mcp/tools.js";
import { toMarkdownSummary } from "../src/output/markdown.js";
import { toCodegenBrief, toPromptReadySpec } from "../src/output/prompt.js";

describe("expanded outputs", () => {
  it("supports compact, balanced, and strict distillation modes", () => {
    expect(distillNode(productCardFixture, { mode: "compact" }).style).toBeUndefined();
    expect(distillNode(productCardFixture, { mode: "balanced" }).style?.fills).toEqual(["#ffffff"]);
    expect(distillNode(productCardFixture, { mode: "strict" }).style?.strokes).toEqual(["#e6e6e6"]);
  });

  it("extracts token candidates from balanced output", () => {
    expect(extractDesignTokens(distillNode(productCardFixture, { mode: "strict" }))).toMatchObject({
      colors: ["#3366cc", "#e6e6e6", "#ffffff"],
      radius: [10, 14, 18],
      spacing: [10, 12, 16],
    });
  });

  it("emits markdown and prompt-ready codegen briefs", () => {
    const distilled = distillNode(modalFixture, { mode: "balanced" });

    expect(toMarkdownSummary(distilled)).toContain("# Settings Modal");
    expect(toCodegenBrief(distilled).recommendations).toContain("Map button roles to the project button component when available.");
    expect(toPromptReadySpec(distilled)).toContain("Implement Settings Modal.");
  });

  it("fits context to a token budget", () => {
    const result = fitToTokenBudget(distillNode(navbarFixture), 80);

    expect(result.maxTokens).toBe(80);
    expect(result.estimatedTokens).toBeLessThanOrEqual(80);
  });

  it("parses Figma node and nodes API response shapes", () => {
    expect(parseFigmaInput(productCardFixture).id).toBe("4:1");
    expect(parseFigmaInput({ document: modalFixture }).id).toBe("3:1");
    expect(parseFigmaInput({ nodes: { "2:1": { document: navbarFixture } } }).id).toBe("2:1");
  });

  it("executes MCP tool handlers directly", () => {
    expect(getCompactNode({ node: productCardFixture }).structuredContent).toMatchObject({ name: "Product Card" });
    expect(getLayoutSummary({ node: modalFixture }).content[0]).toMatchObject({ type: "text" });
    expect(getDesignTokens({ node: productCardFixture }).structuredContent).toMatchObject({ colors: ["#3366cc", "#ffffff"] });
    expect(getCodegenBrief({ node: modalFixture }).structuredContent).toMatchObject({ component: "Settings Modal" });
    expect(getContextBudgeted({ node: navbarFixture, maxTokens: 80 }).structuredContent).toMatchObject({ maxTokens: 80 });
  });
});
