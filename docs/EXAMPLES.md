# 📚 Ejemplos de Uso

Casos de uso y ejemplos prácticos del Food Logger.

## 🍕 Escenarios de Uso

### 1. Usuario Básico - Registro Diario

**Objetivo**: Registrar comidas del día y ver total de calorías.

**Flujo**:
1. Usuario envía foto del desayuno → Recibe "~350 kcal, total del día: 350 kcal"
2. Usuario envía foto del almuerzo → Recibe "~650 kcal, total del día: 1000 kcal"
3. Usuario envía foto de la cena → Recibe "~500 kcal, total del día: 1500 kcal"

**Ejemplo de mensaje**:
```
✅ Parece que comiste: tostadas con palta y huevo.
📊 Estimación de calorías: ~350 kcal (rango aprox 280–420 kcal).

🔥 Total estimado de hoy: ~350 kcal.
```

---

### 2. Usuario Avanzado - Con Notas

**Objetivo**: Agregar contexto a las comidas.

**Flujo**:
1. Usuario envía foto + texto: "almuerzo post-gym"
2. Sistema guarda la nota en `userNote`
3. Puede filtrar en Google Sheets por notas

**Ejemplo**:
```
[Foto de ensalada]
Texto: "almuerzo post-gym"

Respuesta:
✅ Parece que comiste: ensalada de pollo con quinoa.
📊 Estimación de calorías: ~420 kcal (rango aprox 336–504 kcal).

🔥 Total estimado de hoy: ~1200 kcal.
```

---

### 3. Familia - Múltiples Usuarios

**Objetivo**: Cada miembro de la familia registra sus comidas.

**Configuración**:
- Cada persona tiene su número de WhatsApp
- Todos envían al mismo bot
- Google Sheets separa por `from` (número de teléfono)

**Análisis**:
```sql
-- En Google Sheets, filtrar por usuario
=FILTER(A:K, C:C="whatsapp:+5491112345678")

-- Total de calorías por usuario
=SUMIF(C:C, "whatsapp:+5491112345678", H:H)
```

---

### 4. Nutricionista - Seguimiento de Pacientes

**Objetivo**: Nutricionista monitorea comidas de pacientes.

**Flujo**:
1. Paciente envía fotos de comidas
2. Datos se guardan en Google Sheets compartida
3. Nutricionista revisa y ajusta plan

**Dashboard en Google Sheets**:
```
| Paciente | Fecha | Comida | Calorías | Objetivo | Diferencia |
|----------|-------|--------|----------|----------|------------|
| Juan     | 2024-01-15 | Todas | 1850 | 2000 | -150 ✅ |
| María    | 2024-01-15 | Todas | 2300 | 1800 | +500 ⚠️ |
```

---

## 💬 Ejemplos de Mensajes

### Mensaje de Bienvenida (Sin Imagen)

**Input**: Usuario envía texto sin foto

**Output**:
```
📸 Hola! Mándame una foto de tu comida y te estimo las calorías 😊

También puedes agregar una nota junto a la foto.
```

---

### Estimación Exitosa

**Input**: Foto de pizza

**Output**:
```
✅ Parece que comiste: 2 porciones de pizza margarita.
📊 Estimación de calorías: ~680 kcal (rango aprox 544–816 kcal).

🔥 Total estimado de hoy: ~1450 kcal.
```

---

### Estimación con Advertencia

**Input**: Foto de comida + total del día > 2500 kcal

**Output**:
```
✅ Parece que comiste: hamburguesa con papas fritas.
📊 Estimación de calorías: ~850 kcal (rango aprox 680–1020 kcal).

🔥 Total estimado de hoy: ~2650 kcal.

⚠️ Ya llevas bastante hoy. Considera opciones más ligeras.
```

---

### Estimación con Motivación

**Input**: Foto de comida + total del día < 1500 kcal

**Output**:
```
✅ Parece que comiste: ensalada de atún.
📊 Estimación de calorías: ~320 kcal (rango aprox 256–384 kcal).

🔥 Total estimado de hoy: ~1200 kcal.

💪 Vas bien! Recuerda mantener una dieta balanceada.
```

---

## 📊 Análisis de Datos

### Consultas Útiles en Google Sheets

#### 1. Total de Calorías por Día

```
=SUMIF(B:B, "2024-01-15", H:H)
```

#### 2. Promedio de Calorías por Comida

```
=AVERAGE(H:H)
```

#### 3. Día con Más Calorías

```
=MAXIFS(H:H, B:B, B:B)
```

#### 4. Comidas Más Frecuentes

```
=COUNTIF(F:F, "*pizza*")
```

#### 5. Tendencia Semanal

```
=SUMIFS(H:H, B:B, ">="&DATE(2024,1,8), B:B, "<="&DATE(2024,1,14))
```

---

### Gráficos Recomendados

#### 1. Calorías por Día (Line Chart)

```
X: date (columna B)
Y: SUM of totalKcal (columna H)
```

#### 2. Distribución de Comidas (Pie Chart)

```
Categorías: description (columna F)
Valores: COUNT
```

