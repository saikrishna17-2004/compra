import express, { Express, Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import { analyzeLayoutInstruction } from "./claudeService.js";
import {
  LayoutTransformRequest,
  LayoutTransformResponse,
  ChatMessage,
} from "./types.js";

dotenv.config();

const app: Express = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: "10mb" }));

// Store conversation history for context
const conversationHistory: Map<string, ChatMessage[]> = new Map();

// Root route for quick verification in the browser
app.get("/", (req: Request, res: Response) => {
  res.json({
    status: "ok",
    service: "layout-agent-backend",
    endpoints: ["/health", "/api/transform", "/api/history/:sessionId"],
  });
});

// Health check
app.get("/health", (req: Request, res: Response) => {
  res.json({ status: "ok" });
});

// Transform layout based on instruction
app.post("/api/transform", async (req: Request, res: Response) => {
  try {
    const { instruction, currentLayout, sessionId } = req.body;

    if (!instruction || !currentLayout) {
      res.status(400).json({ error: "Missing instruction or layout" });
      return;
    }

    // Store message in conversation history
    if (sessionId) {
      if (!conversationHistory.has(sessionId)) {
        conversationHistory.set(sessionId, []);
      }
      conversationHistory.get(sessionId)?.push({
        role: "user",
        content: instruction,
      });
    }

    const request: LayoutTransformRequest = {
      instruction,
      currentLayout,
    };

    const response: LayoutTransformResponse =
      await analyzeLayoutInstruction(request);

    // Store assistant response
    if (sessionId) {
      conversationHistory.get(sessionId)?.push({
        role: "assistant",
        content: response.explanation,
      });
    }

    res.json(response);
  } catch (error) {
    console.error("Error transforming layout:", error);
    res.status(500).json({
      error:
        error instanceof Error ? error.message : "Internal server error",
    });
  }
});

// Get conversation history
app.get("/api/history/:sessionId", (req: Request, res: Response) => {
  const { sessionId } = req.params;
  const history = conversationHistory.get(sessionId) || [];
  res.json({ history });
});

// Clear conversation history
app.delete("/api/history/:sessionId", (req: Request, res: Response) => {
  const { sessionId } = req.params;
  conversationHistory.delete(sessionId);
  res.json({ message: "History cleared" });
});

app.listen(port, () => {
  console.log(`Layout Agent Server running at http://localhost:${port}`);
  console.log(
    `API Key configured: ${process.env.ANTHROPIC_API_KEY ? "Yes" : "No"}`
  );
});
