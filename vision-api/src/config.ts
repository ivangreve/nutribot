/**
 * Configuration for Food Vision API
 */

import dotenv from "dotenv";

dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || "3000", 10),
  nodeEnv: process.env.NODE_ENV || "development",
  gemini: {
    apiKey: process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY || "",
    model: "gemini-2.0-flash",
  },
  // Mantener OpenAI como fallback (opcional)
  openai: {
    apiKey: process.env.OPENAI_API_KEY || "",
    model: "gpt-4-vision-preview",
    maxTokens: 1000,
    temperature: 0.3,
  },
  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 100, // máximo de requests
  },
} as const;

// Validar configuración requerida
if (!config.gemini.apiKey) {
  console.warn(
    "⚠️  GEMINI_API_KEY no está configurada (puedes usar OPENAI_API_KEY como fallback)"
  );
}
