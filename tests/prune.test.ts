import { describe, expect, it } from "vitest";
import { loginCardFixture } from "../src/fixtures/login-card.js";
import { modalFixture } from "../src/fixtures/modal.js";
import { pruneTree } from "../src/distill/prune.js";

function collectIds(node: NonNullable<ReturnType<typeof pruneTree>>): string[] {
  return [node.id, ...(node.children?.flatMap((child) => collectIds(child)) ?? [])];
}

describe("pruneTree", () => {
  it("removes hidden nodes, empty frames, and redundant wrappers", () => {
    const pruned = pruneTree(loginCardFixture);

    expect(pruned).not.toBeNull();

    if (pruned === null) {
      return;
    }

    expect(collectIds(pruned)).toEqual(["1:1", "1:2", "1:3", "1:4", "1:8", "1:9"]);
  });

  it("prunes modal action wrappers and hidden decoration", () => {
    const pruned = pruneTree(modalFixture);

    expect(pruned).not.toBeNull();

    if (pruned === null) {
      return;
    }

    expect(collectIds(pruned)).toEqual(["3:1", "3:2", "3:3", "3:5", "3:6"]);
  });
});
