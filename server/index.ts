import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs/promises';
import fsSync from 'fs';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import { spawn } from 'child_process';

// Types
interface Slide {
  id: string;
  type: 'intro' | 'content' | 'outro';
  duration: number;
  text: string;
  subtitle?: string;
  image: string;
}

interface VideoProject {
  id: string;
  name: string;
  compositionId: string;
  width: number;
  height: number;
  fps: number;
  slides: Slide[];
  audio?: string;
  logo?: string;
  createdAt: string;
  updatedAt: string;
}

interface ImageInfo {
  name: string;
  path: string;
  url: string;
  size?: number;
  modified?: string;
}

// Get root directory (two levels up from this file)
const rootDir = path.resolve(__dirname, '..');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '5mb' }));

// Serve static files from public folder
app.use('/public', express.static(path.join(rootDir, 'public')));

// Root route - API info
app.get('/', (req, res) => {
  res.json({
    name: 'Video Editor API',
    version: '1.0.0',
    endpoints: {
      projects: '/api/projects',
      images: '/api/images',
      compositions: '/api/compositions'
    }
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Multer configuration for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(rootDir, 'public/images');
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Keep original extension
    const ext = path.extname(file.originalname);
    const baseName = path.basename(file.originalname, ext);
    cb(null, `${baseName}-${Date.now()}${ext}`);
  }
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPG, PNG, GIF, and WEBP are allowed.'));
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// Helper functions
const projectsDir = path.join(rootDir, 'projects');

async function ensureProjectsDir() {
  try {
    await fs.access(projectsDir);
  } catch {
    await fs.mkdir(projectsDir, { recursive: true });
  }
}

async function getProjectPath(projectId: string): Promise<string> {
  return path.join(projectsDir, `${projectId}.json`);
}

// ==================== PROJECT API ====================

// GET /api/projects - List all projects
app.get('/api/projects', async (req, res) => {
  try {
    await ensureProjectsDir();
    const files = await fs.readdir(projectsDir);
    const projectFiles = files.filter(f => f.endsWith('.json'));
    
    const projects: VideoProject[] = [];
    for (const file of projectFiles) {
      const content = await fs.readFile(path.join(projectsDir, file), 'utf-8');
      const project = JSON.parse(content) as VideoProject;
      projects.push(project);
    }
    
    // Sort by updatedAt descending
    projects.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    
    res.json({ success: true, data: projects });
  } catch (error) {
    console.error('Error listing projects:', error);
    res.status(500).json({ success: false, error: 'Failed to list projects' });
  }
});

// GET /api/projects/:id - Get project by ID
app.get('/api/projects/:id', async (req, res) => {
  try {
    const projectPath = await getProjectPath(req.params.id);
    const content = await fs.readFile(projectPath, 'utf-8');
    const project = JSON.parse(content) as VideoProject;
    res.json({ success: true, data: project });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      res.status(404).json({ success: false, error: 'Project not found' });
    } else {
      res.status(500).json({ success: false, error: 'Failed to get project' });
    }
  }
});

// POST /api/projects - Create new project
app.post('/api/projects', async (req, res) => {
  try {
    await ensureProjectsDir();
    const project: VideoProject = {
      ...req.body,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    const projectPath = await getProjectPath(project.id);
    await fs.writeFile(projectPath, JSON.stringify(project, null, 2));
    
    res.status(201).json({ success: true, data: project });
  } catch (error) {
    console.error('Error creating project:', error);
    res.status(500).json({ success: false, error: 'Failed to create project' });
  }
});

// PUT /api/projects/:id - Update project
app.put('/api/projects/:id', async (req, res) => {
  try {
    const projectPath = await getProjectPath(req.params.id);
    
    // Read existing project
    const content = await fs.readFile(projectPath, 'utf-8');
    const existingProject = JSON.parse(content) as VideoProject;
    
    // Merge updates
    const updatedProject: VideoProject = {
      ...existingProject,
      ...req.body,
      id: existingProject.id, // Prevent ID change
      createdAt: existingProject.createdAt, // Preserve creation date
      updatedAt: new Date().toISOString()
    };
    
    await fs.writeFile(projectPath, JSON.stringify(updatedProject, null, 2));
    
    res.json({ success: true, data: updatedProject });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      res.status(404).json({ success: false, error: 'Project not found' });
    } else {
      res.status(500).json({ success: false, error: 'Failed to update project' });
    }
  }
});

// DELETE /api/projects/:id - Delete project
app.delete('/api/projects/:id', async (req, res) => {
  try {
    const projectPath = await getProjectPath(req.params.id);
    await fs.unlink(projectPath);
    res.json({ success: true, message: 'Project deleted' });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      res.status(404).json({ success: false, error: 'Project not found' });
    } else {
      res.status(500).json({ success: false, error: 'Failed to delete project' });
    }
  }
});

// ==================== IMAGE API ====================

// Recursively get all images in a directory
async function getImagesRecursively(dir: string, basePath: string = 'images'): Promise<ImageInfo[]> {
  const images: ImageInfo[] = [];
  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp'];
  
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      
      if (entry.isDirectory()) {
        const subImages = await getImagesRecursively(fullPath, `${basePath}/${entry.name}`);
        images.push(...subImages);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (allowedExtensions.includes(ext)) {
          const stats = await fs.stat(fullPath);
          images.push({
            name: entry.name,
            path: `${basePath}/${entry.name}`,
            url: `/public/${basePath}/${entry.name}`,
            size: stats.size,
            modified: stats.mtime.toISOString()
          });
        }
      }
    }
  } catch (error) {
    // Directory doesn't exist or can't be read
    console.error(`Error reading directory ${dir}:`, error);
  }
  
  return images;
}

