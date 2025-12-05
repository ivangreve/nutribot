# 🐳 Docker Setup - Food Logger

Stack completo con Docker Compose: n8n + Vision API + PostgreSQL + ngrok (opcional)

## 🚀 Quick Start

### 1. Configurar Variables de Entorno

```bash
# Copiar .env.example a .env
cp .env.example .env

# Editar .env y agregar tus credenciales
nano .env
```

**Mínimo requerido**:
```bash
OPENAI_API_KEY=sk-...
TWILIO_ACCOUNT_SID=ACxxx...
TWILIO_AUTH_TOKEN=xxx...
GOOGLE_SHEET_ID=1ABC...XYZ
```

### 2. Levantar Todo el Stack

```bash
# Build y start (primera vez)
docker-compose up -d --build

# Solo start (siguientes veces)
docker-compose up -d
```

### 3. Acceder a los Servicios

- **n8n**: http://localhost:5678
  - Usuario: `admin`
  - Password: `admin123`
  
- **Vision API**: http://localhost:3000
  - Health check: http://localhost:3000/health
  
- **PostgreSQL**: localhost:5432
  - Database: `n8n`
  - User: `n8n`
  - Password: `n8n_password`

### 4. Importar Workflow en n8n

1. Abre http://localhost:5678
2. Login con `admin` / `admin123`
3. Click en **Import from File**
4. Selecciona `workflows/whatsapp_food_logger.json`
5. Configura credenciales (Twilio, Google Sheets)

### 5. Configurar Túnel (para Webhooks)

#### Opción A: Con ngrok incluido

```bash
# Levantar stack con ngrok
docker-compose --profile dev up -d

# Ver URL pública de ngrok
docker logs food-logger-ngrok

# O abrir Web UI de ngrok
open http://localhost:4040
```

#### Opción B: ngrok externo

```bash
# En otra terminal
ngrok http 5678

# Copiar URL: https://abc123.ngrok.io
```

### 6. Configurar Twilio

En Twilio WhatsApp Sandbox, configura webhook:
```
https://abc123.ngrok.io/webhook/whatsapp/food
```

---

## 📦 Servicios Incluidos

### 1. PostgreSQL
- **Puerto**: 5432
- **Database**: n8n
- **Uso**: Almacena workflows y ejecuciones de n8n
- **Volumen**: `postgres_data` (persistente)

### 2. n8n
- **Puerto**: 5678
- **Uso**: Orquestador de workflows
- **Volumen**: `n8n_data` (persistente)
- **Credenciales**: admin / admin123

### 3. Vision API
- **Puerto**: 3000
- **Uso**: Análisis de imágenes con OpenAI
- **Build**: TypeScript → JavaScript

### 4. ngrok (opcional)
- **Puerto**: 4040 (Web UI)
- **Uso**: Túnel público para webhooks
- **Profile**: `dev` (solo en desarrollo)

---

## 🔧 Comandos Útiles

### Ver Logs

```bash
# Todos los servicios
docker-compose logs -f

# Solo n8n
docker-compose logs -f n8n

# Solo Vision API
docker-compose logs -f vision-api

# Solo PostgreSQL
docker-compose logs -f postgres
```

### Reiniciar Servicios

```bash
# Reiniciar todo
docker-compose restart

# Reiniciar solo n8n
docker-compose restart n8n

# Reiniciar solo Vision API
docker-compose restart vision-api
```

### Detener y Eliminar

```bash
# Detener servicios
docker-compose down

# Detener y eliminar volúmenes (¡CUIDADO! Borra datos)
docker-compose down -v

# Detener y eliminar imágenes
docker-compose down --rmi all
```

### Rebuild

```bash
# Rebuild Vision API
docker-compose up -d --build vision-api

# Rebuild todo
docker-compose up -d --build
```

### Acceder a Contenedores

```bash
# Shell en n8n
docker exec -it food-logger-n8n sh

# Shell en Vision API
docker exec -it food-logger-vision-api sh

# Shell en PostgreSQL
docker exec -it food-logger-postgres psql -U n8n -d n8n
```

---

## 🔒 Seguridad

### Cambiar Credenciales de n8n

Edita `docker-compose.yml`:

```yaml
environment:
  - N8N_BASIC_AUTH_USER=tu_usuario
  - N8N_BASIC_AUTH_PASSWORD=tu_password_seguro
```

### Cambiar Password de PostgreSQL

Edita `docker-compose.yml`:

```yaml
postgres:
  environment:
    - POSTGRES_PASSWORD=tu_password_seguro

n8n:
  environment:
    - DB_POSTGRESDB_PASSWORD=tu_password_seguro
```

### Proteger API Keys

**NUNCA** commitees `.env` con tus API keys reales.

```bash
# .env está en .gitignore
git status  # No debe aparecer .env
```

---

## 🌐 Configuración de Red

