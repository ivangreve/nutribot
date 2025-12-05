# 📊 Configuración de Google Sheets

Guía para configurar Google Sheets como base de datos del food logger.

## 🎯 Prerequisitos

- Cuenta de Google
- n8n con acceso a Google Sheets

## 📝 Pasos de Configuración

### 1. Crear Google Sheet

1. Ve a [sheets.google.com](https://sheets.google.com)
2. Click en **Blank** para crear nueva hoja
3. Nombra la hoja: `Food Logger`

### 2. Configurar Columnas

En la primera fila (headers), agrega estas columnas **en este orden**:

| A | B | C | D | E | F | G | H | I | J | K |
|---|---|---|---|---|---|---|---|---|---|---|
| timestamp | date | from | profileName | imageUrl | description | itemsJson | totalKcal | kcalMin | kcalMax | userNote |

**Descripción de cada columna**:

- **timestamp**: Fecha y hora completa (ISO 8601)
- **date**: Solo fecha (YYYY-MM-DD)
- **from**: Número de WhatsApp del usuario
- **profileName**: Nombre del usuario en WhatsApp
- **imageUrl**: URL de la imagen en Twilio
- **description**: Descripción de la comida (del Vision API)
- **itemsJson**: Array JSON de items detectados
- **totalKcal**: Total de calorías estimadas
- **kcalMin**: Rango mínimo de calorías
- **kcalMax**: Rango máximo de calorías
- **userNote**: Texto que envió el usuario con la foto

### 3. Formatear Columnas (Opcional)

Para mejor visualización:

1. **Columna A (timestamp)**: 
   - Formato → Número → Fecha y hora
   
2. **Columna B (date)**:
   - Formato → Número → Fecha

3. **Columnas H, I, J (calorías)**:
   - Formato → Número → Número

4. **Columna E (imageUrl)**:
   - Puedes usar fórmula para hacer clickeable:
   ```
   =HYPERLINK(E2, "Ver imagen")
   ```

### 4. Obtener ID de la Hoja

La URL de tu Google Sheet se ve así:
```
https://docs.google.com/spreadsheets/d/1ABC...XYZ/edit
                                      ^^^^^^^^^^^^^^^^
                                      Este es el ID
```

Copia el ID (la parte entre `/d/` y `/edit`).

### 5. Configurar Credenciales en n8n

#### Opción A: OAuth2 (Recomendado)

1. En n8n, ve a **Credentials** → **New**
2. Busca **Google Sheets OAuth2 API**
3. Click en **Connect my account**
4. Autoriza n8n a acceder a tus Google Sheets
5. Nombra la credencial: `Google Sheets OAuth2`

#### Opción B: Service Account (Avanzado)

Para automatización sin intervención manual:

1. Ve a [console.cloud.google.com](https://console.cloud.google.com)
2. Crea un proyecto nuevo
3. Habilita Google Sheets API
4. Crea Service Account
5. Descarga JSON de credenciales
6. En n8n:
   - Credentials → New → Google Service Account
   - Pega el contenido del JSON
7. **Importante**: Comparte tu Google Sheet con el email del Service Account

### 6. Configurar Workflow en n8n

En el workflow, actualiza los nodos de Google Sheets:

#### Nodo: GoogleSheets Append

```javascript
Operation: Append
Document: [Selecciona tu hoja o usa ID]
Sheet: Sheet1
Columns: [Mapeo automático según el workflow]
```

#### Nodo: GetDayRows

```javascript
Operation: Read Rows
Document: [Selecciona tu hoja o usa ID]
Sheet: Sheet1
```

### 7. Usar Variable de Entorno (Opcional)

En tu `.env`:

```bash
GOOGLE_SHEET_ID=1ABC...XYZ
```

En el workflow, usa:
```javascript
={{ $env.GOOGLE_SHEET_ID }}
```

## 📈 Análisis de Datos

### Fórmulas Útiles

#### Total de Calorías por Día

En una nueva hoja, agrega:

```
=SUMIF(Sheet1!B:B, "2024-01-15", Sheet1!H:H)
```

#### Promedio de Calorías por Comida

```
=AVERAGE(Sheet1!H:H)
```

#### Comidas por Usuario

```
=COUNTIF(Sheet1!C:C, "whatsapp:+5491112345678")
```

### Gráficos Recomendados

1. **Calorías por Día** (Line Chart)
   - X: date
   - Y: SUM of totalKcal

2. **Distribución de Comidas** (Pie Chart)
   - Agrupa por description
   - Cuenta ocurrencias

3. **Tendencia Semanal** (Column Chart)
   - X: Semana
   - Y: Promedio de calorías

## 🔄 Automatización Adicional

### Apps Script para Alertas

Crea un script que envíe alertas si excedes cierto límite:

1. En Google Sheets: **Extensions** → **Apps Script**
2. Pega este código:

```javascript
function checkDailyLimit() {
  const sheet = SpreadsheetApp.getActiveSheet();
  const data = sheet.getDataRange().getValues();
  
  const today = new Date().toISOString().slice(0, 10);
  const limit = 2000; // kcal
  
  let total = 0;
  for (let i = 1; i < data.length; i++) {
    if (data[i][1] === today) {
      total += data[i][7]; // totalKcal column
    }
  }
  
  if (total > limit) {
    // Enviar email o notificación
    MailApp.sendEmail({
      to: 'tu@email.com',
      subject: '⚠️ Límite de calorías excedido',
      body: `Has consumido ${total} kcal hoy. Límite: ${limit} kcal.`
    });
  }
}
```

3. Configura trigger para que corra cada hora

### Exportar a CSV

Para análisis externo:

1. **File** → **Download** → **Comma-separated values (.csv)**

O automatiza con Apps Script:

```javascript
function exportToCSV() {
  const sheet = SpreadsheetApp.getActiveSheet();
  const data = sheet.getDataRange().getValues();
  
  let csv = '';
  data.forEach(row => {
    csv += row.join(',') + '\n';
  });
  
  // Guardar en Drive
  DriveApp.createFile('food-log.csv', csv);
}
```

## 🔒 Seguridad y Privacidad

### Permisos

- **Solo tú**: Mantén la hoja privada
- **Service Account**: Solo dale permisos de Editor
- **Compartir**: Nunca compartas públicamente (contiene datos sensibles)

### Backup

1. **Automático**: Google Drive hace backups automáticos
2. **Manual**: File → Make a copy (semanal)
3. **Exportar**: Descarga CSV regularmente

### Limpieza de Datos

Para eliminar datos antiguos:

1. Filtra por fecha
2. Selecciona filas
3. Click derecho → Delete rows

O usa Apps Script:

```javascript
function deleteOldData() {
  const sheet = SpreadsheetApp.getActiveSheet();
  const data = sheet.getDataRange().getValues();
  
  const cutoffDate = new Date();
  cutoffDate.setMonth(cutoffDate.getMonth() - 3); // 3 meses atrás
  
  for (let i = data.length - 1; i > 0; i--) {
    const rowDate = new Date(data[i][1]);
    if (rowDate < cutoffDate) {
      sheet.deleteRow(i + 1);
    }
  }
}
```

## 📊 Dashboard con Google Data Studio

Para visualizaciones avanzadas:

1. Ve a [datastudio.google.com](https://datastudio.google.com)
2. Create → Data Source → Google Sheets
3. Selecciona tu hoja
4. Crea reportes con:
   - Gráficos de tendencias
   - Tablas dinámicas
   - Filtros por fecha/usuario

## 🐛 Troubleshooting

### Error: "Insufficient permissions"

1. Verifica que la credencial tenga acceso
2. Re-autoriza la conexión en n8n
3. Si usas Service Account, comparte la hoja con su email

### Error: "Unable to parse range"

1. Verifica que el nombre de la hoja sea correcto
2. Asegúrate que las columnas existan
3. Revisa que no haya espacios extra en los nombres

### Datos no se guardan

1. Verifica el mapeo de columnas en el nodo Append
2. Revisa que los tipos de datos sean correctos
3. Chequea los logs de n8n

### Datos duplicados

1. Verifica que el workflow no se ejecute múltiples veces
2. Agrega un ID único si es necesario
3. Usa Apps Script para detectar duplicados

## 📚 Recursos

- [Google Sheets API](https://developers.google.com/sheets/api)
- [Apps Script Reference](https://developers.google.com/apps-script/reference/spreadsheet)
- [n8n Google Sheets Node](https://docs.n8n.io/integrations/builtin/app-nodes/n8n-nodes-base.googlesheets/)

## ✅ Checklist de Configuración

- [ ] Google Sheet creada
- [ ] Columnas configuradas correctamente
- [ ] ID de la hoja copiado
- [ ] Credenciales OAuth2 configuradas en n8n
- [ ] Nodos de Google Sheets configurados en workflow
- [ ] Test exitoso guardando datos
- [ ] Backup configurado
