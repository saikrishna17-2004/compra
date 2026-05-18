import React from "react";
import { DesignLayout, LayoutNode } from "./types";
import "./Canvas.css";

interface CanvasProps {
  layout: DesignLayout;
}

const Canvas: React.FC<CanvasProps> = ({ layout }) => {
  const artboardKey = layout.rootNodes[0];
  const artboard = layout.nodes[artboardKey] as LayoutNode | undefined;
  const elements =
    artboard?.children
      ?.map((childId) => layout.nodes[childId])
      .filter((node): node is LayoutNode => node !== undefined) ?? [];

  if (!artboard || artboard.type !== "artboard") {
    return <div className="canvas-container">No artboard found</div>;
  }

  const canvasWidth = artboard.width || 1080;
  const canvasHeight = artboard.height || 1080;

  // Calculate scale to fit in viewport
  const maxWidth = 400;
  const maxHeight = 600;
  const scale = Math.min(maxWidth / canvasWidth, maxHeight / canvasHeight);

  const visualWidth = canvasWidth * scale;
  const visualHeight = canvasHeight * scale;

  const renderElement = (element: LayoutNode) => {
    const x = (element.x || 0) * scale;
    const y = (element.y || 0) * scale;
    const width = (element.width || 0) * scale;
    const height = (element.height || 0) * scale;

    switch (element.type) {
      case "image":
        return (
          <g key={element.id}>
            <rect
              x={x}
              y={y}
              width={width}
              height={height}
              fill="#e5e7eb"
              stroke="#9ca3af"
              strokeWidth="1"
              rx="4"
            />
            <text
              x={x + width / 2}
              y={y + height / 2}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="12"
              fill="#6b7280"
              className="no-select"
            >
              {element.name}
            </text>
          </g>
        );

      case "text":
        const textContent =
          (element.data?.content as string) || element.name;
        return (
          <g key={element.id}>
            <rect
              x={x}
              y={y}
              width={width}
              height={height}
              fill="#fef3c7"
              stroke="#fbbf24"
              strokeWidth="1"
              rx="2"
              opacity="0.5"
            />
            <text
              x={x + 4}
              y={y + 16}
              fontSize="11"
              fill="#92400e"
              className="no-select"
              textLength={Math.min(width - 8, 100)}
            >
              {textContent.substring(0, 20)}
            </text>
          </g>
        );

      case "shape":
        const shapeType = element.data?.shapeType;
        if (shapeType === "circle") {
          return (
            <circle
              key={element.id}
              cx={x + width / 2}
              cy={y + height / 2}
              r={Math.min(width, height) / 2}
              fill={(element.style?.visual as any)?.fill?.value || "#f3f4f6"}
              stroke={(element.style?.visual as any)?.stroke?.value || "#d1d5db"}
              strokeWidth="1"
              opacity="0.7"
            />
          );
        }
        return (
          <rect
            key={element.id}
            x={x}
            y={y}
            width={width}
            height={height}
            fill="#f3f4f6"
            stroke="#d1d5db"
            strokeWidth="1"
            rx="4"
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="canvas-container">
      <div className="canvas-label">Layout Preview ({Math.round(scale * 100)}%)</div>
      <svg
        width={visualWidth}
        height={visualHeight}
        viewBox={`0 0 ${canvasWidth} ${canvasHeight}`}
        className="canvas"
        style={{
          border: "2px solid var(--border)",
          background: "white",
        }}
      >
        {/* Background */}
        <rect
          width={canvasWidth}
          height={canvasHeight}
          fill="white"
          stroke="#e5e7eb"
          strokeWidth="2"
        />

        {/* Elements */}
        {elements && elements.map(renderElement)}

        {/* Canvas dimensions label */}
        <text
          x={10}
          y={canvasHeight - 10}
          fontSize="12"
          fill="#9ca3af"
          className="no-select"
        >
          {canvasWidth}x{canvasHeight}
        </text>
      </svg>
    </div>
  );
};

export default Canvas;
