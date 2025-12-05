-- GetDailySummary
-- Obtiene el resumen del día actual
-- Input: userId de MergeData

SELECT 
  SUM(total_kcal) as total_kcal,
  SUM(total_protein_g) as total_protein_g,
  SUM(total_carbs_g) as total_carbs_g,
  SUM(total_fat_g) as total_fat_g,
  COUNT(*) as meals_count
FROM food_logs
WHERE user_id = {{ $json.userId }}
  AND date = CURRENT_DATE
  AND confirmed = TRUE;

