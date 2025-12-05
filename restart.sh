#!/bin/bash

# ==============================================
# Food Logger - Restart Script
# ==============================================
# Reinicia todo el stack limpiamente

set -e

# Colores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}"
echo "🍽️  Food Logger - Restart Script"
echo "================================"
echo -e "${NC}"

echo -e "${BLUE}Deteniendo servicios...${NC}"
docker-compose --profile dev down

echo ""
echo -e "${BLUE}Levantando servicios de nuevo...${NC}"
docker-compose --profile dev up -d --build

echo ""
echo -e "${GREEN}✅ Servicios reiniciados!${NC}"
echo ""

# Esperar a que los servicios estén listos
echo -e "${BLUE}Esperando a que los servicios estén listos...${NC}"
sleep 10

# Obtener URL de ngrok
echo ""
echo -e "${BLUE}🌐 Obteniendo URL pública de ngrok...${NC}"

# Intentar obtener la URL de ngrok con reintentos
NGROK_URL=""
for i in {1..10}; do
    NGROK_URL=$(curl -s http://localhost:4040/api/tunnels 2>/dev/null | grep -o '"public_url":"https://[^"]*' | head -1 | sed 's/"public_url":"//')
    if [ -n "$NGROK_URL" ]; then
        break
    fi
    echo -e "${YELLOW}⏳ Esperando ngrok... (intento $i/10)${NC}"
    sleep 2
done

if [ -n "$NGROK_URL" ]; then
    echo ""
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${GREEN}📡 URL PÚBLICA DE NGROK:${NC}"
    echo -e "${GREEN}   ${NGROK_URL}${NC}"
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo ""
    echo -e "${YELLOW}⚠️  Webhook URL para Twilio:${NC}"
    echo -e "${BLUE}   ${NGROK_URL}/webhook/whatsapp-food-webhook${NC}"
else
    echo -e "${RED}❌ No se pudo obtener la URL de ngrok${NC}"
    echo -e "${YELLOW}   Revisa manualmente en: http://localhost:4040${NC}"
fi

echo ""
echo -e "${BLUE}================================${NC}"
echo -e "${GREEN}🎉 Todo listo!${NC}"
echo ""
echo -e "${BLUE}Servicios:${NC}"
echo "  • n8n: http://localhost:5678"
echo "  • Vision API: http://localhost:3000"
echo "  • ngrok UI: http://localhost:4040"
echo ""
echo -e "${BLUE}Ver logs:${NC}"
echo "  docker-compose logs -f"
echo ""
