-- ============================================
-- MIGRACIÓN 001: Agregar sistema de usuarios
-- ============================================
-- Ejecutar este script para actualizar la BD existente

BEGIN;

-- 1. Crear tabla de usuarios
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    phone_number VARCHAR(50) UNIQUE NOT NULL,
    profile_name VARCHAR(255),
    
    age INTEGER,
    sex VARCHAR(10) CHECK (sex IN ('male', 'female')),
    weight_kg DECIMAL(5,2),
    height_cm DECIMAL(5,2),
    activity_level VARCHAR(20) CHECK (activity_level IN ('sedentary', 'light', 'moderate', 'active', 'very_active')),
    
    goal VARCHAR(20) CHECK (goal IN ('lose_weight', 'maintain', 'gain_muscle')),
    target_calories INTEGER,
    target_protein_g DECIMAL(6,2),
    target_carbs_g DECIMAL(6,2),
    target_fat_g DECIMAL(6,2),
    
    bmr INTEGER,
    tdee INTEGER,
    
    onboarding_completed BOOLEAN DEFAULT FALSE,
    conversation_state VARCHAR(50) DEFAULT 'idle',
    pending_meal_data JSONB,
    
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- 2. Agregar columna user_id a food_logs (si no existe)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='food_logs' AND column_name='user_id') THEN
        ALTER TABLE food_logs ADD COLUMN user_id INTEGER REFERENCES users(id) ON DELETE CASCADE;
    END IF;
END $$;

-- 3. Agregar nuevas columnas a food_logs
ALTER TABLE food_logs 
ADD COLUMN IF NOT EXISTS confirmed BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS user_weights_used BOOLEAN DEFAULT FALSE;

-- 4. Migrar datos existentes: crear usuarios a partir de from_number
INSERT INTO users (phone_number, profile_name, onboarding_completed, conversation_state)
SELECT DISTINCT 
    from_number,
    profile_name,
    FALSE, -- Necesitarán completar onboarding
    'idle'
FROM food_logs
WHERE from_number IS NOT NULL
ON CONFLICT (phone_number) DO NOTHING;

-- 5. Actualizar user_id en food_logs existentes
UPDATE food_logs fl
SET user_id = u.id
FROM users u
WHERE fl.from_number = u.phone_number
AND fl.user_id IS NULL;

-- 6. Marcar comidas existentes como confirmadas
UPDATE food_logs
SET confirmed = TRUE
WHERE confirmed IS NULL OR confirmed = FALSE;

-- 7. Crear tabla daily_summaries
CREATE TABLE IF NOT EXISTS daily_summaries (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    
    total_kcal INTEGER DEFAULT 0,
    total_protein_g DECIMAL(10,2) DEFAULT 0,
    total_carbs_g DECIMAL(10,2) DEFAULT 0,
    total_fat_g DECIMAL(10,2) DEFAULT 0,
    total_fiber_g DECIMAL(10,2) DEFAULT 0,
    
    meals_count INTEGER DEFAULT 0,
    
    kcal_remaining INTEGER,
    protein_remaining_g DECIMAL(10,2),
    carbs_remaining_g DECIMAL(10,2),
    fat_remaining_g DECIMAL(10,2),
    
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    
    UNIQUE(user_id, date)
);

-- 8. Poblar daily_summaries con datos existentes
INSERT INTO daily_summaries (user_id, date, total_kcal, total_protein_g, total_carbs_g, total_fat_g, total_fiber_g, meals_count)
SELECT 
    user_id,
    date,
    SUM(total_kcal) as total_kcal,
    SUM(total_protein_g) as total_protein_g,
    SUM(total_carbs_g) as total_carbs_g,
    SUM(total_fat_g) as total_fat_g,
    SUM(total_fiber_g) as total_fiber_g,
    COUNT(*) as meals_count
FROM food_logs
WHERE user_id IS NOT NULL AND confirmed = TRUE
GROUP BY user_id, date
ON CONFLICT (user_id, date) DO UPDATE SET
    total_kcal = EXCLUDED.total_kcal,
    total_protein_g = EXCLUDED.total_protein_g,
    total_carbs_g = EXCLUDED.total_carbs_g,
    total_fat_g = EXCLUDED.total_fat_g,
    total_fiber_g = EXCLUDED.total_fiber_g,
    meals_count = EXCLUDED.meals_count,
    updated_at = NOW();

-- 9. Crear índices
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone_number);
CREATE INDEX IF NOT EXISTS idx_users_state ON users(conversation_state);
CREATE INDEX IF NOT EXISTS idx_food_logs_user ON food_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_food_logs_confirmed ON food_logs(confirmed);
CREATE INDEX IF NOT EXISTS idx_daily_summaries_user_date ON daily_summaries(user_id, date);

-- 10. Crear función para updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 11. Crear triggers
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_daily_summaries_updated_at ON daily_summaries;
CREATE TRIGGER update_daily_summaries_updated_at
    BEFORE UPDATE ON daily_summaries
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- 12. Recrear vista daily_totals (compatible con código existente)
DROP VIEW IF EXISTS daily_totals;
CREATE VIEW daily_totals AS
SELECT 
    fl.user_id,
    u.phone_number as from_number,
    fl.date,
    SUM(fl.total_kcal) as day_total_kcal,
    SUM(fl.total_protein_g) as day_total_protein_g,
    SUM(fl.total_carbs_g) as day_total_carbs_g,
    SUM(fl.total_fat_g) as day_total_fat_g,
    COUNT(*) as meals_count
FROM food_logs fl
JOIN users u ON fl.user_id = u.id
WHERE fl.confirmed = TRUE
GROUP BY fl.user_id, u.phone_number, fl.date
ORDER BY fl.date DESC;

COMMIT;

-- Verificar migración
SELECT 'Migración completada exitosamente' as status;
SELECT COUNT(*) as total_users FROM users;
SELECT COUNT(*) as total_food_logs FROM food_logs;
SELECT COUNT(*) as total_daily_summaries FROM daily_summaries;
