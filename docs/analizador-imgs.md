# Analizador de Imágenes para Videos

Este documento describe el proceso para analizar imágenes y preparar sus descripciones para usar en la creación de vídeos.

## Objetivo

Analizar imágenes de `public/images` y generar archivos de texto en `public/analized` con sus descripciones, para su uso posterior en la creación de vídeos con Remotion.

## Opciones Disponibles

Tienes **dos opciones** gratuitas para analizar imágenes:

### Opción 1: Hugging Face (transformers.js) - RECOMENDADA

Esta opción usa la librería `@xenova/transformers` que ya está instalada en el proyecto. No requiere Ollama, funciona 100% offline después de la primera descarga.

**Requisitos:**
- Node.js instalado
- Librería `@xenova/transformers` (ya incluida en package.json)

**Comando:**
```bash
node analyze-image-huggingface.mjs public/images/NOMBRE_IMAGEN.EXTENSION
```

**Ejemplo:**
```bash
node analyze-image-huggingface.mjs public/images/ava.png
```

**Ventajas:**
- No requiere instalar Ollama
- Más ligera (~300MB descargados la primera vez)
- Funciona en cualquier sistema con Node.js

### Opción 2: Ollama (moondream)

Opción alternativa que requiere Ollama instalado localmente.

**Requisitos:**
- Ollama instalado con modelo moondream
- Script: `analyze-image-fixed.ps1`
- PowerShell

**Comando:**
```powershell
powershell -ExecutionPolicy Bypass -File "analyze-image-fixed.ps1" -ImagePath "public/images/NOMBRE_IMAGEN.EXTENSION"
```

---

## Proceso

### 1. Listar imágenes disponibles

```bash
dir public\images
```

### 2. Verificar imágenes ya analizadas

```bash
dir public\analized
```

Comparar las imágenes en `public/images` con los archivos en `public/analized`. Los archivos en `public/analized` tienen el mismo nombre pero extensión `.txt`.

**Imágenes ya analizadas:**
- ava.png → ava.txt ✓
- hongos-infantil-10.png → hongos-infantil-10.txt ✓
- IMG_20230723_214855.jpg → IMG_20230723_214855.txt ✓
- IMG_20231204_100255.jpg → IMG_20231204_100255.txt ✓
- IMG_20240108_130038.jpg → IMG_20240108_130038.txt ✓

### 3. Seleccionar imágenes a analizar

Elegir las imágenes de `public/images` que NO tengan archivo correspondiente en `public/analized`.

### 4. Analizar cada imagen

**Usando Hugging Face (recomendado):**
```bash
node analyze-image-huggingface.mjs public/images/NOMBRE_IMAGEN.EXTENSION
```

**Usando Ollama:**
```powershell
powershell -ExecutionPolicy Bypass -File "analyze-image-fixed.ps1" -ImagePath "public/images/NOMBRE_IMAGEN.EXTENSION"
```

### 5. Crear archivo .txt

Para cada imagen analizada, crear un archivo en `public/analized/` con:
- Nombre de la imagen (primera línea)
- Descripción en inglés
- RESUMEN en español

**Plantilla:**

```
NOMBRE_IMAGEN.EXTENSION

[Descripción en inglés del análisis]

RESUMEN:
[Resumen en español]
```

### 6. Actualizar analisis-imagenes.md

Añadir las nuevas imágenes analizadas al archivo master `analisis-imagenes.md`.

---

## Estructura de archivos

```
VideoMaker1/
├── public/
│   ├── images/          # Imágenes originales
│   │   ├── ava.png
│   │   ├── hongos-infantil-10.png
│   │   └── ...
│   └── analized/        # Descripciones de imágenes
│       ├── ava.txt
│       ├── hongos-infantil-10.txt
│       └── ...
├── analisis-imagenes.md # Archivo master con todas las descripciones
├── analizador-imgs.md  # Este documento
├── analyze-image-huggingface.mjs  # Script Hugging Face
└── analyze-image-fixed.ps1        # Script Ollama
```

---

## Notas

- **Hugging Face (transformers.js):** 
  - Usa el modelo `Xenova/vit-gpt2-image-captioning`
  - La primera vez descarga ~300MB de modelos
  - Funciona 100% offline después
  - No requiere Ollama

- **Ollama (moondream):**
  - Requiere Ollama instalado
  - Modelo de ~1.7GB
  - Análisis 100% offline

- Los archivos .txt son los que se usarán para generar textos en los vídeos

---

## Troubleshooting

### Hugging Face: Error de cache

Si aparece "Browser cache is not available", verificar que el script tiene configurado:
```javascript
env.useBrowserCache = false;
```

### Ollama no responde
```bash
curl http://localhost:11434/
```

### Timeout al analizar (Ollama)
Reintentar con imagen más pequeña o verificar que Ollama está corriendo.

### Error de PATH
Usar ruta absoluta:
```powershell
powershell -ExecutionPolicy Bypass -File "C:\Users\Carlos\Documents\proyectos\VideoMaker1\analyze-image-fixed.ps1" -ImagePath "C:\Users\Carlos\Documentos\proyectos\VideoMaker1\public\images\imagen.jpg"
```
