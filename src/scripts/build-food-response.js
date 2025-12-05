/**
 * BuildFoodResponse - Construye la respuesta después de guardar comida
 * 
 * Input: 
 *   - BuildMealRecord: datos de la comida guardada
 *   - MergeData: datos del usuario (para objetivos)
 *   - GetDayTotal: totales del día
 * 
 * Output: Mensaje de respuesta para WhatsApp
 */

const meal = $('BuildMealRecord').first().json;
const userData = $('MergeData').first().json;
const dayTotal = $input.all()[0].json;

const user = userData.user;
const kcal = meal.totalKcal;
const dayTotalKcal = parseInt(dayTotal.day_total_kcal) || 0;
const dayTotalProtein = parseFloat(dayTotal.day_total_protein_g) || 0;
const dayTotalCarbs = parseFloat(dayTotal.day_total_carbs_g) || 0;
const dayTotalFat = parseFloat(dayTotal.day_total_fat_g) || 0;

let msg = '';

// Confirmar comida registrada
if (kcal) {
  msg += `✅ *Comida registrada*\n\n`;
  msg += `🍽️ ${meal.description}\n`;
  msg += `📊 ~${Math.round(kcal)} kcal`;
  
  if (meal.kcalMin && meal.kcalMax) {
    msg += ` (${meal.kcalMin}-${meal.kcalMax})`;
  }
  msg += '\n';
  
  // Mostrar macros si están disponibles
  if (meal.totalProteinG || meal.totalCarbsG || meal.totalFatG) {
    msg += `\n🥗 *Macros:*\n`;
    if (meal.totalProteinG) msg += `• Proteínas: ${Math.round(meal.totalProteinG)}g\n`;
    if (meal.totalCarbsG) msg += `• Carbohidratos: ${Math.round(meal.totalCarbsG)}g\n`;
    if (meal.totalFatG) msg += `• Grasas: ${Math.round(meal.totalFatG)}g\n`;
  }
} else {
  msg += `⚠️ No pude estimar las calorías de esta comida.\n`;
  msg += `La imagen fue guardada para revisión.\n`;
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
  msg += `   ✅ ¡Objetivo alcanzado!\n`;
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
    from: meal.from,
    response: msg
  }
}];

