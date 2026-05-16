import type { DistilledNode } from "../types/distilled.js";

export function toCompactJson(node: DistilledNode): string {
  return JSON.stringify(node, null, 2);
}