#### 3. Rango de Calorías (Column Chart con Error Bars)

```
X: date
Y: totalKcal
Error bars: kcalMin to kcalMax
```

---

## 🔄 Integraciones

### Zapier / Make.com

**Trigger**: Nueva fila en Google Sheets

**Actions**:
- Enviar email si excede límite diario
- Agregar evento a Google Calendar
- Notificación a Slack
- Actualizar app de fitness

**Ejemplo**:
```
IF totalKcal > 2000 THEN
  Send email to user@example.com
  Subject: "⚠️ Límite de calorías alcanzado"
  Body: "Has consumido {totalKcal} kcal hoy."
END IF
```

---

### Apps Script - Alertas Automáticas

```javascript
function checkDailyLimit() {
  const sheet = SpreadsheetApp.getActiveSheet();
  const data = sheet.getDataRange().getValues();
  
  const today = new Date().toISOString().slice(0, 10);
  const users = {};
  
  // Agrupar por usuario
  for (let i = 1; i < data.length; i++) {
    if (data[i][1] === today) {
      const user = data[i][2]; // from
      const kcal = data[i][7]; // totalKcal
      
      if (!users[user]) users[user] = 0;
      users[user] += kcal;
    }
  }
  
  // Enviar alertas
  for (const [user, total] of Object.entries(users)) {
    if (total > 2000) {
      // Enviar notificación (email, webhook, etc.)
      console.log(`Alert: ${user} has consumed ${total} kcal`);
    }
  }
}
```

---

## 🎯 Casos de Uso Avanzados

### 1. Análisis Nutricional Completo

**Modificar Vision API** para devolver:
```json
{
  "description": "...",
  "total_kcal": 520,
  "macros": {
    "protein": 35,
    "carbs": 60,
    "fat": 15
  },
  "micros": {
    "fiber": 8,
    "sodium": 450
  }
}
```

---

### 2. Reconocimiento de Recetas

**Prompt mejorado**:
```
Si reconoces una receta específica (ej: "Milanesa napolitana"),
menciona el nombre de la receta en la descripción.
```

**Output**:
```
✅ Parece que comiste: Milanesa napolitana con papas fritas.
📊 Estimación de calorías: ~950 kcal
```

---

### 3. Sugerencias de Comidas

**Agregar nodo en n8n** que:
1. Calcula calorías restantes del día
2. Consulta API de recetas
3. Sugiere opciones

**Ejemplo**:
```
🔥 Total de hoy: 1200 kcal
💡 Te quedan ~800 kcal para la cena.

Sugerencias:
- Salmón a la plancha con verduras (~600 kcal)
- Ensalada de quinoa con pollo (~550 kcal)
- Pasta con salsa de tomate (~700 kcal)
```

---

## 📱 Comandos Adicionales (Futuro)

### Comandos de Texto

```
Usuario: "resumen"
Bot: "Hoy has consumido 1450 kcal en 3 comidas."

Usuario: "semana"
Bot: "Esta semana: Promedio 1650 kcal/día. Objetivo: 1800 kcal."

Usuario: "meta 1800"
Bot: "Meta diaria actualizada a 1800 kcal."

Usuario: "exportar"
Bot: [Envía CSV con datos del mes]
```

---

## 🧪 Testing con Diferentes Comidas

### Comidas Simples

```bash
# Fruta
curl -X POST http://localhost:3000/estimate \
  -d '{"image_url": "https://images.unsplash.com/photo-1619566636858-adf3ef46400b"}'

# Ensalada
curl -X POST http://localhost:3000/estimate \
  -d '{"image_url": "https://images.unsplash.com/photo-1512621776951-a57141f2eefd"}'
```

### Comidas Complejas

```bash
# Plato combinado
curl -X POST http://localhost:3000/estimate \
  -d '{"image_url": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c"}'

# Buffet
curl -X POST http://localhost:3000/estimate \
  -d '{"image_url": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1"}'
```

---

## 💡 Tips y Mejores Prácticas

### Para Usuarios

1. **Toma fotos desde arriba** - Mejor estimación de porciones
2. **Incluye objetos de referencia** - Plato, tenedor, mano
3. **Buena iluminación** - Mejor reconocimiento
4. **Agrega notas** - Contexto útil para análisis
5. **Sé consistente** - Registra todas las comidas

### Para Desarrolladores

1. **Ajusta el prompt** según tu región (porciones típicas)
2. **Calibra rangos** de incertidumbre (±20% por defecto)
3. **Monitorea costos** de OpenAI
4. **Implementa cache** para imágenes similares
5. **Agrega validaciones** de imágenes

---

## 🚀 Próximos Pasos

Ideas para expandir el proyecto:

- [ ] Dashboard web con gráficos
- [ ] App móvil nativa
- [ ] Integración con Apple Health / Google Fit
- [ ] Reconocimiento de voz para notas
- [ ] Modo offline con modelo local
- [ ] Gamificación (badges, streaks)
- [ ] Comunidad / social features

---

**¿Tienes más ideas?** Abre un issue o PR en GitHub!
