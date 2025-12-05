# Dockerfile principal para el proyecto completo
# Este Dockerfile no se usa directamente, docker-compose usa los específicos
# Pero lo dejamos como referencia

FROM node:18-alpine

LABEL maintainer="Food Logger"
LABEL description="Food Logger - Complete Stack"

WORKDIR /app

# Copiar todo el proyecto
COPY . .

# Instalar dependencias de Vision API
WORKDIR /app/vision-api
RUN npm ci --only=production

# Volver al root
WORKDIR /app

# Exponer puertos
EXPOSE 3000 5678

# Este Dockerfile es solo referencia
# Usa docker-compose.yml para levantar todo el stack
CMD ["echo", "Use docker-compose up para iniciar el stack completo"]
