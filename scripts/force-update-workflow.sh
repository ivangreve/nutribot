#!/bin/bash
# Script para forzar la actualización del workflow en n8n

set -e

echo "🔄 Forzando actualización del workflow en n8n..."
echo ""

# Verificar que n8n esté corriendo
if ! curl -s http://localhost:5678 > /dev/null; then
    echo "❌ n8n no está corriendo en http://localhost:5678"
    exit 1
fi

echo "✅ n8n está corriendo"
echo ""
echo "📝 Instrucciones para actualizar el workflow:"
echo ""
echo "1. Abre http://localhost:5678"
echo "2. Ve al workflow 'WhatsApp Food Logger (Simple)'"
echo "3. Click en '...' (menú) → 'Delete'"
echo "4. En la página principal, click 'Import from File'"
echo "5. Selecciona: workflows/whatsapp_food_logger_postgres.json"
echo ""
echo "O usa este comando para abrir n8n:"
echo "  open http://localhost:5678"
