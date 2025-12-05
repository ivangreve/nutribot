/**
 * Food Vision API Server
 * 
 * Servidor que recibe URLs de imágenes de comida y devuelve
 * estimación de calorías usando OpenAI GPT-4 Vision
 */

import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config } from './config';
import { VisionService } from './services/visionService';
import type {
  EstimateRequest,
  ErrorResponse,
  HealthCheckResponse,
  ApiInfoResponse,
} from './types';

const app = express();
const visionService = new VisionService();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  message: { error: 'Too many requests, please try again later.' },
});

app.use('/estimate', limiter);

/**
 * POST /estimate
 * Analiza una imagen de comida y estima calorías
 */
app.post('/estimate', async (req: Request<{}, {}, EstimateRequest>, res: Response) => {
  try {
    const { image_url, user_note } = req.body;

    // Validación
    if (!image_url) {
      return res.status(400).json({
        error: 'Missing image_url parameter',
      } as ErrorResponse);
    }

    // Validar que sea una URL válida
    try {
      new URL(image_url);
    } catch {
      return res.status(400).json({
        error: 'Invalid image_url format',
      } as ErrorResponse);
    }

    // Analizar imagen (con user_note opcional)
    const result = await visionService.analyzeFood(image_url, user_note);

    // Devolver resultado
    return res.json(result);
  } catch (error: any) {
    console.error(`[${new Date().toISOString()}] Error:`, error.message);
    console.error(`[${new Date().toISOString()}] Stack:`, error.stack);

    // Errores de descarga de imagen
    if (error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT') {
      return res.status(500).json({
        error: 'Failed to download image',
        details: error.message,
      } as ErrorResponse);
    }

    // Errores específicos de Gemini
    if (error.status === 401 || error.message?.includes('API key')) {
      return res.status(500).json({
        error: 'Invalid Gemini API key',
        details: error.message,
      } as ErrorResponse);
    }

    if (error.status === 429 || error.message?.includes('quota')) {
      return res.status(429).json({
        error: 'Gemini rate limit exceeded (1500 requests/day)',
        details: error.message,
      } as ErrorResponse);
    }

    // Error genérico - siempre mostrar detalles para debugging
    return res.status(500).json({
      error: 'Failed to analyze image',
      details: error.message || 'Unknown error',
    } as ErrorResponse);
  }
});

/**
 * GET /health
 * Health check endpoint
 */
app.get('/health', (_req: Request, res: Response<HealthCheckResponse>) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    openai_configured: !!config.openai.apiKey,
  });
});

/**
 * GET /
 * Info endpoint
 */
app.get('/', (_req: Request, res: Response<ApiInfoResponse>) => {
  res.json({
    name: 'Food Vision API',
    version: '1.0.0',
    endpoints: {
      'POST /estimate': 'Analyze food image and estimate calories',
      'GET /health': 'Health check',
    },
    example: {
      request: {
        method: 'POST',
        url: '/estimate',
        body: {
          image_url: 'https://example.com/food.jpg',
        },
      },
      response: {
        description: 'plato de arroz con pollo',
        items: [
          { name: 'arroz', grams: 180, kcal: 230 },
          { name: 'pollo', grams: 150, kcal: 250 },
        ],
        total_kcal: 480,
        confidence: 0.8,
      },
    },
  });
});

// Error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Internal server error',
  } as ErrorResponse);
});

// Start server
app.listen(config.port, () => {
  console.log(`🚀 Food Vision API running on port ${config.port}`);
  console.log(`📊 Health check: http://localhost:${config.port}/health`);
  console.log(`🔑 Google Gemini API Key: ${config.gemini.apiKey ? 'Configured ✅' : 'Missing ❌'}`);
  console.log(`💡 Using: Google Gemini Vision (FREE)`);
});

export default app;
