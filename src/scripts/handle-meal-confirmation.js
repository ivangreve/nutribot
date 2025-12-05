/**
 * HandleMealConfirmation - Procesa la respuesta del usuario
 * 
 * Estados posibles:
 * - Usuario dice "sí/ok/confirmar" → confirmar comida
 * - Usuario dice "no/cancelar" → cancelar
 * - Usuario dice otra cosa → es feedback para re-analizar
 * 
 * Input: mensaje del usuario + pending_meal_data del usuario
 * Output: acción a tomar (confirm/cancel/reanalyze)
 */

const inputData = $input.all()[0].json;
const user = inputData.user;
const message = (inputData.body || '').trim();
const messageLower = message.toLowerCase();
const pendingMeal = user.pending_meal_data;

// Si no hay comida pendiente, algo salió mal
if (!pendingMeal) {
  return [{
    json: {
      ...inputData,
      action: 'error',
      response: '❌ No hay comida pendiente de confirmación.\n\nEnvía una foto para registrar una comida.',
      nextState: 'idle'
    }
  }];
}

// Detectar confirmación (solo palabras exactas o muy similares)
const confirmWords = ['sí', 'si', 'yes', 'ok', 'confirmar', 'confirmo', 'dale', 'listo', 'bien', 'correcto', '1', '✅', 'perfecto', 'exacto'];
const cancelWords = ['no', 'cancelar', 'cancelo', 'descartar', 'anular', '2', '❌'];

let action = 'reanalyze'; // Por defecto, re-analizar con feedback
let response = '';
let nextState = 'confirming_meal';

// Verificar si es confirmación (SOLO si el mensaje completo es una palabra de confirmación)
const isConfirm = confirmWords.some(word => messageLower === word);

// Verificar si es cancelación
const isCancel = cancelWords.some(word => messageLower === word);

if (isConfirm) {
  action = 'confirm';
  nextState = 'idle';
}
else if (isCancel) {
  action = 'cancel';
  response = '❌ Comida cancelada.\n\nEnvía otra foto cuando quieras registrar una comida.';
  nextState = 'idle';
}
// Es feedback - preparar para re-análisis con contexto completo
else {
  action = 'reanalyze';
  response = '🔄 Re-analizando con tu información adicional...';
}

return [{
  json: {
    ...inputData,
    action,
    response,
    nextState,
    feedback: message,
    pendingMeal,
    userId: inputData.userId,
    from: inputData.from,
    // Para re-análisis
    imageUrl: pendingMeal.imageUrl,
    originalNote: pendingMeal.userNote,
    // Contexto completo para Vision API
    combinedNote: action === 'reanalyze' ? 
      `ANÁLISIS ANTERIOR: ${JSON.stringify(pendingMeal.items || [])}. CORRECCIÓN DEL USUARIO: ${message}. Agrega/modifica items según la corrección y recalcula totales.` 
      : pendingMeal.userNote
  }
}];

