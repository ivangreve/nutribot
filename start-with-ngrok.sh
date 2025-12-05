#!/bin/bash
# ==============================================
# Start n8n with ngrok tunnel for Telegram
# ==============================================

set -e

echo "🚀 Iniciando Food Logger con ngrok..."
echo ""

# Detener servicios existentes
echo "🛑 Deteniendo servicios existentes..."
docker-compose down 2>/dev/null || true

# Matar ngrok existente
pkill -f "ngrok http" 2>/dev/null || true
sleep 2

# 1. Iniciar ngrok primero
echo "🌐 Iniciando ngrok en background..."
ngrok http 5678 --log=stdout > /tmp/ngrok.log 2>&1 &
NGROK_PID=$!
sleep 4

# 2. Obtener la URL de ngrok
echo "🔍 Obteniendo URL de ngrok..."
NGROK_URL=$(curl -s http://localhost:4040/api/tunnels 2>/dev/null | grep -o '"public_url":"https://[^"]*' | grep -o 'https://[^"]*' | head -1)

if [ -z "$NGROK_URL" ]; then
    echo "❌ Error: No se pudo obtener la URL de ngrok"
    echo "   Verificando logs..."
    cat /tmp/ngrok.log 2>/dev/null | tail -20
    kill $NGROK_PID 2>/dev/null
    exit 1
fi

echo "✅ URL de ngrok: $NGROK_URL"
echo ""

# 3. Levantar servicios con la URL de ngrok
echo "📦 Levantando servicios..."
export WEBHOOK_URL="${NGROK_URL}/"
docker-compose up -d

echo ""
echo "⏳ Esperando a que los servicios estén listos..."
sleep 15

echo ""
echo "=============================================="
echo "🎉 ¡Todo listo!"
echo ""
echo "📌 URLs:"
echo "   • n8n local:  http://localhost:5678"
echo "   • n8n público: $NGROK_URL"
echo "   • ngrok UI:    http://localhost:4040"
echo "   • Vision API:  http://localhost:3000"
echo ""
echo "🤖 Tu bot: https://t.me/nutri_fitness_bot"
echo ""
echo "📋 Credenciales n8n:"
echo "   • Usuario: admin"
echo "   • Password: admin123"
echo ""
echo "⚠️  NO cierres esta terminal - ngrok necesita seguir corriendo"
echo "    Presiona Ctrl+C para detener todo"
echo "=============================================="

# Función para limpiar al salir
cleanup() {
    echo ""
    echo "🛑 Deteniendo servicios..."
    docker-compose down
    kill $NGROK_PID 2>/dev/null
    echo "✅ Todo detenido"
    exit 0
}

trap cleanup SIGINT SIGTERM

# Mantener el script corriendo y mostrar logs de ngrok
wait $NGROK_PID
