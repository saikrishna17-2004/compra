import Anthropic from "@anthropic-ai/sdk";
import {
  LayoutTransformRequest,
  LayoutTransformResponse,
  DesignLayout,
} from "./types.js";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

type NumericChange = number | null;

interface FallbackTransformation {
  elementId: string;
  changes: {
    x: NumericChange;
    y: NumericChange;
    width: NumericChange;
    height: NumericChange;
  };
  reason: string;
}

interface FallbackPlan {
  transformations: FallbackTransformation[];
  canvasChanges: {
    width: NumericChange;
    height: NumericChange;
    reason?: string;
  };
  explanation: string;
  notes: string[];
}

function cloneLayout(layout: DesignLayout): DesignLayout {
  return JSON.parse(JSON.stringify(layout)) as DesignLayout;
}

function getArtboard(layout: DesignLayout) {
  const artboardKey = layout.rootNodes[0];
  if (!artboardKey) {
    return { artboardKey: undefined, artboard: undefined };
  }

  return {
    artboardKey,
    artboard: layout.nodes[artboardKey],
  };
}

function getNodeText(node: DesignLayout["nodes"][string]) {
  return String(node?.data && typeof node.data === "object" && "content" in node.data
    ? (node.data as { content?: unknown }).content ?? ""
    : node?.name ?? "").toLowerCase();
}

function findNodeIds(layout: DesignLayout, predicate: (node: DesignLayout["nodes"][string]) => boolean) {
  return Object.values(layout.nodes)
    .filter((node) => node.parentId === layout.rootNodes[0] && predicate(node))
    .map((node) => node.id);
}

function scaleChildren(layout: DesignLayout, artboardKey: string, scaleX: number, scaleY: number) {
  for (const node of Object.values(layout.nodes)) {
    if (node.parentId !== artboardKey) {
      continue;
    }

    node.x *= scaleX;
    node.y *= scaleY;
    node.width *= scaleX;
    node.height *= scaleY;
  }
}

function moveElements(layout: DesignLayout, elementIds: string[], deltaX: number, deltaY: number) {
  for (const elementId of elementIds) {
    const node = layout.nodes[elementId];
    if (!node) {
      continue;
    }

    node.x += deltaX;
    node.y += deltaY;
  }
}

function resizeElements(layout: DesignLayout, elementIds: string[], scaleX: number, scaleY: number) {
  for (const elementId of elementIds) {
    const node = layout.nodes[elementId];
    if (!node) {
      continue;
    }

    node.x *= scaleX;
    node.y *= scaleY;
    node.width *= scaleX;
    node.height *= scaleY;
  }
}

