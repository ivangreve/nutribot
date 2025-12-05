-- CancelMeal
-- Cancela la comida pendiente y limpia los datos

UPDATE users SET
  pending_meal_data = NULL,
  conversation_state = 'idle',
  updated_at = NOW()
WHERE id = {{ $json.userId }}
RETURNING *;

