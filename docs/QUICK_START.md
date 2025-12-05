# 🚀 Quick Start Guide

Guía rápida para tener el Food Logger funcionando en menos de 30 minutos.

## ✅ Checklist Pre-requisitos

Antes de empezar, asegúrate de tener:

- [ ] Cuenta de n8n (cloud o self-hosted)
- [ ] Cuenta de Twilio
- [ ] Cuenta de Google
- [ ] API key de OpenAI (o alternativa de Vision API)

## 📝 Paso a Paso

### 1. Configurar Twilio (5 minutos)

1. **Crear cuenta**: [twilio.com/try-twilio](https://www.twilio.com/try-twilio)
2. **Activar WhatsApp Sandbox**:
   - Ve a Messaging → Try it out → Send a WhatsApp message
   - Envía el código de activación desde tu WhatsApp
3. **Copiar credenciales**:
   - Account SID
   - Auth Token
   - Número de WhatsApp Sandbox

### 2. Configurar Google Sheets (5 minutos)

1. **Crear hoja**: [sheets.google.com](https://sheets.google.com)
2. **Agregar columnas** (en orden):
   ```
   timestamp | date | from | profileName | imageUrl | description | itemsJson | totalKcal | kcalMin | kcalMax | userNote
   ```
3. **Copiar ID de la hoja** (de la URL)

### 3. Configurar Vision API (10 minutos)

**Opción A: OpenAI (Recomendado para MVP)**

1. Crear cuenta en [platform.openai.com](https://platform.openai.com)
2. Crear API key
3. Deployar servidor wrapper:
   ```bash
   cd vision-api
   npm install
   cp .env.example .env
   # Editar .env y agregar OPENAI_API_KEY
   npm start
   ```
4. O usar servicio como Railway/Heroku para deploy

**Opción B: Llamar OpenAI directamente desde n8n**
- Ver `docs/VISION_API_SETUP.md` para configuración

### 4. Importar Workflow en n8n (5 minutos)

1. **Abrir n8n**
2. **Import workflow**:
   - Click en menú → Import from File
   - Selecciona `workflows/whatsapp_food_logger.json`
3. **Configurar credenciales**:
   
   **Twilio (HTTP Basic Auth)**:
   - New Credential → HTTP Basic Auth
   - User: `TWILIO_ACCOUNT_SID`
   - Password: `TWILIO_AUTH_TOKEN`
   - Nombre: `Twilio Credentials`
   
   **Google Sheets**:
   - New Credential → Google Sheets OAuth2
   - Connect my account
   - Autorizar
   
   **Vision API** (si usas servidor propio):
   - New Credential → HTTP Header Auth
   - Name: `Authorization`
   - Value: `Bearer tu-api-key`

4. **Configurar variables de entorno en n8n**:
   - Settings → Variables
   - Agregar:
     ```
     TWILIO_ACCOUNT_SID=ACxxx...
     TWILIO_AUTH_TOKEN=xxx...
     TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
     GOOGLE_SHEET_ID=1ABC...XYZ
     VISION_API_URL=https://tu-vision-api.com
     ```

5. **Activar workflow**:
   - Click en el toggle "Active"

### 5. Configurar Webhook en Twilio (2 minutos)

1. En Twilio, ve a WhatsApp Sandbox settings
2. En "When a message comes in":
   - Pega la URL del webhook de n8n
   - Ejemplo: `https://tu-n8n.com/webhook/whatsapp/food`
3. Método: `POST`
4. Guardar

### 6. Probar! (3 minutos)

1. **Envía una foto de comida** al número de WhatsApp Sandbox
2. **Espera la respuesta** (5-10 segundos)
3. **Verifica en Google Sheets** que se guardó el registro

## 🎉 ¡Listo!

Si todo funcionó, deberías recibir algo como:

```
✅ Parece que comiste: plato de arroz con pollo y ensalada.
📊 Estimación de calorías: ~520 kcal (rango aprox 416–624 kcal).

🔥 Total estimado de hoy: ~520 kcal.
```

## 🐛 Si algo no funciona...

### El webhook no recibe mensajes

1. Verifica que n8n sea accesible públicamente
2. Revisa logs de Twilio (Monitor → Logs)
3. Asegúrate que el Sandbox esté activo

### Vision API no responde

1. Verifica que el servidor esté corriendo
2. Prueba el endpoint manualmente:
   ```bash
   curl -X POST https://tu-vision-api.com/estimate \
     -H "Content-Type: application/json" \
     -d '{"image_url": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c"}'
   ```

### No se guarda en Google Sheets

1. Verifica permisos de la cuenta de servicio
2. Asegúrate que las columnas coincidan exactamente
3. Revisa logs del nodo Google Sheets en n8n

## 📚 Próximos Pasos

- [ ] Personalizar mensajes de respuesta
- [ ] Ajustar rangos de calorías
- [ ] Agregar más usuarios al Sandbox
- [ ] Crear dashboard en Google Sheets
- [ ] Migrar a WhatsApp Business (producción)

## 💡 Tips

- **Testing**: Usa imágenes de Unsplash para probar (ver `docs/TEST_PAYLOAD.json`)
- **Debugging**: Activa logs en n8n para ver qué pasa en cada nodo
- **Costos**: Con OpenAI, ~1000 fotos/mes = $10-20 USD
- **Privacidad**: Los datos solo se guardan en tu Google Sheet

## 🆘 Ayuda

Si tienes problemas:

1. Revisa la documentación completa en `docs/`
2. Verifica logs de cada servicio
3. Abre un issue en GitHub

---

**Tiempo total estimado**: 30 minutos

**Costo mensual estimado** (1000 fotos):
- Twilio Sandbox: Gratis
- OpenAI Vision: ~$10-20
- Google Sheets: Gratis
- n8n: Desde gratis (self-hosted) hasta $20/mes (cloud)

**Total**: ~$10-40/mes