// GET /api/images - List all images
app.get('/api/images', async (req, res) => {
  try {
    const imagesDir = path.join(rootDir, 'public/images');
    const images = await getImagesRecursively(imagesDir);
    
    // Sort by modified date descending
    images.sort((a, b) => new Date(b.modified!).getTime() - new Date(a.modified!).getTime());
    
    res.json({ success: true, data: images });
  } catch (error) {
    console.error('Error listing images:', error);
    res.status(500).json({ success: false, error: 'Failed to list images' });
  }
});

// POST /api/images/upload - Upload image
app.post('/api/images/upload', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No image file provided' });
    }
    
    const relativePath = `images/${req.file.filename}`;
    
    res.status(201).json({
      success: true,
      data: {
        name: req.file.filename,
        path: relativePath,
        url: `/public/${relativePath}`,
        size: req.file.size
      }
    });
  } catch (error) {
    console.error('Error uploading image:', error);
    res.status(500).json({ success: false, error: 'Failed to upload image' });
  }
});

// GET /api/images/download - Download image by path
app.get('/api/images/download', async (req, res) => {
  try {
    const imagePath = req.query.path as string;
    
    if (!imagePath) {
      return res.status(400).json({ success: false, error: 'Image path is required' });
    }
    
    // Security: prevent directory traversal
    const safePath = imagePath.replace(/\.\./g, '');
    const fullPath = path.join(rootDir, 'public', safePath);
    
    // Check if file exists
    await fs.access(fullPath);
    
    res.download(fullPath);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      res.status(404).json({ success: false, error: 'Image not found' });
    } else {
      res.status(500).json({ success: false, error: 'Failed to download image' });
    }
  }
});

// ==================== COMPOSITION API ====================

interface CompositionInfo {
  id: string;
  component: string;
  durationInFrames: number;
  fps: number;
  width: number;
  height: number;
}

// GET /api/compositions - List all compositions
app.get('/api/compositions', async (req, res) => {
  try {
    const rootPath = path.join(rootDir, 'src/Root.tsx');
    const content = await fs.readFile(rootPath, 'utf-8');
    
    // Parse Composition components using regex
    const compositionRegex = /<Composition\s+([^>]+)\/>/g;
    const compositions: CompositionInfo[] = [];
    
    let match;
    while ((match = compositionRegex.exec(content)) !== null) {
      const props = match[1];
      
      const idMatch = props.match(/id="([^"]+)"/);
      const componentMatch = props.match(/component=\{([^}]+)\}/);
      const durationMatch = props.match(/durationInFrames=\{(\d+)\}/);
      const fpsMatch = props.match(/fps=\{(\d+)\}/);
      const widthMatch = props.match(/width=\{(\d+)\}/);
      const heightMatch = props.match(/height=\{(\d+)\}/);
      
      if (idMatch && componentMatch) {
        compositions.push({
          id: idMatch[1],
          component: componentMatch[1],
          durationInFrames: durationMatch ? parseInt(durationMatch[1]) : 0,
          fps: fpsMatch ? parseInt(fpsMatch[1]) : 30,
          width: widthMatch ? parseInt(widthMatch[1]) : 1920,
          height: heightMatch ? parseInt(heightMatch[1]) : 1080
        });
      }
    }
    
    res.json({ success: true, data: compositions });
  } catch (error) {
    console.error('Error listing compositions:', error);
    res.status(500).json({ success: false, error: 'Failed to list compositions' });
  }
});

