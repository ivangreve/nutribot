/**
 * HandleEditProfile - Maneja la edición del perfil del usuario
 * 
 * Estados:
 * - editing_menu: mostrando opciones de edición
 * - editing_weight: esperando nuevo peso
 * - editing_height: esperando nueva altura
 * - editing_age: esperando nueva edad
 * - editing_activity: esperando nuevo nivel de actividad
 * - editing_goal: esperando nuevo objetivo
 */

const inputData = $input.all()[0].json;

// Obtener datos del usuario desde MergeData o del input directo
const user = inputData.user || $('MergeData').first().json.user;
const message = (inputData.body || $('ParseIncoming').first().json.body || '').trim();
const state = user.conversation_state || 'idle';
const userId = user.id || inputData.userId;

let response = '';
let nextState = 'idle';
const updateData = {};
let needsRecalculation = false;

// Función para recalcular BMR, TDEE y macros
function recalculateMetabolism(userData) {
  const age = userData.age;
  const sex = userData.sex;
  const weight = userData.weight_kg;
  const height = userData.height_cm;
  const activity = userData.activity_level;
  const goal = userData.goal;
  
  let bmr;
  if (sex === 'male') {
    bmr = Math.round(88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age));
  } else {
    bmr = Math.round(447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age));
  }
  
  const activityMultipliers = {
    'sedentary': 1.2,
    'light': 1.375,
    'moderate': 1.55,
    'active': 1.725,
    'very_active': 1.9
  };
  const tdee = Math.round(bmr * activityMultipliers[activity]);
  
  let targetCalories;
  if (goal === 'lose_weight') {
    targetCalories = tdee - 500;
  } else if (goal === 'maintain') {
    targetCalories = tdee;
  } else {
    targetCalories = tdee + 300;
  }
  
  let proteinPercent, carbsPercent, fatPercent;
  if (goal === 'lose_weight') {
    proteinPercent = 0.35;
    carbsPercent = 0.35;
    fatPercent = 0.30;
  } else if (goal === 'maintain') {
    proteinPercent = 0.30;
    carbsPercent = 0.40;
    fatPercent = 0.30;
  } else {
    proteinPercent = 0.30;
    carbsPercent = 0.45;
    fatPercent = 0.25;
  }
  
  return {
    bmr,
    tdee,
    target_calories: targetCalories,
    target_protein_g: Math.round((targetCalories * proteinPercent) / 4),
    target_carbs_g: Math.round((targetCalories * carbsPercent) / 4),
    target_fat_g: Math.round((targetCalories * fatPercent) / 9)
  };
}

// Labels para mostrar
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

// Estado inicial - mostrar opciones de edición (primera vez)
if (state === 'idle') {
  response = `✏️ *Editar Perfil*

━━━━━━━━━━━━━━━━━━━━

📋 *Tus datos actuales:*

1️⃣ ⚖️ Peso: *${user.weight_kg} kg*
2️⃣ 📏 Altura: *${user.height_cm} cm*
3️⃣ 🎂 Edad: *${user.age} años*
4️⃣ 🏃 Actividad: *${activityLabels[user.activity_level]}*
5️⃣ 🎯 Objetivo: *${goalLabels[user.goal]}*

━━━━━━━━━━━━━━━━━━━━

❌ Escribe *"cancelar"* para salir

_¿Qué dato quieres cambiar? (1-5)_`;
  nextState = 'editing_menu';
}

