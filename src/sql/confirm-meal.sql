-- ConfirmMeal
-- Guarda la comida pendiente en food_logs y limpia pending_meal_data
-- Se ejecuta cuando el usuario confirma

INSERT INTO food_logs (
  user_id,
  from_number,
  date,
  image_url,
  description,
  items_json,
  user_note,
  total_kcal,
  kcal_min,
  kcal_max,
  total_protein_g,
  total_carbs_g,
  total_fat_g,
  total_fiber_g,
  confirmed
)
SELECT
  u.id,
  u.phone_number,
  COALESCE((u.pending_meal_data->>'date')::date, CURRENT_DATE),
  u.pending_meal_data->>'imageUrl',
  u.pending_meal_data->>'description',
  u.pending_meal_data->'items',
  u.pending_meal_data->>'userNote',
  (u.pending_meal_data->>'totalKcal')::integer,
  (u.pending_meal_data->>'kcalMin')::integer,
  (u.pending_meal_data->>'kcalMax')::integer,
  (u.pending_meal_data->>'totalProteinG')::decimal,
  (u.pending_meal_data->>'totalCarbsG')::decimal,
  (u.pending_meal_data->>'totalFatG')::decimal,
  (u.pending_meal_data->>'totalFiberG')::decimal,
  TRUE
FROM users u
WHERE u.id = {{ $json.userId }};

UPDATE users SET
  pending_meal_data = NULL,
  conversation_state = 'idle',
  updated_at = NOW()
WHERE id = {{ $json.userId }}
RETURNING id as "userId", phone_number as "from";

