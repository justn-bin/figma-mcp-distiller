import { parseFigmaInput } from "./parser.js";
import type { FigmaInput } from "./parser.js";
import type { FigmaNode } from "../types/figma.js";

export interface FigmaApiClientOptions {
  accessToken: string;
  baseUrl?: string;
}

export class FigmaApiClient {
  private readonly accessToken: string;
  private readonly baseUrl: string;

  constructor(options: FigmaApiClientOptions) {
    this.accessToken = options.accessToken;
    this.baseUrl = options.baseUrl ?? "https://api.figma.com/v1";
  }

  async getFile(fileKey: string): Promise<FigmaNode> {
    const input = await this.request<FigmaInput>(`/files/${fileKey}`);
    return parseFigmaInput(input);
  }

  async getNode(fileKey: string, nodeId: string): Promise<FigmaNode> {
    const input = await this.request<FigmaInput>(`/files/${fileKey}/nodes?ids=${encodeURIComponent(nodeId)}`);
    return parseFigmaInput(input);
  }

  private async request<T>(path: string): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      headers: { "X-Figma-Token": this.accessToken },
    });

    if (!response.ok) {
      throw new Error(`Figma API request failed with ${response.status} ${response.statusText}.`);
    }

    return (await response.json()) as T;
  }
}
