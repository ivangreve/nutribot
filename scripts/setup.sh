#!/bin/bash

# ==============================================
# Food Logger - Setup Script
# ==============================================
# Este script ayuda a configurar el proyecto rápidamente

set -e

echo "🍽️  Food Logger - Setup Script"
echo "================================"
echo ""

# Colores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Función para imprimir mensajes
print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_info() {
    echo -e "ℹ️  $1"
}

# Verificar Node.js
echo "Verificando prerequisitos..."
if ! command -v node &> /dev/null; then
    print_error "Node.js no está instalado"
    echo "Instala Node.js desde: https://nodejs.org/"
    exit 1
fi
print_success "Node.js $(node -v) instalado"

if ! command -v npm &> /dev/null; then
    print_error "npm no está instalado"
    exit 1
fi
print_success "npm $(npm -v) instalado"

echo ""

# Copiar .env.example
echo "Configurando variables de entorno..."
if [ ! -f .env ]; then
    cp .env.example .env
    print_success "Archivo .env creado"
    print_warning "IMPORTANTE: Edita .env y agrega tus credenciales"
else
    print_info ".env ya existe, no se sobrescribirá"
fi

echo ""

# Instalar dependencias de Vision API
echo "Instalando dependencias de Vision API..."
cd vision-api
if [ -f package.json ]; then
    npm install
    print_success "Dependencias de Vision API instaladas"
    
    # Copiar .env para Vision API
    if [ ! -f .env ]; then
        cp .env.example .env
        print_success "Archivo vision-api/.env creado"
        print_warning "IMPORTANTE: Edita vision-api/.env y agrega tu OPENAI_API_KEY"
    else
        print_info "vision-api/.env ya existe"
    fi
else
    print_error "package.json no encontrado en vision-api/"
fi
cd ..

echo ""

# Resumen
echo "================================"
echo "📋 Próximos pasos:"
echo ""
echo "1. Edita .env con tus credenciales:"
echo "   - TWILIO_ACCOUNT_SID"
echo "   - TWILIO_AUTH_TOKEN"
echo "   - TWILIO_WHATSAPP_NUMBER"
echo "   - GOOGLE_SHEET_ID"
echo ""
echo "2. Edita vision-api/.env:"
echo "   - OPENAI_API_KEY"
echo ""
echo "3. Inicia el servidor de Vision API:"
echo "   cd vision-api && npm start"
echo ""
echo "4. Importa el workflow en n8n:"
echo "   workflows/whatsapp_food_logger.json"
echo ""
echo "5. Configura el webhook en Twilio"
echo ""
echo "6. ¡Envía una foto de comida y prueba!"
echo ""
echo "📚 Documentación completa en docs/"
echo "🚀 Quick Start: docs/QUICK_START.md"
echo ""
print_success "Setup completado!"
