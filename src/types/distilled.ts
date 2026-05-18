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

export interface DistilledStyle {
  fills?: string[];
  strokes?: string[];
  radius?: number;
  typography?: {
    fontFamily?: string;
    fontWeight?: number;
    fontSize?: number;
    lineHeightPx?: number;
  };
}

export interface DistilledNode {
  id: string;
  name: string;
  type: DistilledNodeType;
  role: SemanticRole;
  text?: string;
  layout?: DistilledLayout;
  style?: DistilledStyle;
  children?: DistilledNode[];
}

export interface DesignTokenSet {
  colors: string[];
  spacing: number[];
  radius: number[];
  typography: Array<NonNullable<DistilledStyle["typography"]>>;
}

export interface CodegenBrief {
  component: string;
  intent: string;
  layout: string[];
  roles: SemanticRole[];
  tokens: DesignTokenSet;
  recommendations: string[];
}

export const DISTILLED_SCHEMA: DistilledSchema = {
  version: "distilled-node/v0.1",
  modes: ["compact", "balanced", "strict"],
  defaultMode: "compact",
};
