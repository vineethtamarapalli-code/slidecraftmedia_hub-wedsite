import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

// Shared lazy-loaded Gemini client
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for body parsing
  app.use(express.json({ limit: "5mb" }));

  // API 1: Healthcheck
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // API 2: AI Slide & Video Script Outline Generator
  app.post("/api/brainstorm", async (req, res) => {
    const { pitch, type = "both" } = req.body;

    if (!pitch || typeof pitch !== "string" || pitch.trim().length === 0) {
      res.status(400).json({ error: "pitch string is required" });
      return;
    }

    try {
      const ai = getGeminiClient();

      const systemInstruction = `You are an elite pitch consultant and creative video director at Slidecraft Media. 
Your job is to transform a simple business pitch into a magnetic visual outline.
If type is "presentation", focus on creating a high-impact 4-slide structure.
If type is "video", focus on creating a viral short-form video hooks strategy.
If type is "both", provide both.
Maintain an elite, high-converting, professional tone. Avoid generic slide templates; focus on modern visual bento grids, comparison splits, numbers callouts, and clean narrative flow.`;

      const prompt = `Develop a Slidecraft Media strategy for:
"${pitch}"

Provide structural outline with modern layouts and visual recommendations. Deliver responses in JSON format matching the schema requested.`;

      // Define our rigid JSON response schema using GenAI SDK types
      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          title: {
            type: Type.STRING,
            description: "An elegant, premium title for this presentation or media strategy.",
          },
          hook: {
            type: Type.STRING,
            description: "A high-impact, magnetic hook that captures attention within 3 seconds.",
          },
          slides: {
            type: Type.ARRAY,
            description: "A structured 4-page slide deck outline for pitch decks.",
            items: {
              type: Type.OBJECT,
              properties: {
                slideNumber: { type: Type.INTEGER },
                title: { type: Type.STRING, description: "Slide slide heading (e.g., '01. The Tipping Point')" },
                layout: { type: Type.STRING, description: "Bespoke layout recommendation (e.g., Bento Grid, Split Comparison, Traction Chart, Numbers Callout)" },
                keyPoints: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "2-3 highly polished, concise points.",
                },
                visualSuggestion: { type: Type.STRING, description: "Specific typography and asset styling advice." },
              },
              required: ["slideNumber", "title", "layout", "keyPoints", "visualSuggestion"],
            },
          },
          videoStrategy: {
            type: Type.OBJECT,
            description: "Viral Short-form Video (Reels/TikTok/Shorts) Strategy.",
            properties: {
              hookLine: { type: Type.STRING, description: "The spoken first line of the video." },
              sceneBreakdown: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    scene: { type: Type.STRING, description: "Timeframe or phase (e.g., 0-3s, 3-7s)" },
                    visual: { type: Type.STRING, description: "Fast-cut visual overlay direction" },
                    audio: { type: Type.STRING, description: "Sound effect (SFX) or background music beats instruction" },
                  },
                  required: ["scene", "visual", "audio"],
                },
              },
              callToAction: { type: Type.STRING, description: "High-impact conversion outro line" },
            },
            required: ["hookLine", "sceneBreakdown", "callToAction"],
          },
        },
        required: ["title", "hook"],
      };

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema,
        },
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("Empty response received from the Gemini model.");
      }

      const result = JSON.parse(responseText.trim());
      res.json(result);

    } catch (error: any) {
      console.error("Gemini Brainstorm API Error:", error);
      res.status(500).json({ 
        error: "Failed to generate design outline. Please check your secrets configuration.",
        details: error.message 
      });
    }
  });

  // Vite development middleware vs production bundle setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite dev server middleware integrated.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // SPA fallback
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Production static files server integrated.");
  }

  // Listen on 0.0.0.0 and port 3000
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Slidecraft Media Server is running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Server start critical error:", err);
});
