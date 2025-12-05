-- GetWeeklyStats
-- Obtiene estadísticas de los últimos 7 días
-- Input: userId de MergeData

SELECT 
  date,
  SUM(total_kcal) as total_kcal,
  SUM(total_protein_g) as total_protein_g,
  SUM(total_carbs_g) as total_carbs_g,
  SUM(total_fat_g) as total_fat_g,
  COUNT(*) as meals_count
FROM food_logs
WHERE user_id = {{ $json.userId }}
  AND date >= CURRENT_DATE - INTERVAL '7 days'
  AND confirmed = TRUE
GROUP BY date
ORDER BY date DESC;

