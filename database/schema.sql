-- ============================================
-- FOOD LOGGER - COMPLETE DATABASE SCHEMA
-- ============================================

-- Tabla de usuarios
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    phone_number VARCHAR(50) UNIQUE NOT NULL,
    profile_name VARCHAR(255),
    
    -- Datos personales
    age INTEGER,
    sex VARCHAR(10) CHECK (sex IN ('male', 'female')),
    weight_kg DECIMAL(5,2),
    height_cm DECIMAL(5,2),
    activity_level VARCHAR(20) CHECK (activity_level IN ('sedentary', 'light', 'moderate', 'active', 'very_active')),
    
    -- Objetivos
    goal VARCHAR(20) CHECK (goal IN ('lose_weight', 'maintain', 'gain_muscle')),
    target_calories INTEGER,
    target_protein_g DECIMAL(6,2),
    target_carbs_g DECIMAL(6,2),
    target_fat_g DECIMAL(6,2),
    
    -- Calculados (Harris-Benedict)
    bmr INTEGER, -- Basal Metabolic Rate
    tdee INTEGER, -- Total Daily Energy Expenditure
    
    -- Estado de conversación
    onboarding_completed BOOLEAN DEFAULT FALSE,
    conversation_state VARCHAR(50) DEFAULT 'idle',
    pending_meal_data JSONB,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Tabla de comidas (actualizada)
CREATE TABLE IF NOT EXISTS food_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    from_number VARCHAR(50) NOT NULL,
    
    -- Datos básicos
    timestamp TIMESTAMP NOT NULL DEFAULT NOW(),
    date DATE NOT NULL,
    
    -- Datos de la comida
    image_url TEXT,
    description TEXT,
    items_json JSONB,
    user_note TEXT, -- Texto que acompañó la foto (ej: "200g de pollo")
    
    -- Nutrición
    total_kcal INTEGER,
    kcal_min INTEGER,
    kcal_max INTEGER,
    total_protein_g DECIMAL(10,2),
    total_carbs_g DECIMAL(10,2),
    total_fat_g DECIMAL(10,2),
    total_fiber_g DECIMAL(10,2),
    
    -- Estado
    confirmed BOOLEAN DEFAULT FALSE,
    user_weights_used BOOLEAN DEFAULT FALSE, -- Si el usuario proporcionó pesos
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT NOW(),
    
    -- Índices
    CONSTRAINT fk_user FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Tabla de resúmenes diarios
CREATE TABLE IF NOT EXISTS daily_summaries (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    
    -- Totales del día
    total_kcal INTEGER DEFAULT 0,
    total_protein_g DECIMAL(10,2) DEFAULT 0,
    total_carbs_g DECIMAL(10,2) DEFAULT 0,
    total_fat_g DECIMAL(10,2) DEFAULT 0,
    total_fiber_g DECIMAL(10,2) DEFAULT 0,
    
    meals_count INTEGER DEFAULT 0,
    
    -- Comparación con objetivos
    kcal_remaining INTEGER,
    protein_remaining_g DECIMAL(10,2),
    carbs_remaining_g DECIMAL(10,2),
    fat_remaining_g DECIMAL(10,2),
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    
    -- Constraint único por usuario y fecha
    UNIQUE(user_id, date)
);

-- ============================================
-- ÍNDICES PARA OPTIMIZACIÓN
-- ============================================

CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone_number);
CREATE INDEX IF NOT EXISTS idx_users_state ON users(conversation_state);
CREATE INDEX IF NOT EXISTS idx_food_logs_user ON food_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_food_logs_date ON food_logs(date);
CREATE INDEX IF NOT EXISTS idx_food_logs_user_date ON food_logs(user_id, date);
CREATE INDEX IF NOT EXISTS idx_food_logs_confirmed ON food_logs(confirmed);
CREATE INDEX IF NOT EXISTS idx_daily_summaries_user ON daily_summaries(user_id);
CREATE INDEX IF NOT EXISTS idx_daily_summaries_date ON daily_summaries(date);
CREATE INDEX IF NOT EXISTS idx_daily_summaries_user_date ON daily_summaries(user_id, date);

-- ============================================
-- FUNCIONES Y TRIGGERS
-- ============================================

-- Función para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger para users
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Trigger para daily_summaries
DROP TRIGGER IF EXISTS update_daily_summaries_updated_at ON daily_summaries;
CREATE TRIGGER update_daily_summaries_updated_at
    BEFORE UPDATE ON daily_summaries
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- VISTAS ÚTILES
-- ============================================

-- Vista de totales diarios (compatible con código existente)
CREATE OR REPLACE VIEW daily_totals AS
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

-- Vista de progreso de usuarios
CREATE OR REPLACE VIEW user_progress AS
SELECT 
    u.id as user_id,
    u.phone_number,
    u.profile_name,
    u.target_calories,
    u.target_protein_g,
    u.target_carbs_g,
    u.target_fat_g,
    ds.date,
    ds.total_kcal,
    ds.total_protein_g,
    ds.total_carbs_g,
    ds.total_fat_g,
    ds.meals_count,
    ds.kcal_remaining,
    ds.protein_remaining_g,
    ds.carbs_remaining_g,
    ds.fat_remaining_g,
    ROUND((ds.total_kcal::DECIMAL / NULLIF(u.target_calories, 0)) * 100, 1) as kcal_percentage,
    ROUND((ds.total_protein_g::DECIMAL / NULLIF(u.target_protein_g, 0)) * 100, 1) as protein_percentage
FROM users u
LEFT JOIN daily_summaries ds ON u.id = ds.user_id
WHERE u.onboarding_completed = TRUE
ORDER BY ds.date DESC;

-- ============================================
-- COMENTARIOS
-- ============================================

COMMENT ON TABLE users IS 'Tabla de usuarios del sistema de tracking nutricional';
COMMENT ON TABLE food_logs IS 'Registro de comidas de los usuarios';
COMMENT ON TABLE daily_summaries IS 'Resúmenes diarios de nutrición por usuario';
COMMENT ON COLUMN users.bmr IS 'Tasa Metabólica Basal calculada con Harris-Benedict';
COMMENT ON COLUMN users.tdee IS 'Gasto Energético Diario Total (BMR × factor de actividad)';
COMMENT ON COLUMN users.conversation_state IS 'Estado actual de la conversación: idle, onboarding_age, confirming_meal, etc.';
COMMENT ON COLUMN food_logs.user_weights_used IS 'Indica si el usuario proporcionó pesos específicos en el mensaje';
