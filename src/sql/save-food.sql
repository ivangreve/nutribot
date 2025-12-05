-- SaveFood
-- Guarda el registro de comida en food_logs
-- Input: datos de BuildMealRecord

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
) VALUES (
  {{ $json.userId }},
  '{{ $json.from }}',
  '{{ $json.date }}',
  '{{ $json.imageUrl }}',
  '{{ $json.description }}',
  '{{ JSON.stringify($json.items) }}'::jsonb,
  '{{ $json.userNote }}',
  {{ $json.totalKcal }},
  {{ $json.kcalMin }},
  {{ $json.kcalMax }},
  {{ $json.totalProteinG }},
  {{ $json.totalCarbsG }},
  {{ $json.totalFatG }},
  {{ $json.totalFiberG }},
  TRUE
)
RETURNING *;

