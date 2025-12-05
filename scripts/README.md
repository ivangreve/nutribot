# 🛠️ Scripts de Utilidad

Scripts auxiliares para el proyecto Food Logger.

## 📂 Contenido

| Script | Descripción |
|--------|-------------|
| `setup.sh` | Configuración inicial del proyecto |
| `deploy-workflow.sh` | Deploy del workflow a n8n |
| `force-update-workflow.sh` | Forzar actualización del workflow |
| `test-vision-api.sh` | Testear la Vision API |

## 🚀 Uso

### Setup inicial
```bash
./scripts/setup.sh
```

### Deploy workflow
```bash
./scripts/deploy-workflow.sh
```

### Test Vision API
```bash
./scripts/test-vision-api.sh
```

## ⚠️ Nota

El código del workflow (scripts JS y queries SQL) está en `src/`.
Para generar el workflow, usa:

```bash
python3 build/build-workflow.py
```