// POST /api/compositions/generate - Generate TSX from project
app.post('/api/compositions/generate', async (req, res) => {
  try {
    const project: VideoProject = req.body;
    
    // Generate TSX content
    const tsxContent = generateCompositionTSX(project);
    
    // Write to compositions folder
    const compositionPath = path.join(rootDir, 'compositions', `${project.compositionId}.tsx`);
    await fs.writeFile(compositionPath, tsxContent);
    
    res.json({ 
      success: true, 
      data: { 
        path: compositionPath,
        message: 'Composition generated successfully' 
      } 
    });
  } catch (error) {
    console.error('Error generating composition:', error);
    res.status(500).json({ success: false, error: 'Failed to generate composition' });
  }
});

// Helper function to generate TSX content
function generateCompositionTSX(project: VideoProject): string {
  const { slides, audio, logo } = project;
  
  // Generate captions array
  const contentSlides = slides.filter(s => s.type === 'content');
  const introSlide = slides.find(s => s.type === 'intro');
  const outroSlide = slides.find(s => s.type === 'outro');
  
  const captionsArray = contentSlides.map(slide => ({
    text: slide.text,
    image: slide.image.replace(/^images\//, '')
  }));
  
  const totalDuration = slides.reduce((sum, s) => sum + s.duration, 0);
  const introDuration = introSlide?.duration || 3;
  const outroDuration = outroSlide?.duration || 3;
  
  return `import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  staticFile,
  Img,
  Audio,
} from "remotion";

// ${project.name} - Generated by Video Editor
// Duration: ${totalDuration} seconds

export const ${project.compositionId}: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Intro slide
  const introDuration = ${introDuration} * fps;
  
  // Outro slide  
  const totalDuration = ${totalDuration} * fps;
  const outroStartFrame = totalDuration - (${outroDuration} * fps);
  const outroDuration = ${outroDuration} * fps;
  
  // Main content
  const contentStartFrame = introDuration;
  const contentEndFrame = totalDuration - outroDuration;
  const contentDuration = contentEndFrame - contentStartFrame;
  const captionDuration = contentDuration / ${contentSlides.length};

  // Script captions
  const captions = ${JSON.stringify(captionsArray, null, 2)};

  // Determine which phase we're in
  const isIntro = frame < introDuration;
  const isOutro = frame >= outroStartFrame;
  
  // Calculate caption index during content phase
  const contentFrame = frame - contentStartFrame;
  const captionIndex = isIntro ? -1 : (isOutro ? -1 : Math.min(Math.floor(contentFrame / captionDuration), captions.length - 1));
  const currentCaption = isIntro || isOutro ? null : captions[captionIndex];
  
  // Caption fade timing
  const captionStartFrame = contentStartFrame + (captionIndex * captionDuration);
  const fadeInFrames = fps;
  const fadeOutFrames = fps;
  
  // Caption opacity
  const captionOpacity = isIntro || isOutro ? 0 : interpolate(
    frame,
    [captionStartFrame, captionStartFrame + fadeInFrames, captionStartFrame + captionDuration - fadeOutFrames, captionStartFrame + captionDuration],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Image transition
  const showImage = !isIntro && !isOutro;
  const imageOpacity = showImage ? interpolate(
    contentFrame % captionDuration,
    [0, fps, captionDuration - fps, captionDuration],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  ) : 0;

  // Image zoom animation
  const imageScale = isIntro || isOutro ? 1 : interpolate(
    contentFrame % captionDuration,
    [0, captionDuration],
    [1.0, 1.1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Audio fade in/out
  const audioVolume = interpolate(
    frame,
    [0, 30, totalDuration - 120, totalDuration],
    [0, 0.25, 0.25, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Intro/Outro opacity
  const introOutroOpacity = isIntro 
    ? interpolate(frame, [0, fps, introDuration - fps, introDuration], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : (isOutro ? interpolate(frame, [outroStartFrame, outroStartFrame + fps, totalDuration - fps, totalDuration], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0a" }}>
      {/* Background Music */}
      ${audio ? `<Audio src={staticFile("${audio}")} volume={audioVolume} />` : ''}
      
      {/* Dark blurred background */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          filter: "blur(20px)",
          opacity: 0.4,
          zIndex: 1,
        }}
      >
        <Img
          src={staticFile(currentCaption ? currentCaption.image : "${introSlide?.image || ''}")}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>
      
      {/* Main image display */}
      {showImage && currentCaption && (
        <div
          style={{
            position: "absolute",
            top: "10%",
            left: "5%",
            width: "90%",
            height: "65%",
            overflow: "hidden",
            boxShadow: "0 4px 12px rgba(0,0,0,0.16)",
            zIndex: 5,
            opacity: imageOpacity,
            transform: \`scale(\${imageScale})\`,
          }}
        >
          <Img
            src={staticFile(currentCaption.image)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
      )}
      
      {/* Caption text */}
      {currentCaption && (
        <div
          style={{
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
            zIndex: 10,
            opacity: captionOpacity,
          }}
        >
          {currentCaption.text}
        </div>
      )}
      
      {/* Intro slide */}
      {isIntro && (
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: "90%",
            textAlign: "center",
            color: "#ffffff",
            zIndex: 10,
            opacity: introOutroOpacity,
          }}
        >
          <div style={{ fontSize: 64, fontWeight: 700, marginBottom: "40px", fontFamily: "system-ui, -apple-system, sans-serif", textShadow: "6px 6px 20px rgba(0,0,0,0.95)" }}>
            ${introSlide?.text || 'Título'}
          </div>
          <div style={{ fontSize: 42, fontWeight: 400, fontFamily: "system-ui, -apple-system, sans-serif", textShadow: "6px 6px 20px rgba(0,0,0,0.95)" }}>
            ${introSlide?.subtitle || 'Subtítulo'}
          </div>
        </div>
      )}
      
      {/* Outro slide */}
      {isOutro && (
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: "90%",
            textAlign: "center",
            color: "#ffffff",
            zIndex: 10,
            opacity: introOutroOpacity,
          }}
        >
          <div style={{ fontSize: 64, fontWeight: 700, marginBottom: "40px", fontFamily: "system-ui, -apple-system, sans-serif", textShadow: "6px 6px 20px rgba(0,0,0,0.95)" }}>
            ${outroSlide?.text || '¡Gracias por ver!'}
          </div>
          <div style={{ fontSize: 42, fontWeight: 400, fontFamily: "system-ui, -apple-system, sans-serif", textShadow: "6px 6px 20px rgba(0,0,0,0.95)" }}>
            ${outroSlide?.subtitle || 'Síguenos para más contenido'}
          </div>
        </div>
      )}
      
      {/* Logo */}
      ${logo ? `<div
        style={{
          position: "absolute",
          bottom: "40px",
          right: "40px",
          width: "180px",
          height: "180px",
          borderRadius: "50%",
          overflow: "hidden",
          boxShadow: "0 4px 15px rgba(0,0,0,0.25)",
          zIndex: 20,
        }}
      >
        <Img
          src={staticFile("${logo}")}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>` : ''}
    </AbsoluteFill>
  );
};
`;
}

// ==================== VIDEO CREATOR API ====================

// Generation status enum
enum GenerationStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  RENDERING = 'rendering',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

// Project metadata interface for video creator
interface VideoCreatorProject {
  id: string;
  prompt: string;
  script: string;
  images: string[];
  title: string;
  subtitle: string;
  outroText: string;
  status: GenerationStatus;
  progress: number;
  message: string;
  videoPath?: string;
  error?: string;
  createdAt: string;
  updatedAt: string;
}

// Store for video creator projects (in production, use a database)
const videoCreatorProjects = new Map<string, VideoCreatorProject>();

// Docker container API URL
const DOCKER_API_URL = process.env.DOCKER_API_URL || 'http://localhost:3000';

// Multer configuration for video creator uploads
const videoCreatorStorage = multer.diskStorage({
  destination: async (req, file, cb) => {
    // Will be set dynamically per request
    const dest = (req as any).projectDest || path.join(projectsDir, 'temp');
    cb(null, dest);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const baseName = path.basename(file.originalname, ext);
    cb(null, `${baseName}-${Date.now()}${ext}`);
  }
});

const uploadVideoCreator = multer({
  storage: videoCreatorStorage,
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPG, PNG, GIF, and WEBP are allowed.'));
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
    files: 20 // Max 20 files
  }
});

