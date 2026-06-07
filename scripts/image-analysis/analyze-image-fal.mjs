/**
 * Script para analizar imágenes con FAL AI LLaVA
 * Uso: node analyze-image-fal.mjs <ruta-imagen> [prompt]
 * 
 * Requiere:
 * 1. npm install @fal-ai/client
 * 2. Obtener API key de https://fal.ai/dashboard
 * 3. Configurar variable de entorno FAL_KEY
 */

import { fal } from "@fal-ai/client";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// Función para obtener la API key
function getApiKey() {
  // 1. Primero revisar variable de entorno
  if (process.env.FAL_KEY) {
    return process.env.FAL_KEY;
  }
  
  // 2. Si no hay variable de entorno, revisar argumentos de línea de comandos
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--api-key' || args[i] === '-k') {
      return args[i + 1];
    }
    // También acepta como primer argumento si no empieza con -
    if (i === 0 && !args[i].startsWith('-')) {
      return args[i];
    }
  }
  
  return null;
}

const FAL_KEY = getApiKey();
if (!FAL_KEY) {
  console.error("ERROR: Se requiere la API key de FAL AI");
  console.log("Uso: node analyze-image-fal.mjs <imagen> [prompt] [--api-key <key>]");
  console.log("O configura la variable de entorno FAL_KEY");
  console.log("Obtén tu API key en: https://fal.ai/dashboard");
  process.exit(1);
}

fal.config({
  credentials: FAL_KEY,
});

/**
 * Analiza una imagen usando FAL AI LLaVA
 * @param {string} imagePath - Ruta local de la imagen
 * @param {string} prompt - Prompt para el modelo
 * @returns {Promise<string>} - Descripción de la imagen
 */
async function analyzeImage(imagePath, prompt = "Describe esta imagen en español") {
  try {
    // Verificar que el archivo existe
    if (!fs.existsSync(imagePath)) {
      throw new Error(`Archivo no encontrado: ${imagePath}`);
    }

    // Leer la imagen y convertir a base64
    const imageBuffer = fs.readFileSync(imagePath);
    const base64Image = imageBuffer.toString("base64");
    const mimeType = getMimeType(imagePath);
    const dataUri = `data:${mimeType};base64,${base64Image}`;

    console.log(`Analizando imagen: ${imagePath}`);
    console.log(`Prompt: ${prompt}`);

    // Llamar a la API de FAL AI
    const result = await fal.subscribe("fal-ai/llava-next", {
      input: {
        image_url: dataUri,
        prompt: prompt,
        max_tokens: 512,
      },
    });

    return result.output;
  } catch (error) {
    console.error("Error al analizar imagen:", error.message);
    throw error;
  }
}

/**
 * Obtiene el tipo MIME basado en la extensión del archivo
 */
function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const mimeTypes = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".gif": "image/gif",
    ".webp": "image/webp",
    ".bmp": "image/bmp",
  };
  return mimeTypes[ext] || "image/jpeg";
}

// Ejecutar si se llama directamente
const args = process.argv.slice(2);

if (args.length > 0) {
  const imagePath = path.resolve(args[0]);
  const prompt = args[1] || "Describe esta imagen en español";

  analyzeImage(imagePath, prompt)
    .then((description) => {
      console.log("\n=== DESCRIPCIÓN ===");
      console.log(description);
      console.log("===================\n");
    })
    .catch((error) => {
      console.error("Error:", error.message);
      process.exit(1);
    });
} else {
  console.log(`
=== Análisis de Imágenes con FAL AI ===

Uso: node analyze-image-fal.mjs <ruta-imagen> [prompt]

Ejemplos:
  node analyze-image-fal.mjs "imagen.jpg"
  node analyze-image-fal.mjs "imagen.jpg" "What objects are in this image?"
  node analyze-image-fal.mjs "imagen.jpg" "You're an expert mycologist. Analyze the image with discernment."

Requiere:
  1. npm install @fal-ai/client
  2. Obtener API key en https://fal.ai/dashboard
  3. Configurar variable de entorno FAL_KEY

Modelos disponibles:
  - fal-ai/llava-next (LLaVA v1.6 34B)
  - fal-ai/llava-v1.6-mistral (Mistral 7B)
  - fal-ai/moondream2 (Más ligero)
  `);
}

export { analyzeImage };
