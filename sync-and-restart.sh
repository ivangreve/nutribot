#!/bin/bash
# Script para sincronizar funciones TypeScript y reiniciar n8n

set -e

echo "🔄 Sincronizando funciones TypeScript al workflow..."
python3 scripts/sync-functions-to-workflow.py

echo ""
echo "🔄 Reiniciando n8n..."
docker-compose restart n8n

echo ""
echo "✅ ¡Listo! Las funciones han sido sincronizadas y n8n reiniciado."
echo "📝 Abre http://localhost:5678 para ver los cambios."
