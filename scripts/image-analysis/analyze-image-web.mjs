// Análisis de imágenes usando transformers.js (WebGPU)
// Mucho más eficiente que Ollama para equipos con recursos limitados

import { AutoProcessor, AutoModelForVision2Seq } from '@xenova/transformers';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Modelo pequeño y eficiente
const MODEL_NAME = 'Xenova/llava-1.5-6.7b';
const IMAGE_PATH = process.argv[2] || join(__dirname, 'public/images/ava.png');
const PROMPT = process.argv[3] || 'Describe esta imagen en español';

async function analyzeImage() {
    console.log('Cargando modelo de visión...');
    console.log('Esto puede tomar un tiempo en la primera ejecución...');
    
    try {
        // Cargar procesador y modelo
        const processor = await AutoProcessor.from_pretrained(MODEL_NAME);
        const model = await AutoModelForVision2Seq.from_pretrained(MODEL_NAME, {
            device: 'webgpu',  // Usar WebGPU (más rápido) o 'cpu' como fallback
            dtype: 'q4',       // Cuantización para reducir memoria
        });
        
        console.log('Modelo cargado. Procesando imagen...');
        
        // Cargar imagen
        const imageData = readFileSync(IMAGE_PATH);
        
        // Preparar inputs
        const inputs = await processor(imageData, PROMPT);
        
        // Generar descripción
        const outputs = await model.generate(inputs.pixel_values, {
            max_new_tokens: 256,
            temperature: 0.7,
        });
        
        // Decodificar respuesta
        const description = processor.decode(outputs[0], { skip_special_tokens: true });
        
        console.log('\n=== DESCRIPCIÓN DE LA IMAGEN ===');
        console.log(`Imagen: ${IMAGE_PATH}`);
        console.log('---');
        console.log(description);
        console.log('---');
        console.log(`Modelo: ${MODEL_NAME}`);
        
    } catch (error) {
        console.error('Error:', error.message);
        if (error.message.includes('WebGPU')) {
            console.log('\nWebGPU no disponible. Intentando con CPU...');
            // Retry con CPU
            try {
                const processor = await AutoProcessor.from_pretrained(MODEL_NAME);
                const model = await AutoModelForVision2Seq.from_pretrained(MODEL_NAME, {
                    device: 'cpu',
                    dtype: 'q4',
                });
                
                const imageData = readFileSync(IMAGE_PATH);
                const inputs = await processor(imageData, PROMPT);
                const outputs = await model.generate(inputs.pixel_values, { max_new_tokens: 256 });
                const description = processor.decode(outputs[0], { skip_special_tokens: true });
                
                console.log('\n=== DESCRIPCIÓN (CPU) ===');
                console.log(description);
            } catch (cpuError) {
                console.error('Error con CPU:', cpuError.message);
            }
        }
    }
}

analyzeImage();
