#!/bin/bash
# Despliega el workflow actualizado a n8n usando su API REST

set -e

N8N_URL="http://localhost:5678"
WORKFLOW_NAME="WhatsApp Food Logger (Simple)"
PROJECT_ROOT="$(cd "$(dirname "$0")/.." && pwd)"

echo "============================================================"
echo "🚀 Desplegando Workflow a n8n"
echo "============================================================"
echo ""

# 1. Sincronizar funciones
echo "🔄 Sincronizando funciones TypeScript..."
python3 "$PROJECT_ROOT/scripts/sync-functions-to-workflow.py"
echo ""

# 2. Verificar conexión a n8n
echo "🔌 Conectando a n8n en $N8N_URL..."
if ! curl -s "$N8N_URL" > /dev/null; then
    echo "❌ No se pudo conectar a n8n en $N8N_URL"
    echo "   Asegúrate de que n8n esté corriendo:"
    echo "   docker-compose up -d"
    exit 1
fi
echo "✅ n8n está corriendo"
echo ""

# 3. Obtener ID del workflow
echo "🔍 Buscando workflow '$WORKFLOW_NAME'..."
WORKFLOW_ID=$(curl -s "$N8N_URL/api/v1/workflows" | \
    python3 -c "import sys, json; data = json.load(sys.stdin); print(next((w['id'] for w in data.get('data', []) if w.get('name') == '$WORKFLOW_NAME'), ''))")

if [ -z "$WORKFLOW_ID" ]; then
    echo "⚠️  Workflow '$WORKFLOW_NAME' no encontrado en n8n"
    echo "📤 Importando workflow automáticamente..."
    
    # Importar workflow
    IMPORT_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST \
        -H "Content-Type: application/json" \
        -d @"$PROJECT_ROOT/workflows/whatsapp_food_logger_postgres.json" \
        "$N8N_URL/api/v1/workflows")
    
    HTTP_CODE=$(echo "$IMPORT_RESPONSE" | tail -n1)
    
    if [ "$HTTP_CODE" = "200" ] || [ "$HTTP_CODE" = "201" ]; then
        WORKFLOW_ID=$(echo "$IMPORT_RESPONSE" | head -n-1 | python3 -c "import sys, json; print(json.load(sys.stdin).get('id', ''))")
        echo "✅ Workflow importado exitosamente (ID: $WORKFLOW_ID)"
        echo ""
        echo "🎉 Listo! Abre $N8N_URL para ver el workflow."
        exit 0
    else
        echo "❌ Error importando workflow (HTTP $HTTP_CODE)"
        echo "$IMPORT_RESPONSE" | head -n-1
        exit 1
    fi
fi

echo "✅ Workflow encontrado (ID: $WORKFLOW_ID)"
echo ""

# 4. Actualizar workflow
echo "📤 Actualizando workflow en n8n..."

# Leer workflow JSON y extraer solo los campos necesarios
WORKFLOW_DATA=$(cat "$PROJECT_ROOT/workflows/whatsapp_food_logger_postgres.json" | \
    python3 -c "import sys, json; data = json.load(sys.stdin); print(json.dumps({'name': data.get('name'), 'nodes': data.get('nodes'), 'connections': data.get('connections'), 'settings': data.get('settings'), 'staticData': data.get('staticData'), 'tags': data.get('tags', [])}))")

RESPONSE=$(curl -s -w "\n%{http_code}" -X PATCH \
    -H "Content-Type: application/json" \
    -d "$WORKFLOW_DATA" \
    "$N8N_URL/api/v1/workflows/$WORKFLOW_ID")

HTTP_CODE=$(echo "$RESPONSE" | tail -n1)

if [ "$HTTP_CODE" = "200" ]; then
    echo "✅ Workflow actualizado exitosamente!"
    echo ""
    echo "🎉 Listo! Abre $N8N_URL para ver los cambios."
else
    echo "❌ Error actualizando workflow (HTTP $HTTP_CODE)"
    echo "$RESPONSE" | head -n-1
    exit 1
fi
