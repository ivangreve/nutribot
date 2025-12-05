# 👁️ Configuración de Vision API

Guía para configurar un endpoint de Vision AI para analizar fotos de comida.

## 🎯 Opciones Disponibles

Tienes varias opciones para el Vision API:

1. **OpenAI GPT-4 Vision** (Recomendado para MVP)
2. **Google Cloud Vision AI**
3. **Servidor propio con modelo open-source**
4. **Otros proveedores** (Anthropic Claude, etc.)

---

## 🚀 Opción 1: OpenAI GPT-4 Vision (Recomendado)

### Ventajas
- ✅ Fácil de configurar
- ✅ Excelente precisión
- ✅ No requiere infraestructura propia
- ✅ Entiende contexto y puede estimar porciones

### Desventajas
- ❌ Costo por request (~$0.01 - $0.02 por imagen)
- ❌ Requiere API key de OpenAI

### Configuración

#### 1. Obtener API Key

1. Ve a [platform.openai.com](https://platform.openai.com)
2. Sign up / Log in
3. Ve a **API Keys**
4. Click **Create new secret key**
5. Copia la key (empieza con `sk-...`)

#### 2. Crear Endpoint Wrapper

Necesitas un servidor intermedio que:
- Reciba la URL de la imagen
- Llame a OpenAI Vision
- Devuelva respuesta estructurada

Ver `vision-api/openai-vision-server.js` para implementación completa.

#### 3. Configurar en n8n

**Opción A: Llamar directamente a OpenAI**

En el nodo VisionAPI, configura:

```javascript
Method: POST
URL: https://api.openai.com/v1/chat/completions
Authentication: Bearer Token
Token: sk-...tu-api-key...

Body (JSON):
{
  "model": "gpt-4-vision-preview",
  "messages": [
    {
      "role": "user",
      "content": [
        {
          "type": "text",
          "text": "Analiza esta foto de comida y estima las calorías. Responde SOLO con JSON en este formato: {\"description\": \"descripción breve\", \"items\": [{\"name\": \"item\", \"grams\": 100, \"kcal\": 200}], \"total_kcal\": 500}"
        },
        {
          "type": "image_url",
          "image_url": {
            "url": "={{ $json.mediaUrl }}"
          }
        }
      ]
    }
  ],
  "max_tokens": 500
}
```

Luego agrega un nodo Function para parsear la respuesta:

```javascript
const response = items[0].json;
const content = response.choices[0].message.content;

// Extraer JSON de la respuesta
const jsonMatch = content.match(/\{[\s\S]*\}/);
const data = jsonMatch ? JSON.parse(jsonMatch[0]) : null;

return [{
  json: data || {
    description: "No se pudo analizar",
    items: [],
    total_kcal: null
  }
}];
```

**Opción B: Usar servidor wrapper**

Más limpio y recomendado. Ver sección de servidor propio.

---

## 🌐 Opción 2: Google Cloud Vision AI

### Ventajas
- ✅ Buena precisión
- ✅ Integración con Google Cloud
- ✅ Créditos gratis iniciales

### Desventajas
- ❌ Requiere configuración de GCP
- ❌ No estima calorías directamente (solo detecta objetos)
- ❌ Necesitas lógica adicional para mapear objetos → calorías

### Configuración

1. Ve a [console.cloud.google.com](https://console.cloud.google.com)
2. Crea proyecto
3. Habilita **Cloud Vision API**
4. Crea Service Account y descarga JSON
5. En n8n, usa nodo **Google Cloud Vision**

**Limitación**: Vision AI solo detecta objetos, no estima calorías. Necesitarás:
- Base de datos de alimentos → calorías
- Lógica para estimar porciones
- Más complejo que OpenAI

---

## 🖥️ Opción 3: Servidor Propio (Open Source)

### Ventajas
- ✅ Sin costos por request
- ✅ Control total
- ✅ Privacidad de datos

### Desventajas
- ❌ Requiere infraestructura (GPU recomendado)
- ❌ Mantenimiento
- ❌ Menor precisión que modelos comerciales

### Modelos Recomendados

1. **CLIP + GPT** (Hybrid approach)
2. **LLaVA** (Open-source vision-language model)
3. **Nutrition5k** (Específico para comida)

Ver `vision-api/` para implementación de ejemplo.

---

## 🔧 Implementación del Servidor Wrapper

### Estructura del Endpoint

Tu Vision API debe exponer:

**POST** `/estimate`

**Request**:
```json
{
  "image_url": "https://api.twilio.com/..."
}
```

**Response**:
```json
{
  "description": "plato de arroz con pollo y ensalada",
  "items": [
    {
      "name": "arroz",
      "grams": 180,
      "kcal": 230
    },
    {
      "name": "pollo",
      "grams": 150,
      "kcal": 250
    },
    {
      "name": "ensalada",
      "grams": 80,
      "kcal": 40
    }
  ],
  "total_kcal": 520,
  "confidence": 0.75
}
```

### Ejemplo con OpenAI (Node.js)

Ver archivo completo en `vision-api/openai-vision-server.js`

```javascript
const express = require('express');
const OpenAI = require('openai');

const app = express();
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.post('/estimate', async (req, res) => {
  const { image_url } = req.body;
  
  const response = await openai.chat.completions.create({
    model: "gpt-4-vision-preview",
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: "Analiza esta comida y estima calorías..."
          },
          {
            type: "image_url",
            image_url: { url: image_url }
          }
        ]
      }
    ]
  });
  
  const result = parseResponse(response);
  res.json(result);
});

app.listen(3000);
```

---

## 🎨 Prompt Engineering para Vision

### Prompt Recomendado

```
Eres un nutricionista experto. Analiza esta foto de comida y:

1. Identifica todos los alimentos visibles
2. Estima el peso en gramos de cada uno
3. Calcula las calorías de cada alimento
4. Proporciona un total

Responde SOLO con JSON válido en este formato exacto:
{
  "description": "descripción breve de la comida",
  "items": [
    {
      "name": "nombre del alimento",
      "grams": peso estimado en gramos,
      "kcal": calorías estimadas
    }
  ],
  "total_kcal": suma total de calorías,
  "confidence": nivel de confianza de 0 a 1
}

Notas:
- Si no estás seguro, da un rango conservador
- Considera porciones típicas
- Incluye aceites y condimentos si son visibles
```

### Mejoras del Prompt

Para mejor precisión:

1. **Contexto de referencia**:
   ```
   Usa objetos comunes como referencia de tamaño (plato, tenedor, mano)
   ```

2. **Rango de incertidumbre**:
   ```
   Incluye un campo "uncertainty_range" con min y max
   ```

3. **Detalles nutricionales**:
   ```
   Además de calorías, incluye proteínas, carbohidratos y grasas
   ```

---

## 💰 Costos Estimados

### OpenAI GPT-4 Vision
- **Precio**: ~$0.01 - $0.02 por imagen
- **1000 fotos/mes**: ~$10 - $20 USD
- **Incluye**: Análisis + estimación de calorías

### Google Cloud Vision
- **Precio**: $1.50 por 1000 imágenes (solo detección)
- **+ Base de datos**: Necesitas lógica adicional
- **Total estimado**: Similar a OpenAI pero más complejo

### Servidor Propio
- **Precio inicial**: $0 (modelo open-source)
- **Infraestructura**: 
  - GPU en cloud: ~$0.50/hora
  - VPS sin GPU: ~$10-20/mes (más lento)

---

## 🧪 Testing

### Test Manual

```bash
curl -X POST https://tu-vision-api.com/estimate \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer tu-api-key" \
  -d '{
    "image_url": "https://example.com/food.jpg"
  }'
```

### Imágenes de Prueba

Usa estas URLs públicas para testing:

```
https://images.unsplash.com/photo-1546069901-ba9599a7e63c
https://images.unsplash.com/photo-1565299624946-b28f40a0ae38
```

---

## 🔒 Seguridad

### API Key Protection

**Nunca** expongas tu API key:

```javascript
// ❌ MAL
const apiKey = "sk-abc123...";

// ✅ BIEN
const apiKey = process.env.OPENAI_API_KEY;
```

### Rate Limiting

Implementa límites para evitar abuso:

```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100 // máximo 100 requests
});

app.use('/estimate', limiter);
```

### Validación de Imágenes

Valida que la URL sea de Twilio:

```javascript
if (!image_url.includes('api.twilio.com')) {
  return res.status(400).json({ error: 'Invalid image URL' });
}
```

---

## 📚 Recursos

- [OpenAI Vision API](https://platform.openai.com/docs/guides/vision)
- [Google Cloud Vision](https://cloud.google.com/vision)
- [LLaVA Model](https://llava-vl.github.io/)
- [Nutrition5k Dataset](https://github.com/google-research-datasets/Nutrition5k)

---

## ✅ Checklist de Configuración

- [ ] Opción de Vision API seleccionada
- [ ] API key obtenida (si aplica)
- [ ] Servidor wrapper deployado (si aplica)
- [ ] Endpoint accesible desde n8n
- [ ] Test exitoso con imagen de prueba
- [ ] Respuesta en formato JSON correcto
- [ ] Rate limiting configurado
- [ ] API key protegida en variables de entorno
