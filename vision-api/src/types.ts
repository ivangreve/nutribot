/**
 * Type definitions for Food Vision API
 */

export interface FoodItem {
  name: string;
  grams: number;
  kcal: number;
  protein_g?: number;
  carbs_g?: number;
  fat_g?: number;
  fiber_g?: number;
}

export interface VisionResponse {
  description: string;
  items: FoodItem[];
  total_kcal: number;
  total_protein_g?: number;
  total_carbs_g?: number;
  total_fat_g?: number;
  total_fiber_g?: number;
  confidence: number;
  user_weights_used?: boolean;
}

export interface EstimateRequest {
  image_url: string;
  user_note?: string;
}

export interface ErrorResponse {
  error: string;
  details?: string;
}

export interface HealthCheckResponse {
  status: string;
  timestamp: string;
  openai_configured: boolean;
}

export interface ApiInfoResponse {
  name: string;
  version: string;
  endpoints: {
    [key: string]: string;
  };
  example: {
    request: {
      method: string;
      url: string;
      body: EstimateRequest;
    };
    response: VisionResponse;
  };
}
