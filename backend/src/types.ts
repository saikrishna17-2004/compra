// Layout node types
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
  nw?: number; // normalized width
  nh?: number; // normalized height
  nx?: number; // normalized x
  ny?: number; // normalized y;
  children?: string[];
  [key: string]: unknown;
}

export interface DesignLayout {
  rootNodes: string[];
  imageUrl: string;
  nodes: Record<string, LayoutNode>;
}

// Chat types
export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface LayoutTransformRequest {
  instruction: string;
  currentLayout: DesignLayout;
}

export interface LayoutTransformResponse {
  updatedLayout: DesignLayout;
  explanation: string;
  changes: string[];
}

export interface TransformationAnalysis {
  semanticRoles: Record<string, string>;
  canvasSize: { width: number; height: number };
  elements: Array<{
    id: string;
    name: string;
    type: string;
    role: string;
  }>;
}
