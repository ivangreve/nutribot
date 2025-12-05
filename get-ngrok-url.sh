#!/bin/bash

# ==============================================
# Food Logger - Get ngrok URL
# ==============================================
# Obtiene la URL pública de ngrok

# Colores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}🌐 Obteniendo URL de ngrok...${NC}"
echo ""

# Verificar si ngrok está corriendo
if ! docker ps | grep -q food-logger-ngrok; then
    echo -e "${RED}❌ ngrok no está corriendo${NC}"
    echo -e "${YELLOW}   Inicia los servicios con: ./start.sh${NC}"
    exit 1
fi

# Intentar obtener la URL con reintentos
NGROK_URL=""
for i in {1..5}; do
    NGROK_URL=$(curl -s http://localhost:4040/api/tunnels 2>/dev/null | grep -o '"public_url":"https://[^"]*' | head -1 | sed 's/"public_url":"//')
    if [ -n "$NGROK_URL" ]; then
        break
    fi
    if [ $i -lt 5 ]; then
        echo -e "${YELLOW}⏳ Esperando... (intento $i/5)${NC}"
        sleep 2
    fi
done

if [ -n "$NGROK_URL" ]; then
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${GREEN}📡 URL PÚBLICA DE NGROK:${NC}"
    echo -e "${GREEN}   ${NGROK_URL}${NC}"
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo ""
    echo -e "${YELLOW}⚠️  Configura esta URL en Twilio:${NC}"
    echo -e "${BLUE}   ${NGROK_URL}/webhook/whatsapp-food-webhook${NC}"
    echo ""
    echo -e "${BLUE}📋 Copiar al portapapeles (macOS):${NC}"
    echo "   echo '${NGROK_URL}/webhook/whatsapp-food-webhook' | pbcopy"
else
    echo -e "${RED}❌ No se pudo obtener la URL${NC}"
    echo -e "${YELLOW}   Revisa manualmente en: http://localhost:4040${NC}"
    exit 1
fi
