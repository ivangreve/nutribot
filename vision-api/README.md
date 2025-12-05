# 👁️ Food Vision API Server

Servidor HTTP que analiza imágenes de comida y estima calorías usando OpenAI GPT-4 Vision.

## 🚀 Quick Start

### 1. Instalar Dependencias

```bash
npm install
```

### 2. Configurar Variables de Entorno

```bash
cp .env.example .env
```

Edita `.env` y agrega tu API key de OpenAI:

```bash
OPENAI_API_KEY=sk-your-api-key-here
```

### 3. Iniciar Servidor

```bash
# Desarrollo (con auto-reload)
npm run dev

# Producción
npm start
```

El servidor estará disponible en `http://localhost:3000`

### 4. Probar

```bash
npm test
```

O manualmente:

```bash
curl -X POST http://localhost:3000/estimate \
  -H "Content-Type: application/json" \
  -d '{
    "image_url": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c"
  }'
```

## 📡 API Endpoints

### POST `/estimate`

Analiza una imagen de comida y estima calorías.

**Request**:
```json
{
  "image_url": "https://example.com/food.jpg"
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
  "confidence": 0.8
}
```

**Errores**:
- `400`: URL de imagen inválida o faltante
- `429`: Rate limit excedido
- `500`: Error del servidor o de OpenAI

### GET `/health`

Health check del servidor.

**Response**:
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T14:30:00.000Z",
  "openai_configured": true
}
```

### GET `/`

Información del API.

## 🔧 Configuración

### Variables de Entorno

| Variable | Descripción | Requerido | Default |
|----------|-------------|-----------|---------|
| `OPENAI_API_KEY` | API key de OpenAI | ✅ Sí | - |
| `PORT` | Puerto del servidor | ❌ No | 3000 |
| `NODE_ENV` | Entorno (development/production) | ❌ No | development |

### Rate Limiting

Por defecto: **100 requests por 15 minutos**

Para cambiar, edita en `server.js`:

```javascript
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100 // máximo de requests
});
```

## 🚢 Deployment

### Opción 1: Heroku

```bash
# Instalar Heroku CLI
brew install heroku/brew/heroku

# Login
heroku login

# Crear app
heroku create tu-food-vision-api

# Configurar API key
heroku config:set OPENAI_API_KEY=sk-...

# Deploy
git push heroku main
```

### Opción 2: Railway

1. Ve a [railway.app](https://railway.app)
2. New Project → Deploy from GitHub
3. Selecciona este repositorio
4. Agrega variable de entorno `OPENAI_API_KEY`
5. Deploy automático

### Opción 3: Vercel (Serverless)

```bash
# Instalar Vercel CLI
npm i -g vercel

# Deploy
vercel

# Configurar variables
vercel env add OPENAI_API_KEY
```

### Opción 4: VPS (DigitalOcean, AWS, etc.)

```bash
# En tu servidor
git clone tu-repo
cd vision-api
npm install
npm install -g pm2

# Configurar .env
nano .env

# Iniciar con PM2
pm2 start server.js --name food-vision-api
pm2 save
pm2 startup
```

## 🔒 Seguridad

### Autenticación (Opcional)

Para agregar autenticación con API key:

1. Agrega a `.env`:
   ```bash
   API_KEY=tu-secret-key-aqui
   ```

2. Agrega middleware en `server.js`:
   ```javascript
   app.use('/estimate', (req, res, next) => {
     const apiKey = req.headers['x-api-key'];
     if (apiKey !== process.env.API_KEY) {
       return res.status(401).json({ error: 'Unauthorized' });
     }
     next();
   });
   ```

3. En n8n, agrega header:
   ```
   X-API-Key: tu-secret-key-aqui
   ```

### HTTPS

En producción, **siempre** usa HTTPS:

- Heroku/Railway/Vercel: HTTPS automático
- VPS: Usa nginx + Let's Encrypt

```nginx
server {
  listen 443 ssl;
  server_name api.tudominio.com;
  
  ssl_certificate /etc/letsencrypt/live/api.tudominio.com/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/api.tudominio.com/privkey.pem;
  
  location / {
    proxy_pass http://localhost:3000;
  }
}
```

## 💰 Costos

### OpenAI GPT-4 Vision

- **Input**: ~$0.01 por imagen (depende del tamaño)
- **Output**: ~$0.03 por 1K tokens

**Estimación**:
- 1000 imágenes/mes: ~$10-20 USD
- 10,000 imágenes/mes: ~$100-200 USD

### Hosting

- **Heroku**: $7/mes (Hobby tier)
- **Railway**: $5/mes + uso
- **Vercel**: Gratis hasta 100GB bandwidth
- **VPS**: $5-10/mes

## 📊 Monitoreo

### Logs

```bash
# Desarrollo
npm run dev

# Producción con PM2
pm2 logs food-vision-api

# Heroku
heroku logs --tail
```

### Métricas

Agrega logging de métricas:

```javascript
let totalRequests = 0;
let totalKcal = 0;

app.post('/estimate', async (req, res) => {
  totalRequests++;
  // ... análisis ...
  totalKcal += jsonData.total_kcal;
  
  console.log(`Stats: ${totalRequests} requests, avg ${Math.round(totalKcal/totalRequests)} kcal`);
});
```

## 🐛 Troubleshooting

### Error: "Invalid OpenAI API key"

- Verifica que `OPENAI_API_KEY` esté configurada
- Asegúrate que la key sea válida en [platform.openai.com](https://platform.openai.com)

### Error: "Rate limit exceeded"

- Espera 15 minutos
- O aumenta el límite en `server.js`

### Error: "No valid JSON found in response"

- OpenAI a veces devuelve texto antes del JSON
- El código ya maneja esto, pero puedes ajustar el prompt

### Respuestas lentas

- Normal: OpenAI Vision tarda 5-10 segundos
- Considera agregar timeout en n8n (30 segundos)

## 🧪 Testing Avanzado

### Con diferentes tipos de comida

```bash
# Pizza
curl -X POST http://localhost:3000/estimate \
  -H "Content-Type: application/json" \
  -d '{"image_url": "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38"}'

# Ensalada
curl -X POST http://localhost:3000/estimate \
  -H "Content-Type: application/json" \
  -d '{"image_url": "https://images.unsplash.com/photo-1512621776951-a57141f2eefd"}'
```

### Load testing

```bash
npm install -g artillery

# Crear config
cat > load-test.yml << EOF
config:
  target: 'http://localhost:3000'
  phases:
    - duration: 60
      arrivalRate: 5
scenarios:
  - flow:
      - post:
          url: '/estimate'
          json:
            image_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c'
EOF

# Ejecutar
artillery run load-test.yml
```

## 📚 Recursos

- [OpenAI Vision API Docs](https://platform.openai.com/docs/guides/vision)
- [Express.js Docs](https://expressjs.com/)
- [PM2 Docs](https://pm2.keymetrics.io/)

## 🤝 Contribuciones

Pull requests bienvenidos. Para cambios mayores, abre un issue primero.

## 📄 Licencia

MIT
