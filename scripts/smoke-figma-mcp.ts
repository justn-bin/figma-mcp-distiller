#!/usr/bin/env node
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";

const desktopMcpMetadata = `<frame id="1112:6849" name="로드맵 추가" x="3280" y="1291" width="1440" height="1043">
  <instance id="1112:6850" name="Sidebar" x="0" y="0" width="240" height="1043" />
  <frame id="1112:6851" name="Frame 304" x="240" y="0" width="1200" height="1043">
    <text id="1112:6852" name="Title &amp; subtitle" x="80" y="40" width="260" height="32" characters="로드맵" />
  </frame>
</frame>`;

const expectedTools = [
  "get_compact_node",
  "get_layout_summary",
  "get_design_tokens",
  "get_codegen_brief",
  "get_context_budgeted",
];

async function main(): Promise<void> {
  const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
  const serverPath = join(projectRoot, "dist/src/mcp/cli.js");
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [serverPath],
    cwd: projectRoot,
    stderr: "pipe",
  });
  const client = new Client({ name: "figma-mcp-distiller-smoke", version: "0.1.0" });

  try {
    await client.connect(transport);

    const listedTools = await client.listTools();
    const toolNames = listedTools.tools.map((tool) => tool.name).sort();
    for (const toolName of expectedTools) {
      assert(toolNames.includes(toolName), `missing MCP tool: ${toolName}`);
    }

    const compact = await client.callTool({
      name: "get_compact_node",
      arguments: { node: desktopMcpMetadata, mode: "balanced" },
    });
    const compactNode = getStructuredContent(compact, "get_compact_node");
    assert(compactNode.name === "로드맵 추가", "compact node name mismatch");
    assert(compactNode.type === "frame", "compact node type mismatch");
    assert(compactNode.role === "root", "compact node role mismatch");
    assert(Array.isArray(compactNode.children) && compactNode.children.length === 2, "compact children mismatch");

    const layout = await client.callTool({
      name: "get_layout_summary",
      arguments: { node: desktopMcpMetadata, mode: "balanced" },
    });
    const layoutSummary = getStructuredContent(layout, "get_layout_summary");
    assert(typeof layoutSummary.markdown === "string", "layout summary missing markdown");
    assert(layoutSummary.markdown.includes("로드맵 추가"), "layout summary missing frame name");

    const brief = await client.callTool({
      name: "get_codegen_brief",
      arguments: { node: desktopMcpMetadata, mode: "balanced" },
    });
    const codegenBrief = getStructuredContent(brief, "get_codegen_brief");
    assert(codegenBrief.component === "로드맵 추가", "codegen brief component mismatch");

    const budgeted = await client.callTool({
      name: "get_context_budgeted",
      arguments: { node: desktopMcpMetadata, mode: "compact", maxTokens: 120 },
    });
    const budgetResult = getStructuredContent(budgeted, "get_context_budgeted");
    assert(budgetResult.maxTokens === 120, "budget result maxTokens mismatch");
    assert(budgetResult.node !== undefined, "budget result missing node");

    console.log("Figma MCP distiller smoke passed");
    console.log(`Tools: ${toolNames.join(", ")}`);
    console.log(`Component: ${String(compactNode.name)}`);
    console.log(`Children: ${String((compactNode.children as unknown[]).length)}`);
  } finally {
    await transport.close();
  }
}

type ToolResult = Awaited<ReturnType<Client["callTool"]>>;

function getStructuredContent(result: ToolResult, toolName: string): Record<string, unknown> {
  if (!("structuredContent" in result) || !isRecord(result.structuredContent)) {
    throw new Error(`${toolName} did not return structuredContent`);
  }

  return result.structuredContent;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function assert(condition: boolean, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
