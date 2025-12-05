/**
 * ProcessCommand - Procesa comandos de texto (cuando no hay foto)
 * 
 * Comandos disponibles:
 * - menu/ayuda/help: Muestra menú de opciones
 * - 1/registrar: Instrucciones para registrar comida
 * - 2/resumen/hoy: Resumen diario (genera query)
 * - 3/semanal/semana: Estadísticas semanales (genera query)
 * - 4/mensual/mes: Estadísticas mensuales (genera query)
 * - 5/perfil: Muestra perfil del usuario
 * - 6/editar: Editar perfil
 * - 7/eliminar: Eliminar comida
 */

const inputData = $input.all()[0].json;
const user = inputData.user;
const message = (inputData.body || '').trim().toLowerCase();

let response = '';
let command = 'unknown';

// Menu / Ayuda
if (message === 'menu' || message === 'opciones' || message === 'ayuda' || message === 'help') {
  response = `📋 *Menú Principal*

━━━━━━━━━━━━━━━━━━━━

📸 *Registro:*
1️⃣ Registrar comida _(envía foto)_

📊 *Estadísticas:*
2️⃣ Resumen de hoy
3️⃣ Estadísticas semanales
4️⃣ Estadísticas mensuales

⚙️ *Configuración:*
5️⃣ Ver mi perfil
6️⃣ Editar perfil
7️⃣ Eliminar comida

━━━━━━━━━━━━━━━━━━━━

_Escribe el número de la opción_`;
  command = 'show_menu';
}
// Opción 1: Registrar comida
else if (message === '1' || message === 'registrar' || message === 'comida') {
  response = `📸 *Registrar Comida*

━━━━━━━━━━━━━━━━━━━━

Envía una *foto de tu comida* y te diré:
• 🔥 Calorías estimadas
• 🥩 Proteínas
• 🍞 Carbohidratos
• 🥑 Grasas

━━━━━━━━━━━━━━━━━━━━

💡 *Tips para mejor precisión:*

• Incluye el peso si lo sabes:
  _"200g de pollo, 150g de arroz"_

• Menciona cómo está preparado:
  _"Pollo a la plancha"_

• Aclara ingredientes ocultos:
  _"Con aceite de oliva"_`;
  command = 'register_food';
}
// Opción 2: Resumen de hoy
else if (message === '2' || message === 'resumen' || message === 'hoy') {
  command = 'daily_summary';
}
// Opción 3: Estadísticas semanales
else if (message === '3' || message === 'semanal' || message === 'semana') {
  command = 'weekly_stats';
}
// Opción 4: Estadísticas mensuales
else if (message === '4' || message === 'mensual' || message === 'mes') {
  command = 'monthly_stats';
}
// Opción 5: Ver perfil
else if (message === '5' || message === 'perfil') {
  const activityLabels = {
    'sedentary': '🛋️ Sedentario',
    'light': '🚶 Ligero',
    'moderate': '🏃 Moderado',
    'active': '💪 Activo',
    'very_active': '🔥 Muy activo'
  };
  const goalLabels = {
    'lose_weight': '📉 Perder peso',
    'maintain': '⚖️ Mantener peso',
    'gain_muscle': '💪 Ganar músculo'
  };
  
  response = `👤 *Tu Perfil*

━━━━━━━━━━━━━━━━━━━━

📋 *Datos personales:*
• 🎂 Edad: *${user.age} años*
• ${user.sex === 'male' ? '👨' : '👩'} Sexo: *${user.sex === 'male' ? 'Masculino' : 'Femenino'}*
• ⚖️ Peso: *${user.weight_kg} kg*
• 📏 Altura: *${user.height_cm} cm*
• 🏃 Actividad: *${activityLabels[user.activity_level] || user.activity_level}*

━━━━━━━━━━━━━━━━━━━━

🎯 *Objetivos diarios:*
• Meta: *${goalLabels[user.goal] || user.goal}*
• 🔥 Calorías: *${user.target_calories} kcal*
• 🥩 Proteínas: *${user.target_protein_g}g*
• 🍞 Carbos: *${user.target_carbs_g}g*
• 🥑 Grasas: *${user.target_fat_g}g*

━━━━━━━━━━━━━━━━━━━━

📈 *Metabolismo:*
• 🔥 BMR: *${user.bmr} kcal*
• ⚡ TDEE: *${user.tdee} kcal*

━━━━━━━━━━━━━━━━━━━━

✏️ _Escribe "editar" para modificar tu perfil_`;
  command = 'show_profile';
}
// Opción 6: Editar perfil
else if (message === '6' || message === 'editar' || message === 'editar perfil' || message === 'modificar') {
  command = 'edit_profile';
}
// Opción 7: Eliminar comida
else if (message === '7' || message === 'eliminar' || message === 'borrar' || message === 'borrar comida') {
  command = 'delete_meal';
}
// Comando no reconocido
else {
  response = `🤔 *No entendí ese comando*

Escribe *"menu"* para ver las opciones.

━━━━━━━━━━━━━━━━━━━━

💡 *Comandos rápidos:*
• 📸 Envía una foto para registrar
• "resumen" - ver el día
• "perfil" - ver tus datos
• "editar" - cambiar perfil
• "eliminar" - borrar comida`;
  command = 'unknown';
}

return [{
  json: {
    ...inputData,
    response,
    command
  }
}];
