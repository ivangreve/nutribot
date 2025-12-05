/**
 * SavePendingMeal - Guarda la comida pendiente de confirmación
 * 
 * NO guarda en food_logs, solo en el usuario como pending_meal_data
 * Cambia el estado a 'confirming_meal'
 * 
 * Input: datos de BuildMealRecord
 * Output: datos + mensaje de confirmación
 */

const meal = $input.all()[0].json;
const userData = $('MergeData').first().json;
const user = userData.user;

// Detectar si es un re-análisis
const isReanalysis = meal.userNote && (
  meal.userNote.includes('CORRECCIÓN DEL USUARIO') || 
  meal.userNote.includes('Corrección del usuario') ||
  meal.userNote.includes('ANÁLISIS ANTERIOR')
);

// Obtener items del análisis anterior para comparar (si es reanalysis)
let previousItemNames = [];
if (isReanalysis && user.pending_meal_data && user.pending_meal_data.items) {
  previousItemNames = user.pending_meal_data.items.map(item => 
    item.name.toLowerCase().trim()
  );
}

// Función para detectar si un item es nuevo
const isNewItem = (itemName) => {
  if (!isReanalysis || previousItemNames.length === 0) return false;
  const nameLower = itemName.toLowerCase().trim();
  // Es nuevo si no existe ningún item anterior con nombre similar
  return !previousItemNames.some(prevName => 
    nameLower.includes(prevName) || prevName.includes(nameLower)
  );
};

// Preparar mensaje de confirmación
let msg = '';
if (isReanalysis) {
  msg += `🔄 *Análisis actualizado:*\n\n`;
} else {
  msg += `📸 *Análisis de tu comida:*\n\n`;
}

msg += `🍽️ ${meal.description}\n`;

if (meal.totalKcal) {
  msg += `📊 ~${Math.round(meal.totalKcal)} kcal`;
  if (meal.kcalMin && meal.kcalMax) {
    msg += ` (${meal.kcalMin}-${meal.kcalMax})`;
  }
  msg += '\n';
}

// Mostrar macros
if (meal.totalProteinG) msg += `🥩 Proteínas: ${Math.round(meal.totalProteinG)}g\n`;
if (meal.totalCarbsG) msg += `🍞 Carbohidratos: ${Math.round(meal.totalCarbsG)}g\n`;
if (meal.totalFatG) msg += `🥑 Grasas: ${Math.round(meal.totalFatG)}g\n`;

// Items detallados si hay
if (meal.items && meal.items.length > 0) {
  msg += `\n📋 *Detalle:*\n`;
  for (const item of meal.items) {
    const isNew = isNewItem(item.name);
    if (isNew) {
      msg += `• ${item.name} ✨ *AGREGADO*`;
    } else {
      msg += `• ${item.name}`;
    }
    if (item.grams) msg += ` (${item.grams}g)`;
    if (item.kcal) msg += ` - ${item.kcal} kcal`;
    msg += '\n';
  }
}

msg += `\n━━━━━━━━━━━━━━━━━━━━━━\n`;
msg += `¿Está correcto?\n\n`;
msg += `✅ *"sí"* para confirmar\n`;
msg += `❌ *"no"* para cancelar\n`;
msg += `✏️ O escribe otra corrección`;

return [{
  json: {
    ...meal,
    userId: userData.userId,
    from: meal.from,
    pendingMealData: meal,
    confirmationMessage: msg,
    nextState: 'confirming_meal'
  }
}];

