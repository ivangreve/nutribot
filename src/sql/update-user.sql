-- UpdateUser
-- Actualiza datos del usuario durante/después del onboarding
-- Input: datos de HandleOnboarding ($json.updateData, $json.nextState, etc.)

UPDATE users SET
  conversation_state = '{{ $json.nextState }}',
  age = COALESCE({{ $json.updateData.age ?? 'NULL' }}, age),
  sex = COALESCE({{ $json.updateData.sex ? "'" + $json.updateData.sex + "'" : 'NULL' }}, sex),
  weight_kg = COALESCE({{ $json.updateData.weight_kg ?? 'NULL' }}, weight_kg),
  height_cm = COALESCE({{ $json.updateData.height_cm ?? 'NULL' }}, height_cm),
  activity_level = COALESCE({{ $json.updateData.activity_level ? "'" + $json.updateData.activity_level + "'" : 'NULL' }}, activity_level),
  goal = COALESCE({{ $json.updateData.goal ? "'" + $json.updateData.goal + "'" : 'NULL' }}, goal),
  bmr = COALESCE({{ $json.updateData.bmr ?? 'NULL' }}, bmr),
  tdee = COALESCE({{ $json.updateData.tdee ?? 'NULL' }}, tdee),
  target_calories = COALESCE({{ $json.updateData.target_calories ?? 'NULL' }}, target_calories),
  target_protein_g = COALESCE({{ $json.updateData.target_protein_g ?? 'NULL' }}, target_protein_g),
  target_carbs_g = COALESCE({{ $json.updateData.target_carbs_g ?? 'NULL' }}, target_carbs_g),
  target_fat_g = COALESCE({{ $json.updateData.target_fat_g ?? 'NULL' }}, target_fat_g),
  onboarding_completed = CASE WHEN {{ $json.onboardingComplete === true }} THEN TRUE ELSE onboarding_completed END,
  updated_at = NOW()
WHERE id = {{ $json.userId }}
RETURNING *;
