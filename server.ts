import "dotenv/config";
import http from "http";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === "production";

// Dedicated v1beta client for Gemini 3.8 TTS (required for speechMetadata & speechConfig)
const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: "v1beta",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// In-memory LRU audio cache so repeated words/sentences play with <5ms latency
const MAX_CACHE_ENTRIES = 250;
const audioCache = new Map<string, Buffer>();
const inflightRequests = new Map<string, Promise<Buffer>>();

// Circuit breaker for Gemini TTS daily/minute quota limits
let ttsQuotaResetAt = 0;

function parseRetryDelayMs(errorMessage: string): number {
  const match = errorMessage.match(/"retryDelay"\s*:\s*"(\d+)s"/i);
  if (match) {
    const seconds = Number(match[1]);
    if (Number.isFinite(seconds) && seconds > 0) {
      return Math.min(seconds * 1000, 6 * 60 * 60 * 1000);
    }
  }
  return 30 * 60 * 1000; // Default 30-minute cooldown on quota exhaustion
}

function setCacheEntry(key: string, buffer: Buffer) {
  if (audioCache.has(key)) {
    audioCache.delete(key);
  } else if (audioCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = audioCache.keys().next().value;
    if (oldestKey) audioCache.delete(oldestKey);
  }
  audioCache.set(key, buffer);
}

async function synthesizeGeminiSpeech(text: string, style: string): Promise<Buffer> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }

  const response = await ttsAi.models.generateContent({
    model: "gemini-3.8-flash-lite-tts",
    contents: [
      {
        role: "user",
        parts: [
          {
            text,
            speechMetadata: {
              style,
            },
          },
        ],
      },
    ],
    config: {
      responseModalities: ["AUDIO"],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: "Aoede" },
        },
      },
    },
  });

  const base64Audio =
    response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

  if (!base64Audio) {
    throw new Error("Gemini TTS returned no audio data.");
  }

  // Unary gemini-3.8-flash-lite-tts returns a complete 24kHz mono 16-bit WAV file
  return Buffer.from(base64Audio, "base64");
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "64kb" }));

  // Health check including current TTS quota availability
  app.get("/api/health", (_req, res) => {
    const retryAfterSec = Math.max(0, Math.ceil((ttsQuotaResetAt - Date.now()) / 1000));
    res.json({
      ok: true,
      ttsConfigured: Boolean(process.env.GEMINI_API_KEY),
      ttsQuotaAvailable: retryAfterSec === 0,
      retryAfterSec,
    });
  });

  // Gemini TTS endpoint (Aoede voice) with server-side cache, deduplication & quota circuit breaker
  app.post("/api/tts", async (req, res) => {
    try {
      const rawText = typeof req.body?.text === "string" ? req.body.text.trim() : "";
      const rawStyle =
        typeof req.body?.style === "string" && req.body.style.trim().length > 0
          ? req.body.style.trim().slice(0, 180)
          : "Warm, cheerful, crystal-clear American English elementary school teacher speaking at a friendly pace for young children.";

      if (!rawText || rawText.length > 600) {
        res.status(400).json({ error: "Text is required and must be under 600 characters." });
        return;
      }

      const cacheKey = `${rawStyle}::${rawText}`;

      const cached = audioCache.get(cacheKey);
      if (cached) {
        setCacheEntry(cacheKey, cached);
        res.setHeader("Content-Type", "audio/wav");
        res.setHeader("Cache-Control", "public, max-age=86400");
        res.setHeader("X-TTS-Cache", "HIT");
        res.send(cached);
        return;
      }

      // If quota circuit breaker is active, short-circuit cleanly without hitting Gemini again
      if (Date.now() < ttsQuotaResetAt) {
        const retryAfterSec = Math.max(1, Math.ceil((ttsQuotaResetAt - Date.now()) / 1000));
        res.setHeader("Retry-After", String(retryAfterSec));
        res.status(429).json({
          error: "Gemini TTS daily free-tier quota reached. Using browser American English voice.",
          quotaExceeded: true,
          retryAfterSec,
        });
        return;
      }

      let pending = inflightRequests.get(cacheKey);
      if (!pending) {
        pending = synthesizeGeminiSpeech(rawText, rawStyle).finally(() => {
          inflightRequests.delete(cacheKey);
        });
        inflightRequests.set(cacheKey, pending);
      }

      const wavBuffer = await pending;
      setCacheEntry(cacheKey, wavBuffer);

      res.setHeader("Content-Type", "audio/wav");
      res.setHeader("Cache-Control", "public, max-age=86400");
      res.setHeader("X-TTS-Cache", "MISS");
      res.send(wavBuffer);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to generate speech.";
      const isQuota = message.includes("429") || message.includes("RESOURCE_EXHAUSTED");

      if (isQuota) {
        const delayMs = parseRetryDelayMs(message);
        const alreadyPaused = Date.now() < ttsQuotaResetAt;
        ttsQuotaResetAt = Math.max(ttsQuotaResetAt, Date.now() + delayMs);
        const retryAfterSec = Math.ceil((ttsQuotaResetAt - Date.now()) / 1000);
        if (!alreadyPaused) {
          console.warn(
            `[/api/tts] Gemini TTS free-tier quota reached; pausing Gemini TTS for ${retryAfterSec}s (client will use browser voice).`
          );
        }
        res.setHeader("Retry-After", String(retryAfterSec));
        res.status(429).json({
          error: "Gemini TTS daily free-tier quota reached. Using browser American English voice.",
          quotaExceeded: true,
          retryAfterSec,
        });
        return;
      }

      console.warn("[/api/tts] Upstream TTS unavailable:", message);
      res.status(502).json({ error: message, quotaExceeded: false });
    }
  });

  const httpServer = http.createServer(app);

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: { server: httpServer },
        watch: process.env.DISABLE_HMR === "true" ? null : {},
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Cat Rescue: English Quest running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