function generateFallbackTransformation(request: LayoutTransformRequest): LayoutTransformResponse {
  const updatedLayout = cloneLayout(request.currentLayout);
  const changes: string[] = [];
  const lowerInstruction = request.instruction.toLowerCase();
  const { artboardKey, artboard } = getArtboard(updatedLayout);

  if (!artboardKey || !artboard) {
    return {
      updatedLayout,
      explanation: "No artboard was available to transform.",
      changes: ["No artboard found"],
    };
  }

  const headlineIds = findNodeIds(updatedLayout, (node) => {
    const text = getNodeText(node);
    return node.type === "text" && (text.includes("headline") || text.includes("luxury") || text.includes("comfort") || text.includes("modern living"));
  });

  const productIds = findNodeIds(updatedLayout, (node) => {
    const text = getNodeText(node);
    return node.type === "image" && (text.includes("product") || text.includes("hero") || text.includes("mockup"));
  });

  const offerIds = findNodeIds(updatedLayout, (node) => {
    const text = getNodeText(node);
    return node.type === "text" && (text.includes("offer") || text.includes("discount") || text.includes("off"));
  });

  if (lowerInstruction.includes("9:16") || lowerInstruction.includes("portrait")) {
    const oldWidth = artboard.width;
    const oldHeight = artboard.height;
    const newWidth = 1080;
    const newHeight = 1920;
    const scaleX = newWidth / oldWidth;
    const scaleY = newHeight / oldHeight;

    artboard.width = newWidth;
    artboard.height = newHeight;
    scaleChildren(updatedLayout, artboardKey, scaleX, scaleY);
    changes.push(`Canvas resized from ${oldWidth}x${oldHeight} to ${newWidth}x${newHeight}`);
  }

  if (lowerInstruction.includes("headline") && (lowerInstruction.includes("top") || lowerInstruction.includes("up"))) {
    moveElements(updatedLayout, headlineIds, 0, -120);
    changes.push("Headline moved upward to improve hierarchy");
  }

  if (lowerInstruction.includes("headline") && (lowerInstruction.includes("smaller") || lowerInstruction.includes("reduce"))) {
    resizeElements(updatedLayout, headlineIds, 0.85, 0.85);
    changes.push("Headline reduced in size");
  }

  if (lowerInstruction.includes("product") && (lowerInstruction.includes("larger") || lowerInstruction.includes("bigger") || lowerInstruction.includes("bigger"))) {
    resizeElements(updatedLayout, productIds, 1.15, 1.15);
    changes.push("Product image enlarged");
  }

  if (lowerInstruction.includes("product") && (lowerInstruction.includes("center") || lowerInstruction.includes("middle"))) {
    const productNode = productIds.map((id) => updatedLayout.nodes[id]).find(Boolean);
    if (productNode) {
      productNode.x = (artboard.width - productNode.width) / 2;
      changes.push("Product centered horizontally");
    }
  }

  if (lowerInstruction.includes("offer") && (lowerInstruction.includes("higher") || lowerInstruction.includes("up"))) {
    moveElements(updatedLayout, offerIds, 0, -100);
    changes.push("Offer badge moved upward");
  }

  if (lowerInstruction.includes("spacing") || lowerInstruction.includes("space")) {
    const scalableNodes = Object.values(updatedLayout.nodes).filter((node) => node.parentId === artboardKey && node.type !== "artboard");
    for (const node of scalableNodes) {
      node.x *= 1.03;
      node.y *= 1.03;
    }
    changes.push("Spacing increased slightly between elements");
  }

  if (changes.length === 0) {
    changes.push("No direct keyword match found; layout left unchanged");
  }

  return {
    updatedLayout,
    explanation: `Applied local layout transformation rules for: ${request.instruction}`,
    changes,
  };
}

