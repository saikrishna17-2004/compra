import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import "./Canvas.css";
const Canvas = ({ layout }) => {
    const artboardKey = layout.rootNodes[0];
    const artboard = layout.nodes[artboardKey];
    const elements = artboard?.children
        ?.map((childId) => layout.nodes[childId])
        .filter((node) => node !== undefined) ?? [];
    if (!artboard || artboard.type !== "artboard") {
        return _jsx("div", { className: "canvas-container", children: "No artboard found" });
    }
    const canvasWidth = artboard.width || 1080;
    const canvasHeight = artboard.height || 1080;
    // Calculate scale to fit in viewport
    const maxWidth = 400;
    const maxHeight = 600;
    const scale = Math.min(maxWidth / canvasWidth, maxHeight / canvasHeight);
    const visualWidth = canvasWidth * scale;
    const visualHeight = canvasHeight * scale;
    const renderElement = (element) => {
        const x = (element.x || 0) * scale;
        const y = (element.y || 0) * scale;
        const width = (element.width || 0) * scale;
        const height = (element.height || 0) * scale;
        switch (element.type) {
            case "image":
                return (_jsxs("g", { children: [_jsx("rect", { x: x, y: y, width: width, height: height, fill: "#e5e7eb", stroke: "#9ca3af", strokeWidth: "1", rx: "4" }), _jsx("text", { x: x + width / 2, y: y + height / 2, textAnchor: "middle", dominantBaseline: "middle", fontSize: "12", fill: "#6b7280", className: "no-select", children: element.name })] }, element.id));
            case "text":
                const textContent = element.data?.content || element.name;
                return (_jsxs("g", { children: [_jsx("rect", { x: x, y: y, width: width, height: height, fill: "#fef3c7", stroke: "#fbbf24", strokeWidth: "1", rx: "2", opacity: "0.5" }), _jsx("text", { x: x + 4, y: y + 16, fontSize: "11", fill: "#92400e", className: "no-select", textLength: Math.min(width - 8, 100), children: textContent.substring(0, 20) })] }, element.id));
            case "shape":
                const shapeType = element.data?.shapeType;
                if (shapeType === "circle") {
                    return (_jsx("circle", { cx: x + width / 2, cy: y + height / 2, r: Math.min(width, height) / 2, fill: element.style?.visual?.fill?.value || "#f3f4f6", stroke: element.style?.visual?.stroke?.value || "#d1d5db", strokeWidth: "1", opacity: "0.7" }, element.id));
                }
                return (_jsx("rect", { x: x, y: y, width: width, height: height, fill: "#f3f4f6", stroke: "#d1d5db", strokeWidth: "1", rx: "4" }, element.id));
            default:
                return null;
        }
    };
    return (_jsxs("div", { className: "canvas-container", children: [_jsxs("div", { className: "canvas-label", children: ["Layout Preview (", Math.round(scale * 100), "%)"] }), _jsxs("svg", { width: visualWidth, height: visualHeight, viewBox: `0 0 ${canvasWidth} ${canvasHeight}`, className: "canvas", style: {
                    border: "2px solid var(--border)",
                    background: "white",
                }, children: [_jsx("rect", { width: canvasWidth, height: canvasHeight, fill: "white", stroke: "#e5e7eb", strokeWidth: "2" }), elements && elements.map(renderElement), _jsxs("text", { x: 10, y: canvasHeight - 10, fontSize: "12", fill: "#9ca3af", className: "no-select", children: [canvasWidth, "x", canvasHeight] })] })] }));
};
export default Canvas;
