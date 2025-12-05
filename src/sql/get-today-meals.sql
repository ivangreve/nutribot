-- GetTodayMeals
-- Obtiene todas las comidas del día actual para un usuario

SELECT 
    id,
    timestamp,
    description,
    total_kcal,
    total_protein_g,
    total_carbs_g,
    total_fat_g,
    items_json,
    image_url
FROM food_logs
WHERE user_id = {{ $json.userId }}
  AND date = CURRENT_DATE
  AND confirmed = TRUE
ORDER BY timestamp ASC;

