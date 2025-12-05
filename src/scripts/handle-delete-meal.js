/**
 * HandleDeleteMeal - Maneja la eliminación de comidas
 * 
 * Estados:
 * - deleting_meal: mostrando lista de comidas para eliminar
 * - confirming_delete: confirmando eliminación
 */

// Obtener datos del input
const allInputs = $input.all();
const inputData = allInputs[0].json;

// Obtener usuario desde MergeData
const user = $('MergeData').first().json.user;
const message = ($('ParseIncoming').first().json.body || '').trim();
const state = user.conversation_state || 'idle';
const userId = user.id;

// Comidas del día (viene de GetTodayMeals - puede ser array de resultados)
let todayMeals = [];
if (Array.isArray(inputData)) {
  todayMeals = inputData;
} else if (inputData && typeof inputData === 'object') {
  // Si es un solo objeto con los campos de comida
  if (inputData.id && inputData.total_kcal !== undefined) {
    todayMeals = [inputData];
  }
}

// Si GetTodayMeals devuelve múltiples items
if (allInputs.length > 1 || (allInputs.length === 1 && allInputs[0].json.id)) {
  todayMeals = allInputs.map(item => item.json);
}

// Pendiente de eliminación (guardado en pending_meal_data durante confirming_delete)
const pendingDelete = user.pending_meal_data;

let response = '';
let nextState = 'idle';
let mealToDelete = null;
let updateQuery = '';

// Detectar si el usuario quiere reiniciar el flujo (escribió "7" o "eliminar")
const messageLower = message.toLowerCase();
const isRestartCommand = messageLower === '7' || messageLower === 'eliminar' || messageLower === 'borrar';

// Estado inicial o reinicio del flujo - mostrar lista de comidas
if (state === 'idle' || state === 'deleting_meal_init' || isRestartCommand) {
  if (!todayMeals || todayMeals.length === 0) {
    response = `📭 *No hay comidas registradas hoy*

No tienes comidas para eliminar.

📸 Envía una foto para registrar tu primera comida del día.

_Escribe "menu" para ver las opciones_`;
    nextState = 'idle';
    updateQuery = `UPDATE users SET conversation_state = 'idle' WHERE id = ${userId};`;
  } else {
    let mealsList = '';
    todayMeals.forEach((meal, index) => {
      const time = new Date(meal.timestamp).toLocaleTimeString('es-AR', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: false 
      });
      const description = meal.description || 'Comida sin descripción';
      const shortDesc = description.length > 40 ? description.substring(0, 40) + '...' : description;
      mealsList += `${index + 1}️⃣ *${time}* - ${shortDesc}\n   🔥 ${meal.total_kcal} kcal\n\n`;
    });
    
    response = `🗑️ *Eliminar Comida*

━━━━━━━━━━━━━━━━━━━━

📋 *Comidas de hoy:*

${mealsList}
━━━━━━━━━━━━━━━━━━━━

❌ Escribe *"cancelar"* para salir

_¿Cuál quieres eliminar? (1-${todayMeals.length})_`;
    
    nextState = 'deleting_meal';
    // Guardar las comidas en pending_meal_data para tenerlas disponibles
    const mealsForStorage = todayMeals.map(m => ({
      id: m.id,
      description: m.description,
      total_kcal: m.total_kcal,
      timestamp: m.timestamp
    }));
    updateQuery = `UPDATE users SET conversation_state = 'deleting_meal', pending_meal_data = '${JSON.stringify(mealsForStorage)}'::jsonb WHERE id = ${userId};`;
  }
}

