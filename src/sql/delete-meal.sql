-- DeleteMeal
-- Elimina una comida y actualiza el estado del usuario

-- Eliminar la comida
DELETE FROM food_logs
WHERE id = {{ $json.mealToDelete.id }}
  AND user_id = {{ $json.userId }};

-- Actualizar estado del usuario
UPDATE users SET 
  conversation_state = 'idle',
  pending_meal_data = NULL,
  updated_at = NOW()
WHERE id = {{ $json.userId }};
