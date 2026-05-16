export type DistilledNodeType = "frame" | "text" | "shape" | "component";

export type SemanticRole =
  | "root"
  | "card"
  | "title"
  | "body_text"
  | "input"
  | "button"
  | "navigation"
  | "nav_item"
  | "modal"
  | "product"
  | "image"
  | "decorative"
  | "container";

export type LayoutDirection = "none" | "row" | "column";

export type DistillationMode = "compact" | "balanced" | "strict";

export type DistilledSchemaVersion = "distilled-node/v0.1";

export interface DistillationOptions {
  mode?: DistillationMode;
}

export interface DistilledSchema {
  version: DistilledSchemaVersion;
  modes: readonly DistillationMode[];
  defaultMode: DistillationMode;
}

export interface DistilledLayout {
  direction: LayoutDirection;
  gap?: number;
  padding?: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
}

export interface DistilledNode {
  id: string;
  name: string;
  type: DistilledNodeType;
  role: SemanticRole;
  text?: string;
  layout?: DistilledLayout;
  children?: DistilledNode[];
}

export const DISTILLED_SCHEMA: DistilledSchema = {
  version: "distilled-node/v0.1",
  modes: ["compact", "balanced", "strict"],
  defaultMode: "compact",
};
