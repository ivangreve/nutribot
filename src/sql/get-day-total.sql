-- GetDayTotal
-- Obtiene los totales del día para el usuario
-- Usado después de confirmar una comida

SELECT 
  COALESCE(SUM(total_kcal), 0) as day_total_kcal,
  COALESCE(SUM(total_protein_g), 0) as day_total_protein_g,
  COALESCE(SUM(total_carbs_g), 0) as day_total_carbs_g,
  COALESCE(SUM(total_fat_g), 0) as day_total_fat_g,
  COUNT(*) as meals_count
FROM food_logs
WHERE user_id = {{ $json.userId }}
  AND date = CURRENT_DATE
  AND confirmed = TRUE;