### URLs Internas (entre contenedores)

```bash
# n8n puede acceder a Vision API como:
http://vision-api:3000

# Vision API puede acceder a n8n como:
http://n8n:5678
```

### URLs Externas (desde tu máquina)

```bash
# n8n
http://localhost:5678

# Vision API
http://localhost:3000

# ngrok Web UI
http://localhost:4040
```

---

## 📊 Volúmenes Persistentes

### Datos que se Guardan

```
postgres_data/
  └── Workflows de n8n
  └── Ejecuciones de n8n
  └── Credenciales de n8n

n8n_data/
  └── Configuración de n8n
  └── Archivos temporales
```

### Backup

```bash
# Backup de PostgreSQL
docker exec food-logger-postgres pg_dump -U n8n n8n > backup_n8n_$(date +%Y%m%d).sql

# Backup de n8n data
docker cp food-logger-n8n:/home/node/.n8n ./backup_n8n_data_$(date +%Y%m%d)
```

### Restore

```bash
# Restore PostgreSQL
cat backup_n8n_20240115.sql | docker exec -i food-logger-postgres psql -U n8n -d n8n

# Restore n8n data
docker cp ./backup_n8n_data_20240115 food-logger-n8n:/home/node/.n8n
```

---

## 🐛 Troubleshooting

### n8n no inicia

```bash
# Ver logs
docker-compose logs n8n

# Verificar PostgreSQL
docker-compose logs postgres

# Reiniciar
docker-compose restart n8n
```

### Vision API no responde

```bash
# Ver logs
docker-compose logs vision-api

# Verificar health
curl http://localhost:3000/health

# Rebuild
docker-compose up -d --build vision-api
```

### PostgreSQL no conecta

```bash
# Ver logs
docker-compose logs postgres

# Verificar que esté healthy
docker-compose ps

# Reiniciar
docker-compose restart postgres
```

### ngrok no funciona

```bash
# Ver logs
docker-compose logs ngrok

# Verificar configuración
cat ngrok.yml

# Reiniciar
docker-compose restart ngrok
```

### Puertos ocupados

```bash
# Ver qué está usando el puerto
lsof -i :5678  # n8n
lsof -i :3000  # Vision API
lsof -i :5432  # PostgreSQL

# Matar proceso
kill -9 PID
```

---

## 🔄 Desarrollo vs Producción

### Desarrollo (con ngrok)

```bash
# Levantar con ngrok
docker-compose --profile dev up -d

# Ver URL de ngrok
docker logs food-logger-ngrok | grep "started tunnel"
```

### Producción (sin ngrok)

```bash
# Levantar sin ngrok
docker-compose up -d

# Usar dominio propio
# Configurar nginx/caddy como reverse proxy
```

---

## 📝 Variables de Entorno

### Requeridas

```bash
OPENAI_API_KEY=sk-...           # Para Vision API
TWILIO_ACCOUNT_SID=ACxxx...     # Para n8n
TWILIO_AUTH_TOKEN=xxx...        # Para n8n
GOOGLE_SHEET_ID=1ABC...XYZ      # Para n8n
```

### Opcionales

```bash
TZ=America/Argentina/Buenos_Aires  # Zona horaria
DAILY_CALORIE_LIMIT=2000           # Límite diario
```

---

## 🚀 Deployment en Servidor

### 1. Clonar Proyecto

```bash
git clone tu-repo.git
cd food-n8n
```

### 2. Configurar .env

```bash
cp .env.example .env
nano .env
```

### 3. Levantar Stack

```bash
docker-compose up -d --build
```

### 4. Configurar Reverse Proxy (nginx)

```nginx
server {
    listen 80;
    server_name n8n.tudominio.com;
    
    location / {
        proxy_pass http://localhost:5678;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

server {
    listen 80;
    server_name vision-api.tudominio.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
    }
}
```

### 5. SSL con Let's Encrypt

```bash
certbot --nginx -d n8n.tudominio.com
certbot --nginx -d vision-api.tudominio.com
```

---

## ✅ Checklist

- [ ] `.env` configurado con todas las variables
- [ ] `docker-compose up -d --build` ejecutado
- [ ] n8n accesible en http://localhost:5678
- [ ] Vision API accesible en http://localhost:3000
- [ ] Workflow importado en n8n
- [ ] Credenciales configuradas en n8n
- [ ] ngrok corriendo (si es desarrollo)
- [ ] Webhook configurado en Twilio
- [ ] Test enviando foto por WhatsApp

---

## 📚 Recursos

- [Docker Compose Docs](https://docs.docker.com/compose/)
- [n8n Docker Docs](https://docs.n8n.io/hosting/installation/docker/)
- [PostgreSQL Docker](https://hub.docker.com/_/postgres)

---

**¡Stack completo listo con un solo comando!** 🎉

```bash
docker-compose up -d --build
```