// Selección de campo a editar (usuario ya vio el menú y está respondiendo)
else if (state === 'editing_menu') {
  const option = message.toLowerCase();
  
  if (option === 'cancelar' || option === 'salir' || option === '0') {
    response = `👍 *Edición cancelada*

Tu perfil no ha sido modificado.

_Escribe "menu" para ver las opciones_`;
    nextState = 'idle';
  }
  else if (option === '1' || option.includes('peso')) {
    response = `⚖️ *Cambiar peso*

Peso actual: *${user.weight_kg} kg*

_Escribe tu nuevo peso en kg (ejemplo: 72)_`;
    nextState = 'editing_weight';
  }
  else if (option === '2' || option.includes('altura')) {
    response = `📏 *Cambiar altura*

Altura actual: *${user.height_cm} cm*

_Escribe tu nueva altura en cm (ejemplo: 175)_`;
    nextState = 'editing_height';
  }
  else if (option === '3' || option.includes('edad')) {
    response = `🎂 *Cambiar edad*

Edad actual: *${user.age} años*

_Escribe tu nueva edad_`;
    nextState = 'editing_age';
  }
  else if (option === '4' || option.includes('actividad')) {
    response = `🏃 *Cambiar nivel de actividad*

1️⃣ 🛋️ Sedentario
2️⃣ 🚶 Ligero
3️⃣ 🏃 Moderado
4️⃣ 💪 Activo
5️⃣ 🔥 Muy activo

_Selecciona una opción (1-5)_`;
    nextState = 'editing_activity';
  }
  else if (option === '5' || option.includes('objetivo') || option.includes('meta')) {
    response = `🎯 *Cambiar objetivo*

1️⃣ 📉 Perder peso
2️⃣ ⚖️ Mantener peso
3️⃣ 💪 Ganar músculo

_Selecciona una opción (1-3)_`;
    nextState = 'editing_goal';
  }
  else {
    response = `⚠️ *Opción no válida*

Escribe un número del 1 al 5:
1️⃣ Peso
2️⃣ Altura
3️⃣ Edad
4️⃣ Actividad
5️⃣ Objetivo

❌ O escribe "cancelar" para salir`;
    nextState = 'editing_menu';
  }
}

// Editando peso
else if (state === 'editing_weight') {
  if (message.toLowerCase() === 'cancelar') {
    response = `👍 Edición cancelada. Tu peso sigue siendo *${user.weight_kg} kg*`;
    nextState = 'idle';
  } else {
    const weight = parseFloat(message.replace(',', '.').replace(/[^0-9.]/g, ''));
    if (isNaN(weight) || weight < 30 || weight > 300) {
      response = `⚠️ *Peso no válido*

Ingresa un peso entre 30 y 300 kg.

_Ejemplo: 72_`;
      nextState = 'editing_weight';
    } else {
      updateData.weight_kg = weight;
      
      const newMetabolism = recalculateMetabolism({ ...user, weight_kg: weight });
      Object.assign(updateData, newMetabolism);
      
      response = `✅ *¡Peso actualizado!*

━━━━━━━━━━━━━━━━━━━━

⚖️ Nuevo peso: *${weight} kg*
_(antes: ${user.weight_kg} kg)_

🔄 *Objetivos recalculados:*
• 🔥 Calorías: *${newMetabolism.target_calories} kcal*
• 🥩 Proteínas: *${newMetabolism.target_protein_g}g*
• 🍞 Carbos: *${newMetabolism.target_carbs_g}g*
• 🥑 Grasas: *${newMetabolism.target_fat_g}g*

_Escribe "menu" para continuar_`;
      nextState = 'idle';
    }
  }
}

// Editando altura
else if (state === 'editing_height') {
  if (message.toLowerCase() === 'cancelar') {
    response = `👍 Edición cancelada. Tu altura sigue siendo *${user.height_cm} cm*`;
    nextState = 'idle';
  } else {
    const height = parseFloat(message.replace(',', '.').replace(/[^0-9.]/g, ''));
    if (isNaN(height) || height < 100 || height > 250) {
      response = `⚠️ *Altura no válida*

Ingresa una altura entre 100 y 250 cm.

_Ejemplo: 175_`;
      nextState = 'editing_height';
    } else {
      updateData.height_cm = height;
      
      const newMetabolism = recalculateMetabolism({ ...user, height_cm: height });
      Object.assign(updateData, newMetabolism);
      
      response = `✅ *¡Altura actualizada!*

━━━━━━━━━━━━━━━━━━━━

📏 Nueva altura: *${height} cm*
_(antes: ${user.height_cm} cm)_

🔄 *Objetivos recalculados:*
• 🔥 Calorías: *${newMetabolism.target_calories} kcal*
• 🥩 Proteínas: *${newMetabolism.target_protein_g}g*
• 🍞 Carbos: *${newMetabolism.target_carbs_g}g*
• 🥑 Grasas: *${newMetabolism.target_fat_g}g*

_Escribe "menu" para continuar_`;
      nextState = 'idle';
    }
  }
}

