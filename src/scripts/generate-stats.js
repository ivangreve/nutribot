/**
 * GenerateStats - Genera respuestas de estadísticas
 * 
 * Input:
 *   - ProcessCommand: contiene el comando (daily_summary, weekly_stats, monthly_stats)
 *   - Query SQL: datos de estadísticas
 *   - MergeData: datos del usuario
 * 
 * Output: Mensaje formateado para WhatsApp
 */

const commandData = $('ProcessCommand').first().json;
const userData = $('MergeData').first().json;
const statsData = $input.all();
const command = commandData.command;
const user = userData.user;

let response = '';

// ===== RESUMEN DIARIO =====
if (command === 'daily_summary') {
  const data = statsData[0]?.json || {};
  
  const totalKcal = parseInt(data.total_kcal) || 0;
  const totalProtein = parseFloat(data.total_protein_g) || 0;
  const totalCarbs = parseFloat(data.total_carbs_g) || 0;
  const totalFat = parseFloat(data.total_fat_g) || 0;
  const mealsCount = parseInt(data.meals_count) || 0;
  
  const targetKcal = user.target_calories || 2000;
  const targetProtein = user.target_protein_g || 150;
  const targetCarbs = user.target_carbs_g || 200;
  const targetFat = user.target_fat_g || 65;
  
  const remainingKcal = targetKcal - totalKcal;
  const percentKcal = Math.round((totalKcal / targetKcal) * 100);
  const percentProtein = Math.round((totalProtein / targetProtein) * 100);
  const percentCarbs = Math.round((totalCarbs / targetCarbs) * 100);
  const percentFat = Math.round((totalFat / targetFat) * 100);
  
  response = `📊 *Resumen de Hoy*\n\n`;
  response += `🔥 *Calorías:* ${totalKcal} / ${targetKcal} kcal (${percentKcal}%)\n`;
  
  if (remainingKcal > 0) {
    response += `   Restantes: ${remainingKcal} kcal\n`;
  } else if (remainingKcal === 0) {
    response += `   ✅ ¡Objetivo alcanzado!\n`;
  } else {
    response += `   ⚠️ Excedido por ${Math.abs(remainingKcal)} kcal\n`;
  }
  
  response += `\n🥗 *Macronutrientes:*\n`;
  response += `• Proteínas: ${Math.round(totalProtein)}g / ${targetProtein}g (${percentProtein}%)\n`;
  response += `• Carbohidratos: ${Math.round(totalCarbs)}g / ${targetCarbs}g (${percentCarbs}%)\n`;
  response += `• Grasas: ${Math.round(totalFat)}g / ${targetFat}g (${percentFat}%)\n`;
  response += `\n🍽️ *Comidas registradas:* ${mealsCount}`;
  
  // Motivación
  if (percentKcal < 80) {
    response += `\n\n💪 ¡Vas bien! Recuerda comer suficiente.`;
  } else if (percentKcal >= 80 && percentKcal <= 110) {
    response += `\n\n🎯 ¡Excelente! Estás en tu rango objetivo.`;
  } else {
    response += `\n\n⚠️ Has excedido tu objetivo. Considera opciones más ligeras.`;
  }
}

