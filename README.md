# VideoMaker1 - Remotion Video Project

A Remotion-based video creation project for generating professional videos programmatically with React. Includes image analysis utilities using AI models.

## Project Structure

```
VideoMaker1/
├── src/                          # Core Remotion source code
│   ├── index.ts                  # Entry point
│   ├── index.css                 # Global styles
│   ├── Root.tsx                  # Composition definitions
│   ├── Composition.tsx           # Base composition
│   ├── DemoProject.tsx           # Demo project
│   └── components/               # Reusable components
│       ├── AudioVisualizer.tsx
│       ├── BarChart.tsx
│       ├── DynamicMetadataDemo.tsx
│       ├── LightLeakTransition.tsx
│       ├── SpringAnimation.tsx
│       └── TypewriterText.tsx
│
├── compositions/                 # Video compositions
│   ├── CosmicBackground.tsx      # Cosmic starfield animation
│   ├── PhotoGallery3D.tsx        # 3D photo gallery
│   ├── MushroomVideo.tsx         # Mushroom cultivation video
│   ├── ReinoHongosInfantil.tsx   # Children's fungi educational video
│   ├── ActividadHongosAnuncio.tsx # Activity announcement
│   └── PsilocybeAnuncio.tsx      # Psilocybe manual advertisement
│
├── scripts/                      # Utility scripts
│   ├── render-video.js           # Video rendering script
│   └── image-analysis/           # Image analysis tools
│       ├── analyze-image-fal.mjs     # FAL AI image analysis
│       ├── analyze-image-huggingface.mjs  # HuggingFace analysis
│       ├── analyze-image-web.mjs     # Web-based analysis
│       ├── analyze-image.ps1         # PowerShell Ollama script
│       ├── analyze-image-fixed.ps1   # Fixed PowerShell script
│       └── test-image.ps1            # Test script
│
├── docs/                         # Documentation
│   ├── analisis-imagenes.md      # Image analysis docs
│   ├── analizador-imgs.md        # Image analyzer docs
│   └── skills/                   # Skill documentation
│       ├── skill_analisis_imagenes.md
│       └── skill_videoInstagram.md
│
├── projects/                     # Project-specific content
│   └── proyecto-video-publicitario/
│       └── guion.md
│
├── public/                       # Static assets
│   ├── images/                   # Image assets
│   ├── audio/                    # Audio files
│   └── analized/                 # Analysis results
│
├── models/                       # ML models (local)
│   └── Xenova/
│       └── vit-gpt2-image-captioning/
│
├── package.json
├── tsconfig.json
├── remotion.config.ts
└── README.md
```

## Available Compositions

| Composition | Description | Duration | Format |
|-------------|-------------|----------|--------|
| `CosmicBackground` | Animated cosmic starfield | 10s | 1920x1080 |
| `3DPhotoGallery` | 3D rotating photo gallery | 8s | 1920x1080 |
| `MushroomVideo` | Mushroom cultivation educational | 90s | 1080x1920 |
| `ReinoHongosInfantil` | Children's fungi education | 90s | 1080x1920 |
| `ActividadHongosAnuncio` | Activity announcement | 90s | 1080x1920 |
| `PsilocybeAnuncio` | Cultivation manual ad | 30s | 1080x1920 |

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
npm install
```

### Development

Start Remotion Studio to preview compositions:

```bash
npm run dev
```

Open http://localhost:3000 to view and preview compositions.

### Build

Bundle the project for rendering:

```bash
npm run build
```

### Render Videos

```bash
npm run render
```

## Image Analysis Tools

The project includes image analysis utilities using various AI backends:

### FAL AI (Cloud)
```bash
node scripts/image-analysis/analyze-image-fal.mjs "path/to/image.jpg"
```

### HuggingFace (Local)
```bash
node scripts/image-analysis/analyze-image-huggingface.mjs "path/to/image.jpg"
```

### Ollama (Local)
```powershell
powershell -ExecutionPolicy Bypass -File scripts/image-analysis/analyze-image-fixed.ps1 -ImagePath "path/to/image.jpg"
```

See `docs/skills/skill_analisis_imagenes.md` for detailed documentation.

## Key Remotion Concepts Used

- **useCurrentFrame()**: Frame-based animation timing
- **useVideoConfig()**: Access composition dimensions and FPS
- **spring()**: Physics-based animations
- **interpolate()**: Smooth value transitions
- **AbsoluteFill**: Full-screen layout component
- **Composition**: Define renderable video compositions
- **staticFile()**: Reference static assets
- **Audio**: Background music with volume control

## Technologies

- [Remotion](https://remotion.dev/) - Video creation with React
- [React 19](https://react.dev/) - UI framework
- [TypeScript](https://www.typescriptlang.org/) - Type safety
- [Tailwind CSS v4](https://tailwindcss.com/) - Styling
- [FAL AI](https://fal.ai/) - Cloud AI image analysis
- [Xenova Transformers](https://huggingface.co/docs/transformers.js) - Local ML models

## License

UNLICENSED - Private project