export async function analyzeLayoutInstruction(
  request: LayoutTransformRequest
): Promise<LayoutTransformResponse> {
  if (!process.env.ANTHROPIC_API_KEY) {
    return generateFallbackTransformation(request);
  }

  // First, analyze the current layout to understand semantic roles
  const analysisPrompt = `Analyze this design layout JSON and identify the semantic roles of each element:
${JSON.stringify(request.currentLayout, null, 2)}

Provide a JSON response with this format (and ONLY this format, no other text):
{
  "semanticRoles": {
    "element_id": "role description"
  },
  "canvasSize": { "width": number, "height": number },
  "elements": [
    { "id": "element_id", "name": "element_name", "type": "element_type", "role": "semantic_role" }
  ]
}`;

  const analysisResponse = await client.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 2000,
    messages: [
      {
        role: "user",
        content: analysisPrompt,
      },
    ],
  });

  let analysis;
  try {
    const analysisContent =
      analysisResponse.content[0].type === "text"
        ? analysisResponse.content[0].text
        : "";
    analysis = JSON.parse(analysisContent);
  } catch {
    analysis = {
      semanticRoles: {},
      canvasSize: {
        width: request.currentLayout.nodes.artboard_1778485662755_3?.width || 1080,
        height: request.currentLayout.nodes.artboard_1778485662755_3?.height || 1080,
      },
      elements: [],
    };
  }

  // Now ask Claude how to transform the layout
  const transformPrompt = `You are a layout design expert. The user wants to transform a design layout with this instruction:

"${request.instruction}"

Here's the current design layout:
${JSON.stringify(request.currentLayout, null, 2)}

Here's the semantic analysis of elements:
${JSON.stringify(analysis, null, 2)}

Based on the instruction, provide transformations in this exact JSON format (ONLY JSON, no other text):
{
  "transformations": [
    {
      "elementId": "id_of_element",
      "changes": {
        "x": new_x_position_or_null,
        "y": new_y_position_or_null,
        "width": new_width_or_null,
        "height": new_height_or_null
      },
      "reason": "why this change was made"
    }
  ],
  "canvasChanges": {
    "width": new_canvas_width_or_null,
    "height": new_canvas_height_or_null,
    "reason": "why canvas size changed"
  },
  "explanation": "overall explanation of changes",
  "notes": ["any constraints or notes"]
}`;

  const transformResponse = await client.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 3000,
    messages: [
      {
        role: "user",
        content: transformPrompt,
      },
    ],
  });

  let transformationPlan;
  try {
    const transformContent =
      transformResponse.content[0].type === "text"
        ? transformResponse.content[0].text
        : "";
    // Extract JSON from response (in case there's extra text)
    const jsonMatch = transformContent.match(/\{[\s\S]*\}/);
    transformationPlan = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
  } catch (e) {
    console.error("Error parsing transformation plan:", e);
    transformationPlan = {
      transformations: [],
      canvasChanges: {},
      explanation: "Unable to parse transformations",
      notes: [],
    };
  }

  // Apply transformations to the layout
  const updatedLayout = JSON.parse(
    JSON.stringify(request.currentLayout)
  ) as DesignLayout;

  const changes: string[] = [];

  // Apply canvas changes
  if (transformationPlan.canvasChanges?.width !== null) {
    const artboardKey = updatedLayout.rootNodes[0];
    if (artboardKey && updatedLayout.nodes[artboardKey]) {
      const oldWidth = updatedLayout.nodes[artboardKey].width;
      const newWidth = transformationPlan.canvasChanges.width;
      updatedLayout.nodes[artboardKey].width = newWidth;
      changes.push(
        `Canvas width changed from ${oldWidth} to ${newWidth}: ${transformationPlan.canvasChanges.reason || ""}`
      );

      // Scale all children proportionally
      const scale = newWidth / oldWidth;
      for (const elementId in updatedLayout.nodes) {
        if (
          elementId !== artboardKey &&
          updatedLayout.nodes[elementId].parentId === artboardKey
        ) {
          updatedLayout.nodes[elementId].x =
            updatedLayout.nodes[elementId].x * scale;
          updatedLayout.nodes[elementId].width =
            updatedLayout.nodes[elementId].width * scale;
          updatedLayout.nodes[elementId].nx =
            updatedLayout.nodes[elementId].nx || 0;
        }
      }
    }
  }

  if (transformationPlan.canvasChanges?.height !== null) {
    const artboardKey = updatedLayout.rootNodes[0];
    if (artboardKey && updatedLayout.nodes[artboardKey]) {
      const oldHeight = updatedLayout.nodes[artboardKey].height;
      const newHeight = transformationPlan.canvasChanges.height;
      updatedLayout.nodes[artboardKey].height = newHeight;
      changes.push(
        `Canvas height changed from ${oldHeight} to ${newHeight}: ${transformationPlan.canvasChanges.reason || ""}`
      );

      // Scale all children proportionally
      const scale = newHeight / oldHeight;
      for (const elementId in updatedLayout.nodes) {
        if (
          elementId !== artboardKey &&
          updatedLayout.nodes[elementId].parentId === artboardKey
        ) {
          updatedLayout.nodes[elementId].y =
            updatedLayout.nodes[elementId].y * scale;
          updatedLayout.nodes[elementId].height =
            updatedLayout.nodes[elementId].height * scale;
          updatedLayout.nodes[elementId].ny =
            updatedLayout.nodes[elementId].ny || 0;
        }
      }
    }
  }

  // Apply element transformations
  if (transformationPlan.transformations && Array.isArray(transformationPlan.transformations)) {
    for (const transform of transformationPlan.transformations) {
      const element = updatedLayout.nodes[transform.elementId];
      if (element) {
        const changes_list: string[] = [];

        if (transform.changes.x !== null && transform.changes.x !== undefined) {
          element.x = transform.changes.x;
          changes_list.push(`x: ${element.x}`);
        }
        if (transform.changes.y !== null && transform.changes.y !== undefined) {
          element.y = transform.changes.y;
          changes_list.push(`y: ${element.y}`);
        }
        if (
          transform.changes.width !== null &&
          transform.changes.width !== undefined
        ) {
          element.width = transform.changes.width;
          changes_list.push(`width: ${element.width}`);
        }
        if (
          transform.changes.height !== null &&
          transform.changes.height !== undefined
        ) {
          element.height = transform.changes.height;
          changes_list.push(`height: ${element.height}`);
        }

        if (changes_list.length > 0) {
          changes.push(
            `${element.name}: ${changes_list.join(", ")} - ${transform.reason}`
          );
        }
      }
    }
  }

  return {
    updatedLayout,
    explanation: transformationPlan.explanation || "Layout updated",
    changes: changes.length > 0 ? changes : ["No changes made"],
  };
}
