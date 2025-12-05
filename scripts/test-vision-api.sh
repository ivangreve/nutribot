#!/bin/bash

# ==============================================
# Test Vision API
# ==============================================
# Script para probar el Vision API endpoint

API_URL="${1:-http://localhost:3000}"
TEST_IMAGE="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800"

echo "🧪 Testing Vision API"
echo "API URL: $API_URL"
echo ""

# Test 1: Health check
echo "1️⃣ Testing health endpoint..."
HEALTH_RESPONSE=$(curl -s "$API_URL/health")
echo "$HEALTH_RESPONSE" | jq '.'

if echo "$HEALTH_RESPONSE" | jq -e '.status == "ok"' > /dev/null; then
    echo "✅ Health check passed"
else
    echo "❌ Health check failed"
    exit 1
fi

echo ""

# Test 2: Estimate endpoint
echo "2️⃣ Testing estimate endpoint..."
echo "Image: $TEST_IMAGE"
echo "Analyzing... (this may take 5-10 seconds)"
echo ""

ESTIMATE_RESPONSE=$(curl -s -X POST "$API_URL/estimate" \
    -H "Content-Type: application/json" \
    -d "{\"image_url\": \"$TEST_IMAGE\"}")

echo "$ESTIMATE_RESPONSE" | jq '.'

if echo "$ESTIMATE_RESPONSE" | jq -e '.total_kcal' > /dev/null; then
    TOTAL_KCAL=$(echo "$ESTIMATE_RESPONSE" | jq -r '.total_kcal')
    DESCRIPTION=$(echo "$ESTIMATE_RESPONSE" | jq -r '.description')
    echo ""
    echo "✅ Estimation successful"
    echo "📊 Total calories: $TOTAL_KCAL kcal"
    echo "🍽️  Description: $DESCRIPTION"
else
    echo "❌ Estimation failed"
    exit 1
fi

echo ""
echo "✅ All tests passed!"
