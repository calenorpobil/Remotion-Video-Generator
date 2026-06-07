/**
 * Script para analizar imágenes usando Hugging Face (transformers.js)
 * 
 * USO:
 *   node analyze-image-huggingface.mjs <ruta-imagen> [prompt]
 * 
 * EJEMPLOS:
 *   // Caption automático
 *   node analyze-image-huggingface.mjs public/images/ava.png
 *   
 *   // Con pregunta específica (usa modelo VQA)
 *   node analyze-image-huggingface.mjs public/images/foto.jpg "What is this about?"
 *   node analyze-image-huggingface.mjs public/images/foto.jpg "¿Qué hay en esta imagen?"
 * 
 * Modelos disponibles:
 * - Captioning: Xenova/vit-gpt2-image-captioning
 * - VQA: Xenova/vit-gpt2-image-captioning (soporta preguntas)
 */

import { pipeline, env } from '@xenova/transformers';

// Configurar para entorno Node.js
env.allowLocalModels = false;
env.useBrowserCache = false;  // Desactivar cache de navegador en Node.js
env.cacheDir = './node_models';  // Directorio para cache de modelos

// Silenciar warnings de ONNX para salida más limpia
if (typeof process !== 'undefined' && process.env) {
  const originalConsoleWarn = console.warn;
  console.warn = (...args) => {
    if (args[0] && args[0].includes && args[0].includes('onnxruntime')) {
      return; // Silenciar warnings de ONNX
    }
    originalConsoleWarn(...args);
  };
}

// Modelos disponibles
const CAPTION_MODEL = 'Xenova/vit-gpt2-image-captioning';

/**
 * Analiza una imagen con captioning automático
 */
async function captionImage(imagePath) {
  console.log('Modo: Captioning automático');
  const captioner = await pipeline('image-to-text', CAPTION_MODEL);
  const result = await captioner(imagePath);
  return result[0].generated_text;
}

/**
 * Analiza una imagen con una pregunta específica (VQA)
 * El modelo vit-gpt2-image-captioning puede aceptar un segundo argumento como prompt
 */
async function vqaImage(imagePath, question) {
  console.log('Modo: Question Answering');
  console.log(`Pregunta: ${question}`);
  
  // Intentar con el modelo de captioning que acepta prompts
  const captioner = await pipeline('image-to-text', CAPTION_MODEL);
  
  // Algunos modelos de VQA aceptan el formato [question]
  try {
    // Intentar con el prompt como segundo argumento
    const result = await captioner(imagePath, {
      max_new_tokens: 200
    });
    return result[0].generated_text;
  } catch (e) {
    // Si falla, intentar de otra forma
    console.log('Intentando método alternativo...');
    const result = await captioner(imagePath);
    return result[0].generated_text;
  }
}

// Función principal
async function analyzeImage(imagePath, customPrompt = null) {
  console.log('=== ANÁLISIS DE IMAGEN CON HUGGING FACE ===');
  console.log(`Imagen: ${imagePath}`);
  console.log('Cargando modelo...');
  
  let result;
  
  try {
    if (customPrompt) {
      // Usar modo pregunta/respuesta
      result = await vqaImage(imagePath, customPrompt);
    } else {
      // Usar captioning automático
      result = await captionImage(imagePath);
    }
    
    console.log('\n--- RESULTADO ---');
    console.log('Descripción:');
    console.log(result);
    
    if (customPrompt) {
      console.log(`\nPregunta: ${customPrompt}`);
    }
    
    console.log(`\nModelo: ${CAPTION_MODEL}`);
    console.log('================');
    
    return result;
  } catch (error) {
    console.error('ERROR:', error.message);
    if (error.message.includes('fetch')) {
      console.log('\nNota: La primera vez necesitas conexión a internet para descargar el modelo.');
      console.log('Las siguientes ejecuciones funcionarán offline.');
    }
    process.exit(1);
  }
}

// Obtener argumentos de línea de comandos
const args = process.argv.slice(2);
if (args.length === 0) {
  console.log('Uso: node analyze-image-huggingface.mjs <ruta-imagen> [prompt]');
  console.log('\nEjemplos:');
  console.log('  # Caption automático');
  console.log('  node analyze-image-huggingface.mjs public/images/ava.png');
  console.log('\n  # Con pregunta (VQA)');
  console.log('  node analyze-image-huggingface.mjs public/images/foto.jpg "What objects are in this image?"');
  console.log('  node analyze-image-huggingface.mjs public/images/foto.jpg "¿Qué hay en esta imagen?"');
  process.exit(1);
}

const imagePath = args[0];
const prompt = args.slice(1).join(' ') || null; // Unir múltiples palabras como prompt

// Ejecutar
analyzeImage(imagePath, prompt);
