-- Tabla para registros de comidas
CREATE TABLE IF NOT EXISTS food_logs (
    id SERIAL PRIMARY KEY,
    timestamp TIMESTAMP NOT NULL DEFAULT NOW(),
    date DATE NOT NULL,
    from_number VARCHAR(50) NOT NULL,
    profile_name VARCHAR(255),
    image_url TEXT,
    description TEXT,
    items_json JSONB,
    total_kcal INTEGER,
    kcal_min INTEGER,
    kcal_max INTEGER,
    total_protein_g DECIMAL(10,2),
    total_carbs_g DECIMAL(10,2),
    total_fat_g DECIMAL(10,2),
    total_fiber_g DECIMAL(10,2),
    user_note TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Índices para mejorar búsquedas
CREATE INDEX IF NOT EXISTS idx_food_logs_date ON food_logs(date);
CREATE INDEX IF NOT EXISTS idx_food_logs_from ON food_logs(from_number);
CREATE INDEX IF NOT EXISTS idx_food_logs_timestamp ON food_logs(timestamp);

-- Vista para obtener totales diarios
CREATE OR REPLACE VIEW daily_totals AS
SELECT 
    from_number,
    date,
    SUM(total_kcal) as total_kcal_day,
    COUNT(*) as meals_count
FROM food_logs
GROUP BY from_number, date
ORDER BY date DESC;
