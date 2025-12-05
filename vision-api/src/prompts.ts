/**
 * Prompts for OpenAI Vision API
 */

export const buildFoodAnalysisPrompt = (userNote?: string): string => {
  // Detectar si es un re-análisis con corrección
  const isReanalysis = userNote && (userNote.includes('ANÁLISIS ANTERIOR') || userNote.includes('CORRECCIÓN DEL USUARIO'));
  
  let contextSection = '';
  
  if (isReanalysis) {
    contextSection = `⚠️ CONTEXTO IMPORTANTE - ESTE ES UN RE-ANÁLISIS:
${userNote}

INSTRUCCIONES ESPECIALES PARA RE-ANÁLISIS:
- INCLUYE los items del análisis anterior que siguen siendo válidos
- AGREGA los items nuevos mencionados por el usuario (ej: manteca, palta, aceite, etc.)
- Si el usuario menciona cantidades específicas, úsalas
- RECALCULA todos los totales incluyendo los items nuevos
- En la descripción, menciona los items agregados

`;
  } else if (userNote) {
    contextSection = `⚠️ IMPORTANTE: El usuario indicó: "${userNote}". 
Usa esta información para ajustar tus estimaciones de peso y porciones. Si menciona pesos específicos (ej: "200g de pollo"), úsalos exactamente.

`;
  }

  const basePrompt = `Eres un nutricionista experto. Analiza esta foto de comida y:

${contextSection}1. Identifica todos los alimentos visibles
2. Estima el peso en gramos de cada uno (usa objetos de referencia como platos, cubiertos)
3. Calcula las calorías y macronutrientes de cada alimento
4. Proporciona totales de calorías y macronutrientes

Responde SOLO con JSON válido en este formato exacto (sin markdown, sin backticks):
{
  "description": "descripción breve de la comida en español${isReanalysis ? ' (incluye items agregados por el usuario)' : ''}",
  "items": [
    {
      "name": "nombre del alimento",
      "grams": peso estimado en gramos (número),
      "kcal": calorías estimadas (número),
      "protein_g": proteínas en gramos (número),
      "carbs_g": carbohidratos en gramos (número),
      "fat_g": grasas en gramos (número),
      "fiber_g": fibra en gramos (número)
    }
  ],
  "total_kcal": suma total de calorías (número),
  "total_protein_g": suma total de proteínas en gramos (número),
  "total_carbs_g": suma total de carbohidratos en gramos (número),
  "total_fat_g": suma total de grasas en gramos (número),
  "total_fiber_g": suma total de fibra en gramos (número),
  "confidence": nivel de confianza de 0 a 1 (número),
  "user_weights_used": ${userNote ? 'true si usaste los pesos/porciones del usuario, false si no' : 'false'}
}

Notas importantes:
${userNote ? '- PRIORIZA los pesos que el usuario proporcionó sobre tus estimaciones visuales\n' : ''}- Si no estás seguro, da una estimación conservadora
- Considera porciones típicas latinoamericanas
- Incluye aceites y condimentos si son visibles o mencionados
- Sé realista con las porciones
- Calcula macronutrientes basándote en tablas nutricionales estándar
${isReanalysis ? '- IMPORTANTE: No olvides incluir TODOS los items (originales + agregados)\n' : ''}`;

  return basePrompt;
};

// Mantener compatibilidad con código existente
export const FOOD_ANALYSIS_PROMPT = buildFoodAnalysisPrompt();