// Editando edad
else if (state === 'editing_age') {
  if (message.toLowerCase() === 'cancelar') {
    response = `👍 Edición cancelada. Tu edad sigue siendo *${user.age} años*`;
    nextState = 'idle';
  } else {
    const age = parseInt(message);
    if (isNaN(age) || age < 10 || age > 100) {
      response = `⚠️ *Edad no válida*

Ingresa una edad entre 10 y 100 años.

_Ejemplo: 28_`;
      nextState = 'editing_age';
    } else {
      updateData.age = age;
      
      const newMetabolism = recalculateMetabolism({ ...user, age: age });
      Object.assign(updateData, newMetabolism);
      
      response = `✅ *¡Edad actualizada!*

━━━━━━━━━━━━━━━━━━━━

🎂 Nueva edad: *${age} años*
_(antes: ${user.age} años)_

🔄 *Objetivos recalculados:*
• 🔥 Calorías: *${newMetabolism.target_calories} kcal*
• 🥩 Proteínas: *${newMetabolism.target_protein_g}g*
• 🍞 Carbos: *${newMetabolism.target_carbs_g}g*
• 🥑 Grasas: *${newMetabolism.target_fat_g}g*

_Escribe "menu" para continuar_`;
      nextState = 'idle';
    }
  }
}

// Editando actividad
else if (state === 'editing_activity') {
  if (message.toLowerCase() === 'cancelar') {
    response = `👍 Edición cancelada.`;
    nextState = 'idle';
  } else {
    const activityMap = {
      '1': 'sedentary',
      '2': 'light',
      '3': 'moderate',
      '4': 'active',
      '5': 'very_active'
    };
    const activity = activityMap[message];
    
    if (!activity) {
      response = `⚠️ *Opción no válida*

Selecciona un número del 1 al 5.`;
      nextState = 'editing_activity';
    } else {
      updateData.activity_level = activity;
      
      const newMetabolism = recalculateMetabolism({ ...user, activity_level: activity });
      Object.assign(updateData, newMetabolism);
      
      response = `✅ *¡Actividad actualizada!*

━━━━━━━━━━━━━━━━━━━━

🏃 Nuevo nivel: *${activityLabels[activity]}*

🔄 *Objetivos recalculados:*
• ⚡ TDEE: *${newMetabolism.tdee} kcal*
• 🔥 Calorías: *${newMetabolism.target_calories} kcal*
• 🥩 Proteínas: *${newMetabolism.target_protein_g}g*
• 🍞 Carbos: *${newMetabolism.target_carbs_g}g*
• 🥑 Grasas: *${newMetabolism.target_fat_g}g*

_Escribe "menu" para continuar_`;
      nextState = 'idle';
    }
  }
}

// Editando objetivo
else if (state === 'editing_goal') {
  if (message.toLowerCase() === 'cancelar') {
    response = `👍 Edición cancelada.`;
    nextState = 'idle';
  } else {
    const goalMap = {
      '1': 'lose_weight',
      '2': 'maintain',
      '3': 'gain_muscle'
    };
    const goal = goalMap[message];
    
    if (!goal) {
      response = `⚠️ *Opción no válida*

Selecciona un número del 1 al 3.`;
      nextState = 'editing_goal';
    } else {
      updateData.goal = goal;
      
      const newMetabolism = recalculateMetabolism({ ...user, goal: goal });
      Object.assign(updateData, newMetabolism);
      
      response = `✅ *¡Objetivo actualizado!*

━━━━━━━━━━━━━━━━━━━━

🎯 Nuevo objetivo: *${goalLabels[goal]}*

🔄 *Objetivos recalculados:*
• 🔥 Calorías: *${newMetabolism.target_calories} kcal*
• 🥩 Proteínas: *${newMetabolism.target_protein_g}g*
• 🍞 Carbos: *${newMetabolism.target_carbs_g}g*
• 🥑 Grasas: *${newMetabolism.target_fat_g}g*

_Escribe "menu" para continuar_`;
      nextState = 'idle';
    }
  }
}

// Construir la query de update dinámicamente
let updateQuery = '';
if (Object.keys(updateData).length > 0) {
  const setClauses = Object.entries(updateData).map(([key, value]) => {
    if (typeof value === 'string') {
      return `${key} = '${value}'`;
    } else {
      return `${key} = ${value}`;
    }
  });
  setClauses.push(`conversation_state = '${nextState}'`);
  setClauses.push(`updated_at = NOW()`);
  
  updateQuery = `UPDATE users SET ${setClauses.join(', ')} WHERE id = ${userId} RETURNING *;`;
} else {
  // Solo actualizar el estado
  updateQuery = `UPDATE users SET conversation_state = '${nextState}', updated_at = NOW() WHERE id = ${userId} RETURNING *;`;
}

return [{
  json: {
    ...inputData,
    response,
    nextState,
    updateData,
    updateQuery,
    userId,
    command: 'edit_profile'
  }
}];
