/**
 * Vision Service - Handles Google Gemini Vision API calls
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import axios from 'axios';
import { config } from '../config';
import { buildFoodAnalysisPrompt } from '../prompts';
import type { VisionResponse } from '../types';

export class VisionService {
  private genAI: GoogleGenerativeAI;

  constructor() {
    this.genAI = new GoogleGenerativeAI(config.gemini.apiKey);
  }

  /**
   * Analiza una imagen de comida y estima calorías usando Google Gemini
   * @param imageUrl URL de la imagen a analizar
   * @param userNote Nota opcional del usuario con pesos/porciones
   */
  async analyzeFood(imageUrl: string, userNote?: string): Promise<VisionResponse> {
    console.log(`[${new Date().toISOString()}] Analyzing image with Gemini: ${imageUrl.substring(0, 100)}...`);
    if (userNote) {
      console.log(`[${new Date().toISOString()}] User note: ${userNote}`);
    }

    // Descargar imagen
    let imageResponse;
    try {
      imageResponse = await axios.get(imageUrl, { 
        responseType: 'arraybuffer',
        timeout: 15000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; FoodVisionAPI/1.0)'
        }
      });
      console.log(`[${new Date().toISOString()}] Image downloaded: ${imageResponse.data.length} bytes`);
    } catch (downloadError: any) {
      console.error(`[${new Date().toISOString()}] Failed to download image:`, downloadError.message);
      throw new Error(`Failed to download image: ${downloadError.message}`);
    }
    
    const base64Image = Buffer.from(imageResponse.data).toString('base64');
    
    // Detectar mimeType correcto (Telegram a veces devuelve application/octet-stream)
    let mimeType = imageResponse.headers['content-type'] || 'image/jpeg';
    
    // Si el mimeType no es válido para Gemini, detectar desde los magic bytes
    if (mimeType === 'application/octet-stream' || !mimeType.startsWith('image/')) {
      const buffer = Buffer.from(imageResponse.data);
      mimeType = this.detectMimeType(buffer);
      console.log(`[${new Date().toISOString()}] Detected mimeType from magic bytes: ${mimeType}`);
    }
    
    console.log(`[${new Date().toISOString()}] Image converted to base64, mimeType: ${mimeType}`);

    // Usar Gemini Vision (gemini-2.0-flash soporta visión y es gratis)
    const model = this.genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    // Construir prompt con user_note si está disponible
    const prompt = buildFoodAnalysisPrompt(userNote);

    const result = await model.generateContent([
      {
        inlineData: {
          data: base64Image,
          mimeType: mimeType,
        },
      },
      {
        text: prompt,
      },
    ]);

    const response = await result.response;
    const content = response.text();
    
    if (!content) {
      throw new Error('No content in Gemini response');
    }

    console.log(`[${new Date().toISOString()}] Raw response:`, content);

    // Parsear respuesta
    const jsonData = this.parseVisionResponse(content);

    // Validar estructura
    this.validateVisionResponse(jsonData);

    console.log(`[${new Date().toISOString()}] Success: ${jsonData.total_kcal} kcal estimated`);

    return jsonData;
  }

  /**
   * Detecta el mimeType de una imagen desde sus magic bytes
   */
  private detectMimeType(buffer: Buffer): string {
    // Check magic bytes
    if (buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF) {
      return 'image/jpeg';
    }
    if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47) {
      return 'image/png';
    }
    if (buffer[0] === 0x47 && buffer[1] === 0x49 && buffer[2] === 0x46) {
      return 'image/gif';
    }
    if (buffer[0] === 0x52 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x46) {
      return 'image/webp';
    }
    // Default to JPEG as it's the most common for photos
    console.log(`[${new Date().toISOString()}] Unknown magic bytes, defaulting to image/jpeg`);
    return 'image/jpeg';
  }

  /**
   * Parsea la respuesta de OpenAI (puede venir con markdown)
   */
  private parseVisionResponse(content: string): VisionResponse {
    try {
      // Intentar parsear directamente
      return JSON.parse(content);
    } catch {
      // Si falla, buscar JSON dentro de la respuesta
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      throw new Error('No valid JSON found in response');
    }
  }

  /**
   * Valida que la respuesta tenga la estructura correcta
   */
  private validateVisionResponse(data: any): asserts data is VisionResponse {
    if (!data.description || !data.items || typeof data.total_kcal !== 'number') {
      throw new Error('Invalid response structure from OpenAI');
    }

    if (!Array.isArray(data.items)) {
      throw new Error('Items must be an array');
    }

    // Validar cada item
    for (const item of data.items) {
      if (!item.name || typeof item.grams !== 'number' || typeof item.kcal !== 'number') {
        throw new Error('Invalid item structure');
      }
    }
  }
}
