#!/bin/bash

# Test script for Vision API
echo "🧪 Testing Food Vision API"
echo "=========================="
echo ""

# Test 1: Health Check
echo "1️⃣ Health Check:"
curl -s http://localhost:3000/health | jq .
echo ""
echo ""

# Test 2: API Info
echo "2️⃣ API Info:"
curl -s http://localhost:3000/ | jq .
echo ""
echo ""

# Test 3: Analyze Food Image (example with a real food image URL)
echo "3️⃣ Analyze Food Image:"
echo "Using sample food image..."
curl -s -X POST http://localhost:3000/estimate \
  -H "Content-Type: application/json" \
  -d '{
    "image_url": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800"
  }' | jq .

echo ""
echo "✅ Tests completed!"
