/**
 * BuildMealRecord - Construye el registro de comida
 * 
 * Funciona para:
 * 1. Primera vez (viene de VisionAPI con imagen nueva)
 * 2. Reanalyze (viene de VisionAPIReanalyze con feedback)
 * 
 * Output: Registro completo listo para confirmación
 */

const incoming = $('ParseIncoming').first().json;
const mergeData = $('MergeData').first().json;
const vision = $input.all()[0].json;

// Obtener la URL de la imagen (puede venir de diferentes fuentes)
let imageUrl = null;
let userNote = incoming.body || '';

// Intentar obtener la URL construida de BuildImageUrl (primera vez con imagen nueva)
try {
  const buildImageData = $('BuildImageUrl').first().json;
  if (buildImageData && buildImageData.imageUrl) {
    imageUrl = buildImageData.imageUrl;
  }
} catch (e) {
  // No hay BuildImageUrl
}

// Intentar obtener datos de HandleMealConfirmation (si es reanalyze)
try {
  const confirmationData = $('HandleMealConfirmation').first().json;
  if (confirmationData && confirmationData.imageUrl) {
    // Es un reanalyze, usar la imagen original y el feedback combinado
    imageUrl = confirmationData.imageUrl;
    userNote = confirmationData.combinedNote || confirmationData.feedback;
  }
} catch (e) {
  // No hay HandleMealConfirmation
}

// Fallback al mediaUrl de incoming (aunque es file_id, servirá como referencia)
if (!imageUrl) {
  imageUrl = incoming.mediaUrl;
}

const totalKcal = vision.total_kcal || null;

const result = {
  // Datos del usuario
  userId: mergeData.userId,
  from: incoming.from,
  profileName: incoming.profileName,
  
  // Datos de la comida
  timestamp: incoming.timestamp || new Date().toISOString(),
  imageUrl: imageUrl,
  userNote: userNote,
  
  // Análisis de Vision API
  description: vision.description || '',
  items: vision.items || [],
  
  // Calorías con rango de incertidumbre (±20%)
  totalKcal,
  kcalMin: totalKcal ? Math.round(totalKcal * 0.8) : null,
  kcalMax: totalKcal ? Math.round(totalKcal * 1.2) : null,
  
  // Macronutrientes
  totalProteinG: vision.total_protein_g || null,
  totalCarbsG: vision.total_carbs_g || null,
  totalFatG: vision.total_fat_g || null,
  totalFiberG: vision.total_fiber_g || null,
  
  // Fecha (YYYY-MM-DD)
  date: new Date().toISOString().slice(0, 10)
};

return [{
  json: result
}];

