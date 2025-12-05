/**
 * BuildConfirmResponse - Genera respuesta después de confirmar comida
 * 
 * Input: 
 *   - HandleMealConfirmation: datos de la confirmación
 *   - GetDayTotal: totales del día
 *   - MergeData: datos del usuario
 * 
 * Output: Mensaje de confirmación con resumen del día
 */

const confirmData = $('HandleMealConfirmation').first().json;
const userData = $('MergeData').first().json;
const dayTotal = $input.all()[0].json;

const user = userData.user;
const meal = confirmData.pendingMeal;

const dayTotalKcal = parseInt(dayTotal.day_total_kcal) || 0;
const dayTotalProtein = parseFloat(dayTotal.day_total_protein_g) || 0;
const dayTotalCarbs = parseFloat(dayTotal.day_total_carbs_g) || 0;
const dayTotalFat = parseFloat(dayTotal.day_total_fat_g) || 0;

let msg = `✅ *¡Comida registrada!*\n\n`;
msg += `🍽️ ${meal.description}\n`;

if (meal.totalKcal) {
  msg += `📊 ${Math.round(meal.totalKcal)} kcal\n`;
}

// Resumen del día
msg += `\n━━━━━━━━━━━━━━━━━━━━━━\n`;
msg += `📈 *Resumen del día:*\n\n`;

const targetKcal = user.target_calories || 2000;
const remainingKcal = targetKcal - dayTotalKcal;
const percentKcal = Math.round((dayTotalKcal / targetKcal) * 100);

msg += `🔥 *Calorías:* ${dayTotalKcal} / ${targetKcal} kcal (${percentKcal}%)\n`;

if (remainingKcal > 0) {
  msg += `   Te quedan: ${remainingKcal} kcal\n`;
} else if (remainingKcal < 0) {
  msg += `   ⚠️ Excedido por: ${Math.abs(remainingKcal)} kcal\n`;
} else {
  msg += `   🎯 ¡Objetivo alcanzado!\n`;
}

// Macros del día
if (user.target_protein_g) {
  const pct = Math.round((dayTotalProtein / user.target_protein_g) * 100);
  msg += `\n🥩 Proteínas: ${Math.round(dayTotalProtein)}g / ${user.target_protein_g}g (${pct}%)`;
}
if (user.target_carbs_g) {
  const pct = Math.round((dayTotalCarbs / user.target_carbs_g) * 100);
  msg += `\n🍞 Carbos: ${Math.round(dayTotalCarbs)}g / ${user.target_carbs_g}g (${pct}%)`;
}
if (user.target_fat_g) {
  const pct = Math.round((dayTotalFat / user.target_fat_g) * 100);
  msg += `\n🥑 Grasas: ${Math.round(dayTotalFat)}g / ${user.target_fat_g}g (${pct}%)`;
}

return [{
  json: {
    from: userData.from || confirmData.from || user.phone_number,
    response: msg
  }
}];

