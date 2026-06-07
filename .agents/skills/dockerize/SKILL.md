---
name: dockerize
description: Create a docker container for the Cline CLI, with a wrapper API to interact with it from your web application.
---

# dockerize

### La Arquitectura Propuesta

Necesitas tres componentes:

1.  **Un Contenedor Docker**: Tendrá instalado Node.js, el paquete global `cline`, y tu código "wrapper" (un servidor HTTP/WebSocket).
2.  **Un Backend Wrapper (por ejemplo, en Node.js/Express)**: Es un pequeño servidor HTTP dentro del contenedor. Tu aplicación web le enviará peticiones (POST /chat), y él se encargará de ejecutar el comando `cline` en el sistema operativo del contenedor.
3.  **Tu Aplicación Web**: El chat que verán tus usuarios. Enviará las preguntas a tu propio backend (o directamente al contenedor) y mostrará las respuestas.

### Paso a Paso: Construyendo el Contenedor

#### 1. Preparar el entorno de desarrollo

Asegúrate de tener Docker instalado. Crearemos un proyecto con esta estructura:
```
cline-api-container/
├── Dockerfile
├── package.json
├── server.js
└── .env (opcional, para la API Key)
```

#### 2. Crear el `Dockerfile`

Este archivo define cómo construir tu contenedor. Usaremos una imagen base de Node.js e instalaremos Cline CLI globalmente .

```dockerfile
# Usa una imagen oficial de Node.js (versión 20 o superior)
FROM node:20-slim

# Establece el directorio de trabajo dentro del contenedor
WORKDIR /app

# Copia los archivos de definición de paquetes
COPY package*.json ./

# Instala las dependencias de tu wrapper (express, etc.)
RUN npm install

# Instala Cline CLI de forma global. La flag -g es crucial.
RUN npm install -g cline

# Copia el resto del código de tu wrapper
COPY . .

# Expone el puerto en el que tu servidor HTTP escuchará
EXPOSE 3000

# Comando para iniciar tu servidor wrapper
CMD ["node", "server.js"]
```

#### 3. Crear el Wrapper en Node.js (`server.js`)

Este es el cerebro de la operación. Creará un servidor Express que recibe prompts, los ejecuta con el CLI de Cline en **modo headless** (usando la flag `-y` para aprobar cambios automáticamente ), y devuelve la respuesta a tu web.

```javascript
const express = require('express');
const { exec } = require('child_process');
const app = express();
app.use(express.json());

// Endpoint que recibirá las preguntas desde tu web
app.post('/chat', async (req, res) => {
  const userPrompt = req.body.prompt;

  if (!userPrompt) {
    return res.status(400).json({ error: 'No se proporcionó un prompt.' });
  }

  // ¡Importante! Se ejecuta el comando `cline` en el sistema.
  // -y: Ejecuta en modo headless, aprobando acciones automáticamente .
  // El prompt se pasa como argumento.
  const command = `cline -y "${userPrompt.replace(/"/g, '\\"')}"`;

  console.log(`Ejecutando comando: ${command}`);

  exec(command, { cwd: '/workspace' }, (error, stdout, stderr) => { // Ajusta 'cwd' a donde estén tus proyectos
    if (error) {
      console.error(`Error al ejecutar Cline: ${error}`);
      return res.status(500).json({ error: stderr || error.message });
    }

    // Si todo sale bien, envías la salida de Cline de vuelta a tu web.
    res.json({ response: stdout });
  });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Wrapper de Cline escuchando en el puerto ${PORT}`);
});
```

#### 4. Crear el `package.json` (mínimo)

```json
{
  "name": "cline-wrapper",
  "version": "1.0.0",
  "dependencies": {
    "express": "^4.18.2"
  }
}
```

#### 5. Configurar la Autenticación de Cline

Dentro del contenedor, antes de poder usarlo, Cline CLI necesita saber qué modelo de IA usar y con qué API Key. Puedes hacerlo de dos maneras:

*   **Opción A (Interactiva, para pruebas)**: Construye y ejecuta el contenedor de forma interactiva para configurarlo una vez.
    ```bash
    docker build -t cline-wrapper .
    docker run -it --rm cline-wrapper /bin/bash
    # Dentro del contenedor, ejecuta:
    cline auth
    # Sigue los pasos para configurar tu API Key (Anthropic, OpenAI, etc.) 
    ```
    Luego, guarda el estado de este contenedor en una nueva imagen (`docker commit`) o, mejor, usa volúmenes.

*   **Opción B (Recomendada para automatización)**: Pasar la configuración mediante variables de entorno o comandos en el `Dockerfile`. El CLI de Cline permite saltarse el wizard usando flags . Puedes modificar tu `Dockerfile` para que, al construir, deje la configuración lista.

    Añade esto a tu `Dockerfile` (al final, antes del `CMD`):
    ```dockerfile
    # Argumentos de construcción (pásalos con --build-arg)
    ARG AI_PROVIDER=anthropic
    ARG AI_API_KEY
    ARG AI_MODEL=claude-sonnet-4-5-20250929

    # Configura Cline con el proveedor, key y modelo deseados
    RUN cline auth -p ${AI_PROVIDER} -k ${AI_API_KEY} -m ${AI_MODEL}
    ```
    Luego, construirías la imagen con:
    ```bash
    docker build --build-arg AI_API_KEY=tu-api-key-aqui -t cline-wrapper .
    ```

### Integración con tu Web

Una vez que el contenedor está corriendo (por ejemplo, con `docker run -p 3000:3000 cline-wrapper`), tu aplicación web solo necesita hacer una petición `POST` a su endpoint.

**Ejemplo desde el Frontend (JavaScript):**

```javascript
async function enviarPromptAlProyecto(prompt) {
  const response = await fetch('http://localhost:3000/chat', { // La URL de tu servidor/backend
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ prompt: prompt }),
  });

  const data = await response.json();
  console.log('Respuesta de Cline:', data.response);
  // Aquí actualizas tu interfaz de chat con 'data.response'
}

// Ejemplo de uso desde tu chat
enviarPromptAlProyecto("Crea un archivo nuevo llamado 'hola.txt'");
```

## Usage

Use when asked to create a Docker container that wraps the Cline CLI and exposes an API for your web application to interact with it.