// Seleccionando comida a eliminar
else if (state === 'deleting_meal') {
  const option = message.toLowerCase();
  
  // Recuperar las comidas guardadas
  const savedMeals = Array.isArray(pendingDelete) ? pendingDelete : [];
  
  if (option === 'cancelar' || option === 'salir' || option === '0') {
    response = `👍 *Cancelado*

No se eliminó ninguna comida.

_Escribe "menu" para ver las opciones_`;
    nextState = 'idle';
    updateQuery = `UPDATE users SET conversation_state = 'idle', pending_meal_data = NULL WHERE id = ${userId};`;
  }
  else {
    const mealIndex = parseInt(message) - 1;
    
    if (isNaN(mealIndex) || mealIndex < 0 || mealIndex >= savedMeals.length) {
      response = `⚠️ *Opción no válida*

Escribe un número del 1 al ${savedMeals.length}.

❌ O escribe "cancelar" para salir`;
      nextState = 'deleting_meal';
      updateQuery = ''; // No actualizar nada
    } else {
      const meal = savedMeals[mealIndex];
      const time = new Date(meal.timestamp).toLocaleTimeString('es-AR', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: false 
      });
      
      response = `⚠️ *¿Eliminar esta comida?*

━━━━━━━━━━━━━━━━━━━━

🍽️ *${meal.description || 'Comida'}*
⏰ Hora: ${time}
🔥 Calorías: ${meal.total_kcal} kcal

━━━━━━━━━━━━━━━━━━━━

✅ Escribe *"sí"* para confirmar
❌ Escribe *"no"* para cancelar`;
      
      nextState = 'confirming_delete';
      // Guardar la comida seleccionada para eliminar
      updateQuery = `UPDATE users SET conversation_state = 'confirming_delete', pending_meal_data = '${JSON.stringify(meal)}'::jsonb WHERE id = ${userId};`;
    }
  }
}

// Confirmando eliminación
else if (state === 'confirming_delete') {
  const option = message.toLowerCase().trim();
  
  // Palabras de confirmación (variantes comunes)
  const confirmWords = ['sí', 'si', 'yes', 'ok', 'dale', 'mandale', 'bueno', 'listo', 'confirmar', 'confirmo', 'seguro', 'adelante', 'va', 'claro', '1', 'sep', 'sip', 'yep', 'okey'];
  const cancelWords = ['no', 'cancelar', 'cancelo', 'nop', 'nope', 'salir', '0', 'na', 'nah'];
  
  const isConfirm = confirmWords.some(word => option === word);
  const isCancel = cancelWords.some(word => option === word);
  
  if (isConfirm) {
    if (pendingDelete && pendingDelete.id) {
      mealToDelete = pendingDelete;
      response = `✅ *¡Comida eliminada!*

━━━━━━━━━━━━━━━━━━━━

🗑️ Se eliminó:
• ${pendingDelete.description || 'Comida'}
• 🔥 -${pendingDelete.total_kcal} kcal

📊 Tu resumen del día ha sido actualizado.

_Escribe "resumen" para ver el nuevo total_`;
      nextState = 'idle';
      updateQuery = `UPDATE users SET conversation_state = 'idle', pending_meal_data = NULL WHERE id = ${userId};`;
    } else {
      response = `⚠️ Error: No se encontró la comida a eliminar.

_Escribe "eliminar" para intentar de nuevo_`;
      nextState = 'idle';
      updateQuery = `UPDATE users SET conversation_state = 'idle', pending_meal_data = NULL WHERE id = ${userId};`;
    }
  }
  else if (isCancel) {
    response = `👍 *Cancelado*

No se eliminó la comida.

_Escribe "menu" para ver las opciones_`;
    nextState = 'idle';
    mealToDelete = null;
    updateQuery = `UPDATE users SET conversation_state = 'idle', pending_meal_data = NULL WHERE id = ${userId};`;
  }
  else {
    response = `⚠️ *Respuesta no válida*

✅ Escribe *"sí"* o *"dale"* para eliminar
❌ Escribe *"no"* para cancelar`;
    nextState = 'confirming_delete';
    // Query dummy para evitar error de query vacía - no cambia nada
    updateQuery = `SELECT 1;`;
  }
}

return [{
  json: {
    response,
    nextState,
    mealToDelete,
    updateQuery,
    userId,
    command: 'delete_meal'
  }
}];
