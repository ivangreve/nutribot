-- Migración: Agregar columnas de macronutrientes a food_logs
-- Ejecutar este script si la tabla ya existe sin estas columnas

ALTER TABLE food_logs 
ADD COLUMN IF NOT EXISTS total_protein_g DECIMAL(10,2),
ADD COLUMN IF NOT EXISTS total_carbs_g DECIMAL(10,2),
ADD COLUMN IF NOT EXISTS total_fat_g DECIMAL(10,2),
ADD COLUMN IF NOT EXISTS total_fiber_g DECIMAL(10,2);
