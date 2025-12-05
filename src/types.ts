/**
 * Type definitions for n8n Functions
 * 
 * Estos tipos son de REFERENCIA para desarrollo.
 * n8n ejecuta JavaScript, no TypeScript directamente.
 */

// ============================================
// Twilio WhatsApp Types
// ============================================

export interface TwilioIncomingMessage {
  From: string;
  To?: string;
  Body: string;
  NumMedia: string;
  MediaUrl0?: string;
  MediaContentType0?: string;
  ProfileName?: string;
  MessageSid?: string;
}

export interface ParsedIncomingMessage {
  from: string;
  body: string;
  numMedia: number;
  mediaUrl: string | null;
  profileName: string | null;
  timestamp: string;
}

// ============================================
// Vision API Types
// ============================================

export interface FoodItem {
  name: string;
  grams: number;
  kcal: number;
  protein_g?: number;
  carbs_g?: number;
  fat_g?: number;
  fiber_g?: number;
}

export interface VisionAPIResponse {
  description: string;
  items: FoodItem[];
  total_kcal: number;
  total_protein_g?: number;
  total_carbs_g?: number;
  total_fat_g?: number;
  total_fiber_g?: number;
  confidence: number;
}

// ============================================
// User Types
// ============================================

export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
export type Goal = 'lose_weight' | 'maintain' | 'gain_muscle';
export type Sex = 'male' | 'female';
export type ConversationState = 
  | 'idle'
  | 'onboarding_age'
  | 'onboarding_age_wait'
  | 'onboarding_sex'
  | 'onboarding_weight'
  | 'onboarding_height'
  | 'onboarding_activity'
  | 'onboarding_goal';

export interface User {
  id: number;
  phone_number: string;
  profile_name: string | null;
  
  // Personal data
  age: number | null;
  sex: Sex | null;
  weight_kg: number | null;
  height_cm: number | null;
  activity_level: ActivityLevel | null;
  
  // Goals
  goal: Goal | null;
  target_calories: number | null;
  target_protein_g: number | null;
  target_carbs_g: number | null;
  target_fat_g: number | null;
  
  // Calculated
  bmr: number | null;
  tdee: number | null;
  
  // State
  onboarding_completed: boolean;
  conversation_state: ConversationState;
  
  created_at: string;
  updated_at: string;
}

// ============================================
// Meal Types
// ============================================

export interface MealRecord {
  userId: number;
  from: string;
  profileName: string | null;
  timestamp: string;
  imageUrl: string | null;
  userNote: string;
  description: string;
  items: FoodItem[];
  totalKcal: number | null;
  kcalMin: number | null;
  kcalMax: number | null;
  totalProteinG: number | null;
  totalCarbsG: number | null;
  totalFatG: number | null;
  totalFiberG: number | null;
  date: string;
}

// ============================================
// Command Types
// ============================================

export type Command = 
  | 'show_menu'
  | 'register_food'
  | 'daily_summary'
  | 'weekly_stats'
  | 'monthly_stats'
  | 'show_profile'
  | 'unknown';

export interface ProcessedCommand {
  command: Command;
  response: string;
}

// ============================================
// n8n Types
// ============================================

export interface N8nItem<T = any> {
  json: T;
  binary?: Record<string, any>;
}

export type N8nItems<T = any> = N8nItem<T>[];

