#!/bin/bash

# ==============================================
# Food Logger - Stop Script
# ==============================================
# Detiene todo el stack de Docker Compose

set -e

# Colores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}"
echo "🍽️  Food Logger - Stop Script"
echo "================================"
echo -e "${NC}"

# Preguntar qué hacer
echo "¿Qué quieres hacer?"
echo ""
echo "1) Detener y eliminar contenedores (mantener datos) [RECOMENDADO]"
echo "2) Detener servicios solamente (mantener contenedores)"
echo "3) Detener y eliminar TODO incluyendo datos ⚠️  [PELIGROSO]"
echo "4) Cancelar"
echo ""
read -p "Selecciona una opción (1-4) [1]: " -n 1 -r
echo

# Default a opción 1 si no se ingresa nada
if [ -z "$REPLY" ]; then
    REPLY=1
fi

case $REPLY in
    1)
        echo -e "${BLUE}Deteniendo y eliminando contenedores...${NC}"
        docker-compose --profile dev down
        echo -e "${GREEN}✅ Contenedores eliminados${NC}"
        echo "Los datos (volúmenes) se mantienen. Usa './start.sh' para reiniciar."
        ;;
    2)
        echo -e "${BLUE}Deteniendo servicios...${NC}"
        docker-compose --profile dev stop
        echo -e "${GREEN}✅ Servicios detenidos${NC}"
        echo "Los contenedores siguen existiendo. Usa 'docker-compose start' para reiniciar."
        ;;
    3)
        echo -e "${RED}⚠️  ADVERTENCIA: Esto eliminará TODOS los datos (workflows, ejecuciones, etc.)${NC}"
        read -p "¿Estás seguro? (escribe 'SI' para confirmar): " confirm
        if [ "$confirm" = "SI" ]; then
            echo -e "${BLUE}Deteniendo y eliminando TODO...${NC}"
            docker-compose --profile dev down -v --rmi local
            echo -e "${GREEN}✅ Todo eliminado${NC}"
            echo "Para reiniciar desde cero, usa './start.sh'"
        else
            echo -e "${YELLOW}Cancelado${NC}"
        fi
        ;;
    4)
        echo -e "${YELLOW}Cancelado${NC}"
        exit 0
        ;;
    *)
        echo -e "${RED}Opción inválida${NC}"
        exit 1
        ;;
esac

echo ""
echo -e "${BLUE}Estado actual:${NC}"
docker-compose ps