// POST /api/projects/generate - Create and generate a new video project
app.post('/api/projects/generate', uploadVideoCreator.array('images', 20), async (req, res) => {
  try {
    const { prompt, script, title, subtitle, outroText } = req.body;

    // Validate required fields
    if (!prompt || !script || !req.files || (req.files as Express.Multer.File[]).length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Missing required fields: prompt, script, images'
        }
      });
    }

    // Validate lengths
    if (prompt.length < 10 || prompt.length > 500) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Prompt must be between 10 and 500 characters'
        }
      });
    }

    if (script.length < 50 || script.length > 2000) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Script must be between 50 and 2000 characters'
        }
      });
    }

    const files = req.files as Express.Multer.File[];
    const projectId = uuidv4();
    const projectDir = path.join(projectsDir, projectId);
    const imagesDir = path.join(projectDir, 'images');

    // Create project directory
    await fs.mkdir(projectDir, { recursive: true });
    await fs.mkdir(imagesDir, { recursive: true });

    // Move uploaded images to project directory
    const savedImages: string[] = [];
    for (const file of files) {
      const destPath = path.join(imagesDir, file.filename);
      await fs.rename(file.path, destPath);
      savedImages.push(`images/${file.filename}`);
    }

    // Create project metadata
    const project: VideoCreatorProject = {
      id: projectId,
      prompt,
      script,
      images: savedImages,
      title: title || 'Generated Video',
      subtitle: subtitle || 'Created with VideoMaker',
      outroText: outroText || '¡Gracias por ver!',
      status: GenerationStatus.PENDING,
      progress: 0,
      message: 'Project created, starting generation...',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Save project metadata
    videoCreatorProjects.set(projectId, project);
    await fs.writeFile(
      path.join(projectDir, 'metadata.json'),
      JSON.stringify(project, null, 2)
    );

    // Forward to Docker container for processing
    try {
      const dockerResponse = await fetch(`${DOCKER_API_URL}/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          projectId,
          prompt,
          script,
          images: savedImages,
          title: title || 'Generated Video',
          subtitle: subtitle || 'Created with VideoMaker',
          outroText: outroText || '¡Gracias por ver!'
        })
      });

      if (dockerResponse.ok) {
        project.status = GenerationStatus.PROCESSING;
        project.progress = 10;
        project.message = 'Video generation started';
        project.updatedAt = new Date().toISOString();
        videoCreatorProjects.set(projectId, project);
      }
    } catch (dockerError) {
      console.warn('Docker container not available, running in pending mode:', dockerError);
      // Project stays in pending mode, can be processed later
    }

    res.status(201).json({
      success: true,
      projectId,
      status: project.status,
      message: project.message
    });
  } catch (error) {
    console.error('Error creating video project:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'Failed to create video project'
      }
    });
  }
});

// GET /api/projects/:id/status - Get video generation status
app.get('/api/projects/:id/status', async (req, res) => {
  try {
    const projectId = req.params.id;
    const projectDir = path.join(projectsDir, projectId);

    // Check if project exists
    try {
      await fs.access(path.join(projectDir, 'metadata.json'));
    } catch {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Project not found'
        }
      });
    }

    // First check local storage
    let project = videoCreatorProjects.get(projectId);

    // If not in local storage, read from file
    if (!project) {
      const content = await fs.readFile(
        path.join(projectDir, 'metadata.json'),
        'utf-8'
      );
      project = JSON.parse(content) as VideoCreatorProject;
      // Store in memory cache
      videoCreatorProjects.set(projectId, project);
    }

    // Ensure project is defined (it should be at this point)
    if (!project) {
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'Failed to load project data'
        }
      });
    }

    // Try to get updated status from Docker container
    try {
      const dockerResponse = await fetch(`${DOCKER_API_URL}/status/${projectId}`);
      if (dockerResponse.ok) {
        const dockerData = await dockerResponse.json();
        if (dockerData.success) {
          const updatedProject = { ...project, ...dockerData.data };
          videoCreatorProjects.set(projectId, updatedProject);
          project = updatedProject;
        }
      }
    } catch {
      // Docker not available, use local status
    }

    res.json({
      success: true,
      data: project
    });
  } catch (error) {
    console.error('Error getting project status:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'Failed to get project status'
      }
    });
  }
});

// GET /api/projects/:id/video - Stream video file
app.get('/api/projects/:id/video', async (req, res) => {
  try {
    const projectId = req.params.id;
    const projectDir = path.join(projectsDir, projectId);
    const videoPath = path.join(projectDir, 'output.mp4');

    // Check if video exists
    try {
      await fs.access(videoPath);
    } catch {
      return res.status(404).json({
        success: false,
        error: {
          code: 'VIDEO_NOT_FOUND',
          message: 'Video file not found'
        }
      });
    }

    // Stream the video file
    res.setHeader('Content-Type', 'video/mp4');
    res.setHeader('Content-Disposition', `attachment; filename="${projectId}.mp4"`);

    const readStream = fsSync.createReadStream(videoPath);
    readStream.pipe(res);
  } catch (error) {
    console.error('Error streaming video:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'Failed to stream video'
      }
    });
  }
});

// GET /api/projects/video-creator - List all video creator projects
app.get('/api/projects/video-creator', async (req, res) => {
  try {
    await ensureProjectsDir();
    const files = await fs.readdir(projectsDir);
    const projectDirs = files.filter(f => {
      // Check if it's a directory with metadata.json
      const projectPath = path.join(projectsDir, f);
      return true; // We'll filter below
    });

    const projects: VideoCreatorProject[] = [];
    for (const dir of projectDirs) {
      try {
        const metadataPath = path.join(projectsDir, dir, 'metadata.json');
        await fs.access(metadataPath);
        const content = await fs.readFile(metadataPath, 'utf-8');
        const project = JSON.parse(content) as VideoCreatorProject;
        
        // Check if it has a video file (completed)
        try {
          await fs.access(path.join(projectsDir, dir, 'output.mp4'));
          project.status = GenerationStatus.COMPLETED;
        } catch {
          // Video doesn't exist yet
        }
        
        projects.push(project);
      } catch {
        // Not a video creator project, skip
      }
    }

    // Sort by createdAt descending
    projects.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    res.json({ success: true, data: projects });
  } catch (error) {
    console.error('Error listing video creator projects:', error);
    res.status(500).json({ success: false, error: 'Failed to list video creator projects' });
  }
});

// ==================== VIDEO MAKER PAGE API ====================

// Serve the maker web page
app.get('/maker', (req, res) => {
  res.sendFile(path.join(rootDir, 'public/maker/index.html'));
});

// Helper: extract the first string literal from a `staticFile("...")` call
function extractStaticFiles(source: string): string[] {
  const results: string[] = [];
  const regex = /staticFile\(\s*(["'`])([\s\S]*?)\1\s*\)/g;
  let match;
  while ((match = regex.exec(source)) !== null) {
    results.push(match[2]);
  }
  return results;
}

