import { parseFigmaInput } from "./parser.js";
import type { FigmaInput } from "./parser.js";
import type { FigmaNode, FigmaNodeType, FigmaRectangle } from "../types/figma.js";

export type FigmaMcpContext = FigmaInput | string;

const MAX_METADATA_BYTES = 1_000_000;
const MAX_METADATA_NODES = 10_000;
const MAX_METADATA_DEPTH = 200;
const MAX_ATTRIBUTE_VALUE_LENGTH = 20_000;
const MAX_TEXT_CHARACTERS_LENGTH = 20_000;

interface MetadataElement {
  tag: string;
  node: FigmaNode;
}

export function adaptFigmaMcpContext(context: unknown): FigmaNode {
  if (typeof context === "string") {
    return parseFigmaMcpMetadata(context);
  }

  if (typeof context !== "object" || context === null) {
    throw new Error("Unable to adapt Figma MCP context: expected metadata text or Figma input object.");
  }

  return parseFigmaInput(context as FigmaInput);
}

export function parseFigmaMcpMetadata(metadata: string): FigmaNode {
  if (metadata.length > MAX_METADATA_BYTES) {
    throw new Error("Unable to parse Figma MCP metadata: metadata exceeds the maximum supported size.");
  }

  const stack: MetadataElement[] = [];
  let root: FigmaNode | undefined;
  let nodeCount = 0;
  const tagPattern = /<\/?([A-Za-z_][\w-]*)([^>]*)>/g;

  for (const match of metadata.matchAll(tagPattern)) {
    const [rawTag, tagName, rawAttributes] = match;
    const isClosing = rawTag.startsWith("</");

    if (isClosing) {
      closeElement(stack, tagName);
      continue;
    }

    nodeCount += 1;

    if (nodeCount > MAX_METADATA_NODES) {
      throw new Error("Unable to parse Figma MCP metadata: metadata exceeds the maximum supported node count.");
    }

    const parent = stack.at(-1)?.node;
    const node = toNode(tagName, parseAttributes(rawAttributes), parent);

    if (parent !== undefined) {
      (parent.children ??= []).push(node);
    } else if (root === undefined) {
      root = node;
    }

    if (!rawTag.endsWith("/>")) {
      if (stack.length + 1 > MAX_METADATA_DEPTH) {
        throw new Error("Unable to parse Figma MCP metadata: metadata exceeds the maximum supported depth.");
      }

      stack.push({ tag: tagName, node });
    }
  }

  if (root === undefined) {
    throw new Error("Unable to parse Figma MCP metadata: expected XML-like node metadata.");
  }

  return root;
}

function closeElement(stack: MetadataElement[], tagName: string): void {
  while (stack.length > 0) {
    const current = stack.pop();

    if (current?.tag === tagName) {
      return;
    }
  }
}

function toNode(tagName: string, attributes: Record<string, string>, parent: FigmaNode | undefined): FigmaNode {
  const id = attributes.id;
  const name = attributes.name;

  if (id === undefined || name === undefined) {
    throw new Error("Unable to parse Figma MCP metadata: every node must include id and name attributes.");
  }

  const node: FigmaNode = {
    id,
    name,
    type: toFigmaNodeType(tagName),
  };
  const bounds = toBounds(attributes, parent?.absoluteBoundingBox);

  if (bounds !== undefined) {
    node.absoluteBoundingBox = bounds;
  }

  if (attributes.characters !== undefined) {
    if (attributes.characters.length > MAX_TEXT_CHARACTERS_LENGTH) {
      throw new Error("Unable to parse Figma MCP metadata: text exceeds the maximum supported length.");
    }

    node.characters = attributes.characters;
  }

  return node;
}

function parseAttributes(rawAttributes: string): Record<string, string> {
  const attributes: Record<string, string> = {};
  const attributePattern = /([\w:-]+)="([^"]*)"/g;

  for (const [, key, value] of rawAttributes.matchAll(attributePattern)) {
    if (value.length > MAX_ATTRIBUTE_VALUE_LENGTH) {
      throw new Error("Unable to parse Figma MCP metadata: attribute value exceeds the maximum supported length.");
    }

    attributes[key] = decodeXmlEntities(value);
  }

  return attributes;
}

function toBounds(attributes: Record<string, string>, parentBounds: FigmaRectangle | undefined): FigmaRectangle | undefined {
  const x = toNumber(attributes.x);
  const y = toNumber(attributes.y);
  const width = toNumber(attributes.width);
  const height = toNumber(attributes.height);

  if (x === undefined || y === undefined || width === undefined || height === undefined) {
    return undefined;
  }

  return {
    x: parentBounds === undefined ? x : parentBounds.x + x,
    y: parentBounds === undefined ? y : parentBounds.y + y,
    width,
    height,
  };
}

function toNumber(value: string | undefined): number | undefined {
  if (value === undefined) {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function toFigmaNodeType(tagName: string): FigmaNodeType {
  switch (tagName.toLowerCase()) {
    case "document":
      return "DOCUMENT";
    case "canvas":
      return "CANVAS";
    case "frame":
      return "FRAME";
    case "group":
      return "GROUP";
    case "component":
      return "COMPONENT";
    case "component_set":
    case "component-set":
      return "COMPONENT_SET";
    case "instance":
      return "INSTANCE";
    case "text":
      return "TEXT";
    case "rectangle":
      return "RECTANGLE";
    case "ellipse":
      return "ELLIPSE";
    case "vector":
      return "VECTOR";
    default:
      return "FRAME";
  }
}

function decodeXmlEntities(value: string): string {
  return value
    .replaceAll("&quot;", "\"")
    .replaceAll("&apos;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&");
}
