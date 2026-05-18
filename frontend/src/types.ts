export interface LayoutNode {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: "text" | "image" | "shape" | "artboard";
  parentId?: string;
  data?: Record<string, unknown>;
  name: string;
  style?: {
    layout?: Record<string, unknown>;
    visual?: Record<string, unknown>;
  };
  nw?: number;
  nh?: number;
  nx?: number;
  ny?: number;
  children?: string[];
  [key: string]: unknown;
}

export interface DesignLayout {
  rootNodes: string[];
  imageUrl: string;
  nodes: Record<string, LayoutNode>;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

export interface TransformationResult {
  updatedLayout: DesignLayout;
  explanation: string;
  changes: string[];
}
