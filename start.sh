#!/bin/bash

# ==============================================
# Food Logger - Start Script
# ==============================================
# Levanta todo el stack con Docker Compose + ngrok

set -e

# Colores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}"
echo "🍽️  Food Logger - Docker Stack"
echo "================================"
echo -e "${NC}"

# Verificar Docker
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker no está instalado${NC}"
    echo "Instala Docker desde: https://www.docker.com/get-started"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}❌ Docker Compose no está instalado${NC}"
    echo "Instala Docker Compose desde: https://docs.docker.com/compose/install/"
    exit 1
fi

echo -e "${GREEN}✅ Docker instalado${NC}"
echo -e "${GREEN}✅ Docker Compose instalado${NC}"
echo ""

# Verificar .env
if [ ! -f .env ]; then
    echo -e "${YELLOW}⚠️  Archivo .env no encontrado${NC}"
    echo "Copiando .env.example a .env..."
    cp .env.example .env
    echo -e "${GREEN}✅ Archivo .env creado${NC}"
    echo ""
    echo -e "${YELLOW}⚠️  IMPORTANTE: Edita .env y agrega tus credenciales:${NC}"
    echo "   - GEMINI_API_KEY"
    echo "   - TWILIO_ACCOUNT_SID"
    echo "   - TWILIO_AUTH_TOKEN"
    echo "   - GOOGLE_SHEET_ID"
    echo ""
    read -p "¿Quieres editar .env ahora? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        ${EDITOR:-nano} .env
    fi
fi

echo ""
echo -e "${BLUE}🚀 Levantando servicios con ngrok...${NC}"
echo ""

# Levantar todo con ngrok
docker-compose --profile dev up -d --build

echo ""
echo -e "${GREEN}✅ Servicios iniciados!${NC}"
echo ""

# Esperar a que los servicios estén listos
echo -e "${BLUE}Esperando a que los servicios estén listos...${NC}"
sleep 10

# Verificar servicios
echo ""
echo -e "${BLUE}📊 Estado de los servicios:${NC}"
echo ""

# n8n
if curl -s http://localhost:5678/healthz > /dev/null 2>&1; then
    echo -e "${GREEN}✅ n8n: http://localhost:5678${NC}"
    echo "   Usuario: admin"
    echo "   Password: admin123"
else
    echo -e "${YELLOW}⏳ n8n: Iniciando...${NC}"
fi

# Vision API
if curl -s http://localhost:3000/health > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Vision API: http://localhost:3000${NC}"
else
    echo -e "${YELLOW}⏳ Vision API: Iniciando...${NC}"
fi

# PostgreSQL
if docker exec food-logger-postgres pg_isready -U n8n > /dev/null 2>&1; then
    echo -e "${GREEN}✅ PostgreSQL: Corriendo${NC}"
else
    echo -e "${YELLOW}⏳ PostgreSQL: Iniciando...${NC}"
fi

# ngrok
if docker ps | grep -q food-logger-ngrok; then
    echo -e "${GREEN}✅ ngrok: http://localhost:4040${NC}"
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
        echo -e "${YELLOW}⚠️  IMPORTANTE: Configura esta URL en Twilio:${NC}"
        echo -e "${BLUE}   ${NGROK_URL}/webhook/whatsapp-food-webhook${NC}"
        echo ""
    else
        echo -e "${RED}❌ No se pudo obtener la URL de ngrok${NC}"
        echo -e "${YELLOW}   Revisa manualmente en: http://localhost:4040${NC}"
    fi
else
    echo -e "${YELLOW}⚠️ ngrok no está corriendo${NC}"
fi

echo ""
echo -e "${BLUE}================================${NC}"
echo -e "${GREEN}🎉 Stack listo!${NC}"
echo ""
echo -e "${BLUE}Próximos pasos:${NC}"
echo ""
echo "1. Abre n8n: http://localhost:5678"
echo "   Login: admin / admin123"
echo ""
echo "2. Importa el workflow:"
echo "   workflows/whatsapp_food_logger.json"
echo ""
echo "3. Configura credenciales en n8n:"
echo "   - Twilio (HTTP Basic Auth)"
echo "   - Google Sheets (OAuth2)"
echo ""
echo "4. Configura webhook en Twilio:"
echo "   URL: <ngrok-url>/webhook/whatsapp-food-webhook"
echo "   Método: POST"
echo "   (Ver URL arriba o en http://localhost:4040)"
echo ""
echo -e "${BLUE}Comandos útiles:${NC}"
echo "  docker-compose logs -f          # Ver logs"
echo "  docker-compose restart          # Reiniciar"
echo "  docker-compose down             # Detener"
echo "  ./stop.sh                       # Script de stop"
echo ""
echo -e "${GREEN}¡Disfruta! 🚀${NC}"
