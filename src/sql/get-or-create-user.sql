-- GetOrCreateUser
-- Crea un usuario nuevo o retorna el existente
-- Input: {{ $json.from }}, {{ $json.profileName }}

INSERT INTO users (phone_number, profile_name, conversation_state, onboarding_completed)
VALUES ('{{ $json.from }}', '{{ $json.profileName }}', 'onboarding_age', FALSE)
ON CONFLICT (phone_number) 
DO UPDATE SET 
  profile_name = COALESCE(EXCLUDED.profile_name, users.profile_name),
  updated_at = NOW()
RETURNING *;

