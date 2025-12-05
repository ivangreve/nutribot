-- SavePendingMeal
-- Guarda los datos de comida pendiente en el usuario
-- Cambia el estado a 'confirming_meal'

UPDATE users SET
  pending_meal_data = '{{ JSON.stringify($json.pendingMealData) }}'::jsonb,
  conversation_state = 'confirming_meal',
  updated_at = NOW()
WHERE id = {{ $json.userId }}
RETURNING *;

