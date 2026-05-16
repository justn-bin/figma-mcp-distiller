import { describe, expect, it } from "vitest";
import { loginCardFixture } from "../src/fixtures/login-card.js";
import { modalFixture } from "../src/fixtures/modal.js";
import { navbarFixture } from "../src/fixtures/navbar.js";
import { productCardFixture } from "../src/fixtures/product-card.js";
import { DISTILLED_SCHEMA } from "../src/types/distilled.js";
import { distillNode } from "../src/distill/pipeline.js";
import { toCompactJson } from "../src/output/compact-json.js";

describe("distillNode", () => {
  it("exposes the v0.1 mode contract", () => {
    expect(DISTILLED_SCHEMA).toEqual({
      version: "distilled-node/v0.1",
      modes: ["compact", "balanced", "strict"],
      defaultMode: "compact",
    });
  });

  it("keeps compact JSON stable for the login card fixture", () => {
    const compactJson = toCompactJson(distillNode(loginCardFixture, { mode: "compact" }));

    expect(compactJson).toMatchInlineSnapshot(`
      "{
        \"id\": \"1:1\",
        \"name\": \"LoginCard\",
        \"type\": \"frame\",
        \"role\": \"root\",
        \"layout\": {
          \"direction\": \"column\",
          \"gap\": 16,
          \"padding\": {
            \"top\": 24,
            \"right\": 24,
            \"bottom\": 24,
            \"left\": 24
          }
        },
        \"children\": [
          {
            \"id\": \"1:2\",
            \"name\": \"Title\",
            \"type\": \"text\",
            \"role\": \"title\",
            \"text\": \"로그인\"
          },
          {
            \"id\": \"1:3\",
            \"name\": \"Email Input\",
            \"type\": \"frame\",
            \"role\": \"input\",
            \"children\": [
              {
                \"id\": \"1:4\",
                \"name\": \"Email Label\",
                \"type\": \"text\",
                \"role\": \"input\",
                \"text\": \"Email\"
              }
            ]
          },
          {
            \"id\": \"1:8\",
            \"name\": \"Submit Button\",
            \"type\": \"frame\",
            \"role\": \"button\",
            \"layout\": {
              \"direction\": \"row\",
              \"gap\": 8,
              \"padding\": {
                \"top\": 12,
                \"right\": 16,
                \"bottom\": 12,
                \"left\": 16
              }
            },
            \"children\": [
              {
                \"id\": \"1:9\",
                \"name\": \"Button Label\",
                \"type\": \"text\",
                \"role\": \"button\",
                \"text\": \"로그인하기\"
              }
            ]
          }
        ]
      }"
    `);
  });

  it("distills navigation, modal, and product fixtures into semantic roots", () => {
    expect(distillNode(navbarFixture).children?.map((child) => child.role)).toEqual(["title", "nav_item", "nav_item", "button"]);
    expect(distillNode(modalFixture).children?.map((child) => child.role)).toEqual(["title", "body_text", "button"]);
    expect(distillNode(productCardFixture).children?.map((child) => child.role)).toEqual(["image", "title", "body_text", "button"]);
  });

  it("rejects declared modes that are not implemented yet", () => {
    expect(() => distillNode(loginCardFixture, { mode: "balanced" })).toThrow("Distillation mode 'balanced' is declared but not implemented yet.");
    expect(() => distillNode(loginCardFixture, { mode: "strict" })).toThrow("Distillation mode 'strict' is declared but not implemented yet.");
  });
});