// ===== ESTADÍSTICAS SEMANALES =====
else if (command === 'weekly_stats') {
  let totalKcalWeek = 0;
  let totalProteinWeek = 0;
  let totalCarbsWeek = 0;
  let totalFatWeek = 0;
  let daysWithData = 0;
  
  for (const item of statsData) {
    const day = item.json;
    if (day.total_kcal) {
      totalKcalWeek += parseInt(day.total_kcal);
      totalProteinWeek += parseFloat(day.total_protein_g || 0);
      totalCarbsWeek += parseFloat(day.total_carbs_g || 0);
      totalFatWeek += parseFloat(day.total_fat_g || 0);
      daysWithData++;
    }
  }
  
  const avgKcal = daysWithData > 0 ? Math.round(totalKcalWeek / daysWithData) : 0;
  const avgProtein = daysWithData > 0 ? Math.round(totalProteinWeek / daysWithData) : 0;
  const avgCarbs = daysWithData > 0 ? Math.round(totalCarbsWeek / daysWithData) : 0;
  const avgFat = daysWithData > 0 ? Math.round(totalFatWeek / daysWithData) : 0;
  
  const targetKcal = user.target_calories || 2000;
  const avgDiff = avgKcal - targetKcal;
  
  response = `📈 *Estadísticas Semanales*\n\n`;
  response += `📅 *Días con registro:* ${daysWithData} / 7\n\n`;
  response += `🔥 *Promedio diario:*\n`;
  response += `• Calorías: ${avgKcal} kcal`;
  
  if (avgDiff > 0) {
    response += ` (+${avgDiff} vs objetivo)\n`;
  } else if (avgDiff < 0) {
    response += ` (${avgDiff} vs objetivo)\n`;
  } else {
    response += ` (= objetivo)\n`;
  }
  
  response += `• Proteínas: ${avgProtein}g\n`;
  response += `• Carbohidratos: ${avgCarbs}g\n`;
  response += `• Grasas: ${avgFat}g\n\n`;
  
  response += `📊 *Total semanal:*\n`;
  response += `• Calorías: ${totalKcalWeek.toLocaleString()} kcal\n`;
  response += `• Proteínas: ${Math.round(totalProteinWeek)}g\n`;
  response += `• Carbohidratos: ${Math.round(totalCarbsWeek)}g\n`;
  response += `• Grasas: ${Math.round(totalFatWeek)}g`;
}

// ===== ESTADÍSTICAS MENSUALES =====
else if (command === 'monthly_stats') {
  let totalKcalMonth = 0;
  let totalProteinMonth = 0;
  let totalCarbsMonth = 0;
  let totalFatMonth = 0;
  let daysWithData = 0;
  
  for (const item of statsData) {
    const day = item.json;
    if (day.total_kcal) {
      totalKcalMonth += parseInt(day.total_kcal);
      totalProteinMonth += parseFloat(day.total_protein_g || 0);
      totalCarbsMonth += parseFloat(day.total_carbs_g || 0);
      totalFatMonth += parseFloat(day.total_fat_g || 0);
      daysWithData++;
    }
  }
  
  const avgKcal = daysWithData > 0 ? Math.round(totalKcalMonth / daysWithData) : 0;
  const avgProtein = daysWithData > 0 ? Math.round(totalProteinMonth / daysWithData) : 0;
  const avgCarbs = daysWithData > 0 ? Math.round(totalCarbsMonth / daysWithData) : 0;
  const avgFat = daysWithData > 0 ? Math.round(totalFatMonth / daysWithData) : 0;
  
  const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
                      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const monthName = monthNames[new Date().getMonth()];
  
  const targetKcal = user.target_calories || 2000;
  const avgDiff = avgKcal - targetKcal;
  
  response = `📊 *Estadísticas de ${monthName}*\n\n`;
  response += `📅 *Días con registro:* ${daysWithData}\n\n`;
  response += `🔥 *Promedio diario:*\n`;
  response += `• Calorías: ${avgKcal} kcal`;
  
  if (avgDiff > 0) {
    response += ` (+${avgDiff} vs objetivo)\n`;
  } else if (avgDiff < 0) {
    response += ` (${avgDiff} vs objetivo)\n`;
  } else {
    response += ` (= objetivo)\n`;
  }
  
  response += `• Proteínas: ${avgProtein}g\n`;
  response += `• Carbohidratos: ${avgCarbs}g\n`;
  response += `• Grasas: ${avgFat}g\n\n`;
  
  response += `📈 *Total del mes:*\n`;
  response += `• Calorías: ${totalKcalMonth.toLocaleString()} kcal\n`;
  response += `• Proteínas: ${Math.round(totalProteinMonth)}g\n`;
  response += `• Carbohidratos: ${Math.round(totalCarbsMonth)}g\n`;
  response += `• Grasas: ${Math.round(totalFatMonth)}g`;
}

return [{
  json: {
    ...commandData,
    response
  }
}];

