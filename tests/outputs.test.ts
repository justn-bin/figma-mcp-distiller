import { describe, expect, it } from "vitest";
import { modalFixture } from "../src/fixtures/modal.js";
import { navbarFixture } from "../src/fixtures/navbar.js";
import { productCardFixture } from "../src/fixtures/product-card.js";
import { fitToTokenBudget } from "../src/distill/budget.js";
import { distillNode } from "../src/distill/pipeline.js";
import { extractDesignTokens } from "../src/distill/tokens.js";
import { adaptFigmaMcpContext, parseFigmaMcpMetadata } from "../src/figma/mcp-adapter.js";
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

const desktopMcpMetadata = `<frame id="1112:6849" name="로드맵 추가" x="3280" y="1291" width="1440" height="1043">
  <instance id="1112:6850" name="Sidebar" x="0" y="0" width="240" height="1043" />
  <frame id="1112:6851" name="Frame 304" x="240" y="0" width="1200" height="1043">
    <text id="1112:6852" name="Title &amp; subtitle" x="80" y="40" width="260" height="32" characters="로드맵" />
  </frame>
</frame>`;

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

  it("adapts Figma Desktop MCP metadata text", () => {
    const node = parseFigmaMcpMetadata(desktopMcpMetadata);

    expect(node).toMatchObject({
      id: "1112:6849",
      name: "로드맵 추가",
      type: "FRAME",
      absoluteBoundingBox: { x: 3280, y: 1291, width: 1440, height: 1043 },
    });
    expect(node.children?.[0]).toMatchObject({
      id: "1112:6850",
      name: "Sidebar",
      type: "INSTANCE",
      absoluteBoundingBox: { x: 3280, y: 1291, width: 240, height: 1043 },
    });
    expect(node.children?.[1]).toMatchObject({
      id: "1112:6851",
      absoluteBoundingBox: { x: 3520, y: 1291, width: 1200, height: 1043 },
    });
    expect(node.children?.[1]?.children?.[0]).toMatchObject({
      id: "1112:6852",
      name: "Title & subtitle",
      type: "TEXT",
      characters: "로드맵",
      absoluteBoundingBox: { x: 3600, y: 1331, width: 260, height: 32 },
    });
    expect(distillNode(node).layout?.padding).toEqual({ top: 0, right: 0, bottom: 0, left: 0 });
    expect(adaptFigmaMcpContext(desktopMcpMetadata).name).toBe("로드맵 추가");
  });

  it("rejects unsupported MCP metadata inputs", () => {
    expect(() => adaptFigmaMcpContext(42)).toThrow("expected metadata text or Figma input object");
    expect(() => parseFigmaMcpMetadata("plain text")).toThrow("expected XML-like node metadata");
    expect(() => parseFigmaMcpMetadata(`<frame id="1:1" name="${"x".repeat(20_001)}" />`)).toThrow("attribute value exceeds");
  });

  it("executes MCP tool handlers directly", () => {
    expect(getCompactNode({ node: productCardFixture }).structuredContent).toMatchObject({ name: "Product Card" });
    expect(getLayoutSummary({ node: modalFixture }).content[0]).toMatchObject({ type: "text" });
    expect(getDesignTokens({ node: productCardFixture }).structuredContent).toMatchObject({ colors: ["#3366cc", "#ffffff"] });
    expect(getCodegenBrief({ node: modalFixture }).structuredContent).toMatchObject({ component: "Settings Modal" });
    expect(getContextBudgeted({ node: navbarFixture, maxTokens: 80 }).structuredContent).toMatchObject({ maxTokens: 80 });
    expect(getCompactNode({ node: desktopMcpMetadata }).structuredContent).toMatchObject({ name: "로드맵 추가" });
  });
});