// POST /api/maker/parse - Parse a pasted .tsx composition into editable data
app.post('/api/maker/parse', (req, res) => {
  try {
    const { script } = req.body as { script?: string };

    if (!script || typeof script !== 'string' || script.trim().length === 0) {
      return res.status(400).json({ success: false, error: 'No script provided' });
    }

    // Extract slides: objects with `text` and `image` keys (in any order)
    const slides: { text: string; image: string }[] = [];
    const objectRegex = /\{[^{}]*?\}/g;
    let objMatch;
    while ((objMatch = objectRegex.exec(script)) !== null) {
      const block = objMatch[0];
      const textMatch = block.match(/text\s*:\s*(["'`])([\s\S]*?)\1/);
      const imageMatch = block.match(/image\s*:\s*(["'`])([\s\S]*?)\1/);
      if (textMatch && imageMatch) {
        slides.push({ text: textMatch[2], image: imageMatch[2] });
      }
    }

    // Detect audio file from staticFile() calls
    const staticRefs = extractStaticFiles(script);
    const audio =
      staticRefs.find((s) => /\.(mp3|opus|wav|m4a|aac|ogg)$/i.test(s)) || null;

    // Detect a logo: an image referenced via staticFile() that is NOT one of the slides
    const slideImages = new Set(slides.map((s) => s.image));
    const logo =
      staticRefs.find(
        (s) => /\.(png|jpe?g|webp)$/i.test(s) && !slideImages.has(s),
      ) || null;

    res.json({
      success: true,
      data: {
        slides,
        audio,
        logo,
        // Defaults matching the PsilocybeAnuncio layout; editable in the UI
        fps: 30,
        width: 1080,
        height: 1920,
        introDuration: 3,
        outroDuration: 3,
        slideDuration: 3,
        introTitle: 'Tu título de intro',
        introSubtitle: 'Subtítulo de la intro',
        outroTitle: '¡Llamada a la acción!',
        outroSubtitle: 'Link en bio',
      },
    });
  } catch (error) {
    console.error('Error parsing script:', error);
    res.status(500).json({ success: false, error: 'Failed to parse script' });
  }
});

// POST /api/maker/render - Render the project with Remotion using props
app.post('/api/maker/render', async (req, res) => {
  try {
    const props = req.body as Record<string, unknown>;

    if (!props || !Array.isArray((props as any).slides)) {
      return res
        .status(400)
        .json({ success: false, error: 'Invalid props: slides array required' });
    }

    // Write props to a temp file for the Remotion CLI
    const rendersDir = path.join(rootDir, 'public/renders');
    await fs.mkdir(rendersDir, { recursive: true });

    const renderId = uuidv4();
    const propsPath = path.join(rendersDir, `${renderId}.props.json`);
    const outputPath = path.join(rendersDir, `${renderId}.mp4`);
    await fs.writeFile(propsPath, JSON.stringify(props));

    // Run: npx remotion render WebMakerVideo <output> --props=<file>
    const args = [
      'remotion',
      'render',
      'WebMakerVideo',
      outputPath,
      `--props=${propsPath}`,
    ];

    const child = spawn('npx', args, {
      cwd: rootDir,
      shell: true,
    });

    let stderr = '';
    child.stderr.on('data', (d) => {
      stderr += d.toString();
      process.stderr.write(d);
    });
    child.stdout.on('data', (d) => {
      process.stdout.write(d);
    });

    child.on('error', (err) => {
      console.error('Failed to start render process:', err);
      if (!res.headersSent) {
        res.status(500).json({ success: false, error: String(err) });
      }
    });

    child.on('close', async (code) => {
      // Clean up the temporary props file
      await fs.unlink(propsPath).catch(() => {});

      if (code === 0) {
        res.json({
          success: true,
          data: { url: `/public/renders/${renderId}.mp4` },
        });
      } else {
        res.status(500).json({
          success: false,
          error: `Render failed (exit code ${code})`,
          details: stderr.slice(-2000),
        });
      }
    });
  } catch (error) {
    console.error('Error rendering video:', error);
    if (!res.headersSent) {
      res.status(500).json({ success: false, error: 'Failed to render video' });
    }
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Video Editor API server running on http://localhost:${PORT}`);
  console.log(`API endpoints:`);
  console.log(`  GET    /api/projects`);
  console.log(`  GET    /api/projects/:id`);
  console.log(`  POST   /api/projects`);
  console.log(`  PUT    /api/projects/:id`);
  console.log(`  DELETE /api/projects/:id`);
  console.log(`  POST   /api/projects/generate`);
  console.log(`  GET    /api/projects/:id/status`);
  console.log(`  GET    /api/projects/:id/video`);
  console.log(`  GET    /api/projects/video-creator`);
  console.log(`  GET    /api/images`);
  console.log(`  POST   /api/images/upload`);
  console.log(`  GET    /api/images/download`);
  console.log(`  GET    /api/compositions`);
  console.log(`  POST   /api/compositions/generate`);
  console.log(`  GET    /maker                 <- Video Maker web page`);
  console.log(`  POST   /api/maker/parse`);
  console.log(`  POST   /api/maker/render`);
});
