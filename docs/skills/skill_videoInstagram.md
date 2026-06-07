# Skill: Video de Instagram con Estilo Educativo

## Descripción
Esta skill permite crear vídeos verticales (9:16) para Instagram/Reels/TikTok usando un documento PDF como fuente de contenido y imágenes de una carpeta.

## Especificaciones Técnicas

### Formato del Vídeo
- **Resolución:** 1080x1920 (vertical/portrait)
- **FPS:** 30
- **Duración:** 90 segundos (2700 frames)
- **Estructura:** Intro (3s) + Contenido + Outro (3s)

### Estructura de Tiempo
- **Intro:** 3 segundos (90 frames)
- **Outro:** 3 segundos (90 frames)  
- **Contenido:** 84 segundos para los slides (15 slides × ~5.6 segundos cada uno)

---

## Estilos Visuales

### 1. Fondo Borroso (Background)
```javascript
{
  position: "absolute",
  top: 0,
  left: 0,
  width: "100%",
  height: "100%",
  filter: "blur(20px)",
  opacity: 0.4,
  zIndex: 1
}
```
- **Siempre visible** - Muestra la imagen actual borrosa
- During intro: muestra la primera imagen
- During outro: muestra la última imagen
- During content: muestra la imagen del slide actual

### 2. Imagen Principal (Main Image)
```javascript
{
  position: "absolute",
  top: "10%",
  left: "5%",
  width: "90%",
  height: "65%",
  overflow: "hidden",
  boxShadow: "0 4px 12px rgba(0,0,0,0.16)",
  zIndex: 5
}
```
- Animación de zoom sutil: escala de 1.0 a 1.1 durante la duración del slide
- **Solo visible durante la fase de contenido** (no en intro/outro)

### 3. Caption/Texto
```javascript
{
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: "90%",
  textAlign: "center",
  color: "#ffffff",
  fontSize: 64,
  fontWeight: 700,
  fontFamily: "system-ui, -apple-system, sans-serif",
  textShadow: "6px 6px 20px rgba(0,0,0,0.95)",
  zIndex: 10
}
```
- **Sombra importante** para legibilidad sobre imágenes
- Máximo 10 palabras por caption
- Sin fondo (transparente)
- Centrado vertical y horizontalmente

### 4. Logo
```javascript
{
  position: "absolute", 
  bottom: "40px",
  right: "40px",
  width: "180px",
  height: "180px",
  borderRadius: "50%",
  overflow: "hidden",
  boxShadow: "0 4px 15px rgba(0,0,0,0.25)",
  zIndex: 20
}
```
- **Marco circular** (sin borde, solo overflow:hidden)
- **Sombra:** 0 4px 15px rgba(0,0,0,0.25)
- Posición: 40px desde el fondo y la derecha
- Tamaño: 180x180px

### 5. Intro Slide
```javascript
// Título
{
  fontSize: 64,
  fontWeight: 700,
  marginBottom: "40px",
  fontFamily: "system-ui, -apple-system, sans-serif",
  textShadow: "6px 6px 20px rgba(0,0,0,0.95)"
}

// Subtítulo
{
  fontSize: 42,
  fontWeight: 400,
  fontFamily: "system-ui, -apple-system, sans-serif",
  textShadow: "6px 6px 20px rgba(0,0,0,0.95)"
}
```
- Título y subtítulo con misma fuente que captions
- Separación entre título y subtítulo: marginBottom 40px

### 6. Outro Slide
- Mismo estilo que Intro
- Título: "¡Gracias por ver!" o similar
- Subtítulo: Call-to-action para engagement

---

## Lógica de Transiciones (CRÍTICO)

### Cálculo de Frames
```javascript
// Variables principales
const introDuration = 3 * fps; // 90 frames
const outroDuration = 3 * fps; // 90 frames
const contentStartFrame = introDuration;
const contentEndFrame = 2700 - outroDuration;
const contentDuration = contentEndFrame - contentStartFrame;
const captionDuration = contentDuration / 15; // ~372 frames por slide

// Fase actual
const isIntro = frame < introDuration;
const isOutro = frame >= outroStartFrame;

// contentFrame es CRUCIAL para evitar duplicación de imágenes
const contentFrame = frame - contentStartFrame;
const captionIndex = Math.floor(contentFrame / captionDuration);

// Opacidad de imagen - usar contentFrame, NO frame
const imageOpacity = interpolate(
  contentFrame % captionDuration,  // ← Importante: usar contentFrame
  [0, fps, captionDuration - fps, captionDuration],
  [0, 1, 1, 0],
  { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
);

// Zoom de imagen
const imageScale = interpolate(
  contentFrame % captionDuration,  // ← Importante: usar contentFrame
  [0, captionDuration],
  [1.0, 1.1],
  { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
);
```

### Errores Comunes a Evitar
1. **NO usar `frame % captionDuration`** - Esto causa que las imágenes se repitan
2. **SÍ usar `contentFrame % captionDuration`** - Esto da el frame relativo correcto
3. **SÍ usar contentStartFrame** para restar al frame absoluto

---

## Audio
```javascript
// Fade in 1 segundo, fade out 4 segundos
const audioVolume = interpolate(
  frame,
  [0, 30, 2670, 2700],  // 1s fade in, 4s fade out
  [0, 0.25, 0.25, 0],
  { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
);
```

---

## Para Crear un Nuevo Vídeo

### Paso 1: Recibir del Usuario
- Documento PDF o tema del vídeo
- Imágenes de una carpeta
- Duración deseada (por defecto 90s)
- Idioma (español/inglés/otro)
- Título y subtítulo para intro
- Texto para outro

### Paso 2: Generar Script
- Crear 15 captions de máximo 10 palabras
- Cada caption debe resumir un aspecto del tema
- Asocia cada caption con una imagen

### Paso 3: Implementar en Remotion
1. Crear nueva Composition en src/Root.tsx
2. Usar la misma estructura MushroomVideo como plantilla
3. Reemplazar:
   - captions array
   - imágenes
   - texto de intro/outro
   - logo (si es diferente)
   - audio (si es diferente)

### Paso 4: Renderizar
```bash
npm run dev
# En Remotion Studio, seleccionar la nueva composición
```

---

## Archivos Relevantes
- `src/Root.tsx` - Composición principal con todos los vídeos
- `public/images/` - Imágenes del proyecto
- `public/audio/` - Archivos de audio

---

## Notas Adicionales
- Las imágenes deben estar en `public/images/`
- Usar `staticFile("images/...")` para referenciar imágenes
- El logo por defecto es `ava1.png` en la carpeta images
- El fondo oscuro base es `#0a0a0a`
