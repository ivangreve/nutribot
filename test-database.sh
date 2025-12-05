#!/bin/bash

# Script para verificar la configuración de PostgreSQL

echo "🧪 Verificando configuración de PostgreSQL"
echo "=========================================="
echo ""

# Test 1: Verificar que PostgreSQL está corriendo
echo "1️⃣ Verificando contenedor PostgreSQL..."
if docker ps | grep -q food-logger-postgres; then
    echo "   ✅ PostgreSQL está corriendo"
else
    echo "   ❌ PostgreSQL NO está corriendo"
    exit 1
fi
echo ""

# Test 2: Verificar conexión
echo "2️⃣ Verificando conexión a la base de datos..."
if docker exec food-logger-postgres pg_isready -U n8n > /dev/null 2>&1; then
    echo "   ✅ Conexión exitosa"
else
    echo "   ❌ No se puede conectar a PostgreSQL"
    exit 1
fi
echo ""

# Test 3: Verificar que la tabla existe
echo "3️⃣ Verificando tabla food_logs..."
TABLE_EXISTS=$(docker exec food-logger-postgres psql -U n8n -d n8n -tAc "SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'food_logs');")
if [ "$TABLE_EXISTS" = "t" ]; then
    echo "   ✅ Tabla food_logs existe"
else
    echo "   ❌ Tabla food_logs NO existe"
    echo "   Ejecutando: docker exec -i food-logger-postgres psql -U n8n -d n8n < database/init.sql"
    docker exec -i food-logger-postgres psql -U n8n -d n8n < database/init.sql
fi
echo ""

# Test 4: Verificar estructura de la tabla
echo "4️⃣ Estructura de la tabla:"
docker exec food-logger-postgres psql -U n8n -d n8n -c "\d food_logs" | head -20
echo ""

# Test 5: Insertar registro de prueba
echo "5️⃣ Insertando registro de prueba..."
docker exec food-logger-postgres psql -U n8n -d n8n -c "
INSERT INTO food_logs (
    timestamp, 
    date, 
    from_number, 
    profile_name, 
    description, 
    items_json,
    total_kcal,
    kcal_min,
    kcal_max,
    user_note
) VALUES (
    NOW(), 
    CURRENT_DATE, 
    'whatsapp:+5491112345678', 
    'Test User', 
    'Ensalada de prueba con pollo',
    '[{\"name\":\"ensalada\",\"grams\":200,\"kcal\":100},{\"name\":\"pollo\",\"grams\":150,\"kcal\":250}]'::jsonb,
    350,
    280,
    420,
    'Almuerzo de prueba'
) RETURNING id, description, total_kcal;
" 2>&1 | grep -v "INSERT"
echo ""

# Test 6: Consultar registros
echo "6️⃣ Últimos 3 registros en la base de datos:"
docker exec food-logger-postgres psql -U n8n -d n8n -c "
SELECT 
    id,
    date,
    from_number,
    description,
    total_kcal
FROM food_logs 
ORDER BY timestamp DESC 
LIMIT 3;
"
echo ""

# Test 7: Verificar vista daily_totals
echo "7️⃣ Vista de totales diarios:"
docker exec food-logger-postgres psql -U n8n -d n8n -c "
SELECT * FROM daily_totals LIMIT 3;
"
echo ""

# Test 8: Estadísticas
echo "8️⃣ Estadísticas de la base de datos:"
docker exec food-logger-postgres psql -U n8n -d n8n -c "
SELECT 
    COUNT(*) as total_registros,
    COUNT(DISTINCT from_number) as usuarios_unicos,
    COUNT(DISTINCT date) as dias_con_registros,
    COALESCE(SUM(total_kcal), 0) as total_kcal_historico,
    COALESCE(AVG(total_kcal), 0)::INTEGER as promedio_kcal_por_comida
FROM food_logs;
"
echo ""

echo "=========================================="
echo "✅ Verificación completada!"
echo ""
echo "📊 Comandos útiles:"
echo "   Ver todos los registros:"
echo "   docker exec -it food-logger-postgres psql -U n8n -d n8n -c 'SELECT * FROM food_logs;'"
echo ""
echo "   Limpiar tabla de prueba:"
echo "   docker exec -it food-logger-postgres psql -U n8n -d n8n -c 'DELETE FROM food_logs;'"
echo ""
