/**
 * HandleOnboarding - Maneja el flujo de onboarding
 * 
 * Flujo de estados:
 * onboarding_age -> onboarding_sex -> onboarding_weight -> 
 * onboarding_height -> onboarding_activity -> onboarding_goal -> idle
 * 
 * Calcula BMR/TDEE usando Harris-Benedict al finalizar
 */

const inputData = $input.all()[0].json;
const user = inputData.user;
const message = (inputData.body || '').trim();
const state = user.conversation_state || 'onboarding_age';
const profileName = user.profile_name || 'amigo';

let response = '';
let nextState = state;
const updateData = {};
let onboardingComplete = false;

// Estado: Inicio - Bienvenida y pedir edad
if (state === 'onboarding_age') {
  response = `👋 *¡Hola ${profileName}!*

🍎 Soy tu *asistente nutricional personal*. Te ayudaré a llevar un registro de todo lo que comes de forma fácil y visual.

Para darte recomendaciones personalizadas, necesito conocerte un poco mejor.

━━━━━━━━━━━━━━━━━━━━

🎂 *¿Cuántos años tienes?*

_Escribe tu edad (ejemplo: 28)_`;
  nextState = 'onboarding_age_wait';
}
// Estado: Esperando edad
else if (state === 'onboarding_age_wait') {
  const age = parseInt(message);
  if (isNaN(age) || age < 10 || age > 100) {
    response = `⚠️ *Edad no válida*

Por favor ingresa un número entre 10 y 100 años.

_Ejemplo: 28_`;
  } else {
    updateData.age = age;
    response = `✨ ¡Perfecto! ${age} años anotado.

━━━━━━━━━━━━━━━━━━━━

🚻 *¿Cuál es tu sexo biológico?*

Esto es importante para calcular tu metabolismo correctamente.

1️⃣ Masculino
2️⃣ Femenino

_Responde con el número_`;
    nextState = 'onboarding_sex';
  }
}
// Estado: Esperando sexo
else if (state === 'onboarding_sex') {
  const sexInput = message.toLowerCase();
  let sex = null;
  if (sexInput === '1' || sexInput.includes('mascul') || sexInput.includes('hombre') || sexInput === 'm') {
    sex = 'male';
  } else if (sexInput === '2' || sexInput.includes('femen') || sexInput.includes('mujer') || sexInput === 'f') {
    sex = 'female';
  }
  
  if (!sex) {
    response = `⚠️ *No entendí tu respuesta*

Por favor selecciona:
1️⃣ Masculino
2️⃣ Femenino

_Responde con 1 o 2_`;
  } else {
    updateData.sex = sex;
    const sexEmoji = sex === 'male' ? '👨' : '👩';
    response = `${sexEmoji} ¡Anotado!

━━━━━━━━━━━━━━━━━━━━

⚖️ *¿Cuánto pesas actualmente?*

_Escribe tu peso en kilogramos (ejemplo: 75)_`;
    nextState = 'onboarding_weight';
  }
}
// Estado: Esperando peso
else if (state === 'onboarding_weight') {
  const weight = parseFloat(message.replace(',', '.').replace(/[^0-9.]/g, ''));
  if (isNaN(weight) || weight < 30 || weight > 300) {
    response = `⚠️ *Peso no válido*

Por favor ingresa un peso entre 30 y 300 kg.

_Ejemplo: 75_`;
  } else {
    updateData.weight_kg = weight;
    response = `⚖️ ${weight} kg registrado.

━━━━━━━━━━━━━━━━━━━━

📏 *¿Cuál es tu altura?*

_Escribe tu altura en centímetros (ejemplo: 175)_`;
    nextState = 'onboarding_height';
  }
}
// Estado: Esperando altura
else if (state === 'onboarding_height') {
  const height = parseFloat(message.replace(',', '.').replace(/[^0-9.]/g, ''));
  if (isNaN(height) || height < 100 || height > 250) {
    response = `⚠️ *Altura no válida*

Por favor ingresa una altura entre 100 y 250 cm.

_Ejemplo: 175_`;
  } else {
    updateData.height_cm = height;
    response = `📏 ${height} cm anotado.

━━━━━━━━━━━━━━━━━━━━

🏃 *¿Cuál es tu nivel de actividad física?*

1️⃣ 🛋️ *Sedentario*
   _Trabajo de escritorio, poco movimiento_

2️⃣ 🚶 *Ligero*
   _Ejercicio 1-3 días por semana_

3️⃣ 🏃 *Moderado*
   _Ejercicio 3-5 días por semana_

4️⃣ 💪 *Activo*
   _Ejercicio 6-7 días por semana_

5️⃣ 🔥 *Muy activo*
   _Ejercicio intenso diario o trabajo físico_

_Responde con el número (1-5)_`;
    nextState = 'onboarding_activity';
  }
}
// Estado: Esperando nivel de actividad
else if (state === 'onboarding_activity') {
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

Por favor selecciona un número del 1 al 5:

1️⃣ Sedentario
2️⃣ Ligero  
3️⃣ Moderado
4️⃣ Activo
5️⃣ Muy activo`;
  } else {
    updateData.activity_level = activity;
    const activityEmojis = {
      'sedentary': '🛋️',
      'light': '🚶',
      'moderate': '🏃',
      'active': '💪',
      'very_active': '🔥'
    };
    response = `${activityEmojis[activity]} ¡Entendido!

━━━━━━━━━━━━━━━━━━━━

🎯 *Último paso: ¿Cuál es tu objetivo?*

1️⃣ 📉 *Perder peso*
   _Déficit calórico controlado_

2️⃣ ⚖️ *Mantener peso*
   _Mantener tu físico actual_

3️⃣ 💪 *Ganar músculo*
   _Superávit calórico para crecimiento_

_Responde con el número (1-3)_`;
    nextState = 'onboarding_goal';
  }
}
// Estado: Esperando objetivo - FINALIZAR ONBOARDING
else if (state === 'onboarding_goal') {
  const goalMap = {
    '1': 'lose_weight',
    '2': 'maintain',
    '3': 'gain_muscle'
  };
  const goal = goalMap[message];
  
  if (!goal) {
    response = `⚠️ *Opción no válida*

Por favor selecciona:
1️⃣ Perder peso
2️⃣ Mantener peso
3️⃣ Ganar músculo`;
  } else {
    updateData.goal = goal;
    nextState = 'idle';
    onboardingComplete = true;
    
    // Calcular BMR y TDEE con Harris-Benedict
    const userData = { ...user, ...updateData };
    const age = userData.age;
    const sex = userData.sex;
    const weight = userData.weight_kg;
    const height = userData.height_cm;
    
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
    const tdee = Math.round(bmr * activityMultipliers[userData.activity_level]);
    
    // Ajustar calorías según objetivo
    let targetCalories;
    if (goal === 'lose_weight') {
      targetCalories = tdee - 500;
    } else if (goal === 'maintain') {
      targetCalories = tdee;
    } else {
      targetCalories = tdee + 300;
    }
    
    // Calcular macros según objetivo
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
    
    const targetProtein = Math.round((targetCalories * proteinPercent) / 4);
    const targetCarbs = Math.round((targetCalories * carbsPercent) / 4);
    const targetFat = Math.round((targetCalories * fatPercent) / 9);
    
    // Guardar datos calculados
    updateData.bmr = bmr;
    updateData.tdee = tdee;
    updateData.target_calories = targetCalories;
    updateData.target_protein_g = targetProtein;
    updateData.target_carbs_g = targetCarbs;
    updateData.target_fat_g = targetFat;
    
    const goalEmoji = goal === 'lose_weight' ? '📉' : (goal === 'maintain' ? '⚖️' : '💪');
    const goalText = goal === 'lose_weight' ? 'Perder peso' : (goal === 'maintain' ? 'Mantener peso' : 'Ganar músculo');
    
    response = `🎉 *¡Configuración completada!*

━━━━━━━━━━━━━━━━━━━━

📊 *Tu metabolismo:*
• 🔥 BMR (reposo): ${bmr} kcal
• ⚡ TDEE (diario): ${tdee} kcal

━━━━━━━━━━━━━━━━━━━━

${goalEmoji} *Plan para: ${goalText}*

🎯 *Objetivos diarios:*
• 🔥 Calorías: *${targetCalories} kcal*
• 🥩 Proteínas: *${targetProtein}g*
• 🍞 Carbohidratos: *${targetCarbs}g*
• 🥑 Grasas: *${targetFat}g*

━━━━━━━━━━━━━━━━━━━━

📸 *¡Ya puedes empezar!*

Envía una foto de tu comida y te diré cuántas calorías tiene.

💡 _Escribe "menu" para ver todas las opciones_`;
  }
}

return [{
  json: {
    ...inputData,
    response,
    nextState,
    updateData,
    onboardingComplete
  }
}];
