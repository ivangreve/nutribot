#!/bin/bash

echo "🧪 Probando conexión PostgreSQL desde n8n"
echo "=========================================="
echo ""

# Verificar que n8n puede conectarse a PostgreSQL
echo "1️⃣ Verificando que n8n puede resolver 'postgres'..."
docker exec food-logger-n8n ping -c 1 postgres > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo "   ✅ n8n puede alcanzar el contenedor postgres"
else
    echo "   ❌ n8n NO puede alcanzar postgres"
    echo "   Verifica que ambos contenedores estén en la misma red"
fi
echo ""

# Verificar red
echo "2️⃣ Verificando red Docker..."
N8N_NETWORK=$(docker inspect food-logger-n8n --format='{{range $k, $v := .NetworkSettings.Networks}}{{$k}}{{end}}')
PG_NETWORK=$(docker inspect food-logger-postgres --format='{{range $k, $v := .NetworkSettings.Networks}}{{$k}}{{end}}')

echo "   n8n está en la red: $N8N_NETWORK"
echo "   PostgreSQL está en la red: $PG_NETWORK"

if [ "$N8N_NETWORK" = "$PG_NETWORK" ]; then
    echo "   ✅ Ambos contenedores están en la misma red"
else
    echo "   ❌ Los contenedores están en redes diferentes"
fi
echo ""

# Información de conexión
echo "3️⃣ Datos de conexión para n8n:"
echo "   ┌─────────────────────────────────────────┐"
echo "   │ Host: postgres                          │"
echo "   │ Database: n8n                           │"
echo "   │ User: n8n                               │"
echo "   │ Password: n8n_password                  │"
echo "   │ Port: 5432                              │"
echo "   │ SSL Mode: disable                       │"
echo "   └─────────────────────────────────────────┘"
echo ""

echo "4️⃣ Verificando que la tabla food_logs existe..."
TABLE_EXISTS=$(docker exec food-logger-postgres psql -U n8n -d n8n -tAc "SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'food_logs');")
if [ "$TABLE_EXISTS" = "t" ]; then
    echo "   ✅ Tabla food_logs existe y está lista"
    
    # Mostrar estructura
    echo ""
    echo "   Columnas de la tabla:"
    docker exec food-logger-postgres psql -U n8n -d n8n -c "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'food_logs' ORDER BY ordinal_position;" | grep -E "column_name|---|^[[:space:]]" | head -15
else
    echo "   ❌ Tabla food_logs NO existe"
    echo "   Ejecuta: docker exec -i food-logger-postgres psql -U n8n -d n8n < database/init.sql"
fi
echo ""

echo "=========================================="
echo "✅ Verificación completada!"
echo ""
echo "📝 Próximos pasos:"
echo "   1. Abre n8n: http://localhost:5678"
echo "   2. Ve a Settings → Credentials → Add Credential"
echo "   3. Busca 'Postgres' y usa los datos mostrados arriba"
echo "   4. Haz click en 'Test' para verificar la conexión"
echo "   5. Guarda la credencial"
echo ""
