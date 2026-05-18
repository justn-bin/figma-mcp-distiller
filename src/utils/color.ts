import type { FigmaColor } from "../types/figma.js";

export function toHexColor(color: FigmaColor): string {
  const r = toHexByte(color.r);
  const g = toHexByte(color.g);
  const b = toHexByte(color.b);
  const alpha = color.a === undefined || color.a >= 1 ? "" : toHexByte(color.a);

  return `#${r}${g}${b}${alpha}`;
}

function toHexByte(channel: number): string {
  const normalized = channel <= 1 ? channel * 255 : channel;
  return Math.round(Math.max(0, Math.min(255, normalized))).toString(16).padStart(2, "0");
}
