# Skill: Análisis de Imágenes con LLaVA

## Descripción
Esta skill permite analizar imágenes usando modelos de visión y lenguaje (VLM). Se proporcionan dos opciones:
1. **Ollama (Local/Gratis)** - Modelo local sin necesidad de conexión a internet
2. **FAL AI (Cloud)** - Modelos más potentes en la nube

---

## Opción 1: Ollama (Local - Gratis)

### Requisitos

#### 1. Ollama instalado
- Descargar desde: https://ollama.com/download/windows
- O instalar con: `winget install Ollama.Ollama`

#### 2. Modelos disponibles
```bash
# Modelo recomendado (MUY LIGERO - 1.7GB)
ollama pull moondream

# Otros modelos de visión:
ollama pull bakllava
ollama pull llava
```

#### 3. Servidor MCP configurado (opcional)
El servidor MCP está configurado en Cline para análisis automático.

### Uso con Ollama

#### Script de PowerShell

**Analizar una imagen:**
```powershell
powershell -ExecutionPolicy Bypass -File "C:\Users\Carlos\Documents\proyectos\VideoMaker1\analyze-image-fixed.ps1" -ImagePath "ruta\a\imagen.png"
```

**Con prompt personalizado:**
```powershell
powershell -ExecutionPolicy Bypass -File "C:\Users\Carlos\Documents\proyectos\VideoMaker1\analyze-image-fixed.ps1" -ImagePath "imagen.png" -Prompt "¿Qué objetos aparecen?"
```

---

## Opción 2: FAL AI (Cloud - Más potente)

### Requisitos

#### 1. Instalar cliente
```bash
npm install @fal-ai/client
```

#### 2. Obtener API Key
1. Ir a https://fal.ai/dashboard
2. Registrarse o iniciar sesión
3. Copiar la API Key

#### 3. Configurar variable de entorno
```bash
# Windows
set FAL_KEY=tu_api_key_aqui

# Linux/Mac
export FAL_KEY=tu_api_key_aqui
```

### Modelos Disponibles en FAL AI

| Modelo | Descripción | Potencia |
|--------|-------------|----------|
| `fal-ai/llava-next` | LLaVA v1.6 34B | ⭐⭐⭐⭐⭐ |
| `fal-ai/llava-v1.6-mistral` | Mistral 7B | ⭐⭐⭐⭐ |
| `fal-ai/moondream2` | Ligero y rápido | ⭐⭐⭐ |
| `fal-ai/mantis-llava-7b-v11` | Mantis LLava 7B | ⭐⭐⭐⭐ |

### Uso con FAL AI

#### Script de Node.js

**Analizar una imagen:**
```bash
node analyze-image-fal.mjs "ruta/a/imagen.jpg"
```

**Con prompt personalizado:**
```bash
node analyze-image-fal.mjs "imagen.jpg" "What objects are in this image?"
```

**Con prompt de micología:**
```bash
node analyze-image-fal.mjs "imagen.jpg" "You're an expert mycologist. Analyze the image with discernment."
```

#### En código JavaScript/Node.js:
```javascript
import { analyzeImage } from './analyze-image-fal.mjs';

const description = await analyzeImage(
  'imagen.jpg',
  'Describe esta imagen en español'
);
console.log(description);
```

---

## Ejemplos de Prompts

### Descripción básica
```
Describe esta imagen en español
```

### Identificación de objetos
```
¿Qué objetos aparecen en esta imagen?
```

### Preguntas específicas
```
¿Hay texto en esta imagen? Si es así, ¿qué dice?
```

### Análisis detallado
```
Proporciona una descripción detallada del contenido, incluyendo colores dominantes, composición y estado de los objetos
```

### Análisis de micología (RECOMENDADO para hongos)
```
You're an expert mycologist. Analyze the image with discernment.
```
Este prompt genera análisis profesionales y detallados, ideal para imágenes de hongos.

### Para videos/slides
```
Describe esta imagen de forma breve (máximo 10 palabras) suitable para un caption de video
```

---

## Comparación

| Característica | Ollama | FAL AI |
|---------------|--------|--------|
| Costo | Gratis | De pago (por uso) |
| Instalación | Requiere descarga | Solo npm install |
| Potencia | Limitada por hardware | Modelos grandes |
| Velocidad | Depende del PC | Rápido (GPU cloud) |
| Offline | ✅ Sí | ❌ No |
| Internet | No requiere | Requiere |

---

## Formatos Soportados
- JPG/JPEG
- PNG
- GIF
- WEBP
- BMP

---

## Archivos del Proyecto

### Scripts
- `analyze-image-fixed.ps1` - Script de Ollama (PowerShell)
- `analyze-image-fal.mjs` - Script de FAL AI (Node.js)
- `analyze-image.ps1` - Versión alternativa Ollama
- `test-image.ps1` - Prueba básica

### Servidor MCP
- `C:\Users\Carlos\Documents\Cline\MCP\image-analyzer\` - Servidor MCP para integración con Cline

---

## Solución de Problemas

### Ollama no está en la PATH
Ejecutar directamente desde:
```
C:\Users\Carlos\AppData\Local\Programs\Ollama\ollama.exe
```

### El modelo no responde (Ollama)
Verificar que Ollama está corriendo:
```bash
curl http://localhost:11434/
```

### Error al analizar imagen (Ollama)
- Verificar que el archivo existe
- Verificar que el formato es soportado
- Verificar que Ollama está corriendo

### Error con FAL AI
- Verificar que FAL_KEY está configurado
- Verificar conexión a internet
- Verificar que la API key es válida
