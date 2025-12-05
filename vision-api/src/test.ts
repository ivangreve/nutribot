/**
 * Test script for Vision API
 */

import axios from 'axios';

const API_URL = process.env.API_URL || 'http://localhost:3000';
const TEST_IMAGE_URL = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800';

interface HealthResponse {
  status: string;
  timestamp: string;
  openai_configured: boolean;
}

interface VisionResponse {
  description: string;
  items: Array<{
    name: string;
    grams: number;
    kcal: number;
  }>;
  total_kcal: number;
  confidence: number;
}

async function testVisionAPI(): Promise<void> {
  console.log('🧪 Testing Vision API...\n');

  try {
    // Test 1: Health check
    console.log('1️⃣ Testing health endpoint...');
    const healthResponse = await axios.get<HealthResponse>(`${API_URL}/health`);
    console.log('✅ Health check:', healthResponse.data);
    console.log('');

    // Test 2: Estimate calories
    console.log('2️⃣ Testing estimate endpoint...');
    console.log(`Image URL: ${TEST_IMAGE_URL}`);
    console.log('Analyzing... (this may take 5-10 seconds)\n');

    const estimateResponse = await axios.post<VisionResponse>(`${API_URL}/estimate`, {
      image_url: TEST_IMAGE_URL,
    });

    console.log('✅ Estimation result:');
    console.log(JSON.stringify(estimateResponse.data, null, 2));
    console.log('');

    // Validar estructura
    const data = estimateResponse.data;
    if (data.description && data.items && data.total_kcal) {
      console.log('✅ Response structure is valid');
      console.log(`📊 Total calories: ${data.total_kcal} kcal`);
      console.log(`🍽️  Items detected: ${data.items.length}`);
      console.log(`🎯 Confidence: ${(data.confidence * 100).toFixed(0)}%`);
    } else {
      console.log('❌ Invalid response structure');
      process.exit(1);
    }
  } catch (error: any) {
    console.error('❌ Test failed:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    } else {
      console.error(error.message);
    }
    process.exit(1);
  }

  console.log('\n✅ All tests passed!');
}

// Run tests
testVisionAPI();
