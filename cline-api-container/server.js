/**
 * Cline Video Creator API Server
 * 
 * This server runs inside a Docker container and handles video generation
 * using Cline CLI with Mimo v2 AI model and the skill_videoInstagram.md skill.
 */

const express = require('express');
const cors = require('cors');
const { exec, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Store for project statuses (in production, use a database)
const projectStatuses = new Map();

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'Cline Video Creator API',
    version: '1.0.0',
    endpoints: {
      generate: 'POST /generate',
      status: 'GET /status/:projectId',
      health: 'GET /health'
    }
  });
});

/**
 * POST /generate
 * 
 * Starts video generation using Cline CLI with skill_videoInstagram.md
 * 
 * Request body:
 * - projectId: string - Unique project identifier
 * - prompt: string - Video topic description
 * - script: string - Video script/narration
 * - images: string[] - Array of image paths (relative to workspace)
 * - title: string - Video title for intro
 * - subtitle: string - Video subtitle for intro
 * - outroText: string - Outro call-to-action text
 */
app.post('/generate', async (req, res) => {
  const {
    projectId,
    prompt,
    script,
    images,
    title,
    subtitle,
    outroText
  } = req.body;

  // Validate required fields
  if (!projectId || !prompt || !script || !images || images.length === 0) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Missing required fields: projectId, prompt, script, images'
      }
    });
  }

  // Initialize project status
  projectStatuses.set(projectId, {
    projectId,
    status: 'processing',
    progress: 10,
    message: 'Initializing video generation...',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  });

  res.json({
    success: true,
    projectId,
    status: 'processing',
    message: 'Video generation started'
  });

  // Execute video generation in background
  generateVideo(projectId, prompt, script, images, title, subtitle, outroText)
    .catch(error => {
      console.error('Video generation error:', error);
      projectStatuses.set(projectId, {
        ...projectStatuses.get(projectId),
        status: 'failed',
        progress: 0,
        message: 'Video generation failed',
        error: error.message,
        updatedAt: new Date().toISOString()
      });
    });
});

/**
 * GET /status/:projectId
 * 
 * Returns the current status of video generation
 */
app.get('/status/:projectId', (req, res) => {
  const { projectId } = req.params;
  const status = projectStatuses.get(projectId);

  if (!status) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: `Project '${projectId}' not found`
      }
    });
  }

  res.json({
    success: true,
    data: status
  });
});

/**
 * GET /video/:projectId
 * 
 * Streams the generated video file
 */
app.get('/video/:projectId', (req, res) => {
  const { projectId } = req.params;
  const status = projectStatuses.get(projectId);

  if (!status) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: `Project '${projectId}' not found`
      }
    });
  }

  if (status.status !== 'completed') {
    return res.status(400).json({
      success: false,
      error: {
        code: 'NOT_READY',
        message: `Video is not ready yet. Current status: ${status.status}`
      }
    });
  }

  if (!status.videoPath || !fs.existsSync(status.videoPath)) {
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
  
  const fileStream = fs.createReadStream(status.videoPath);
  fileStream.pipe(res);
});

/**
 * Generate video using Cline CLI
 * 
 * This function executes Cline CLI with the skill_videoInstagram.md skill
 * to create an Instagram-style vertical video.
 */
async function generateVideo(projectId, prompt, script, images, title, subtitle, outroText) {
  const workspaceDir = process.env.WORKSPACE_DIR || '/workspace';
  const skillPath = path.join(workspaceDir, 'docs', 'skills', 'skill_videoInstagram.md');
  const outputDir = path.join(workspaceDir, 'projects', projectId);
  const outputPath = path.join(outputDir, 'output.mp4');

  // Update status
  updateStatus(projectId, {
    status: 'processing',
    progress: 20,
    message: 'Reading skill documentation...'
  });

  // Check if skill file exists
  if (!fs.existsSync(skillPath)) {
    throw new Error(`Skill file not found: ${skillPath}`);
  }

  // Read the skill documentation
  const skillContent = fs.readFileSync(skillPath, 'utf-8');

  // Update status
  updateStatus(projectId, {
    status: 'processing',
    progress: 30,
    message: 'Analyzing content with Mimo v2...'
  });

  // Create the Cline prompt
  const clinePrompt = createClinePrompt(prompt, script, images, title, subtitle, outroText, skillContent, outputDir);

  // Write the prompt to a temporary file
  const promptFile = path.join(outputDir, 'prompt.txt');
  fs.writeFileSync(promptFile, clinePrompt);

  // Execute Cline CLI
  await runCline(projectId, promptFile, workspaceDir);

  // Update status to rendering
  updateStatus(projectId, {
    status: 'rendering',
    progress: 80,
    message: 'Rendering video with Remotion...'
  });

  // Render the video with Remotion
  await renderWithRemotion(projectId, workspaceDir, outputPath);

  // Check if video was created
  if (fs.existsSync(outputPath)) {
    updateStatus(projectId, {
      status: 'completed',
      progress: 100,
      message: 'Video generation completed!',
      videoPath: outputPath,
      videoUrl: `/api/projects/${projectId}/video`,
      updatedAt: new Date().toISOString()
    });
  } else {
    throw new Error('Video file was not created');
  }
}

/**
 * Create the prompt for Cline CLI
 */
function createClinePrompt(prompt, script, images, title, subtitle, outroText, skillContent, outputDir) {
  return `Based on the skill_videoInstagram.md specifications, create an Instagram vertical video (9:16) with the following:

PROJECT DETAILS:
- Topic: ${prompt}
- Script: ${script}
- Images: ${images.join(', ')}
- Title: ${title || 'Generated Video'}
- Subtitle: ${subtitle || 'Created with VideoMaker'}
- Outro: ${outroText || '¡Gracias por ver!'}

REQUIREMENTS:
1. Create a new Remotion composition following skill_videoInstagram.md
2. Video format: 1080x1920 (vertical), 30fps, 90 seconds total
3. Structure: Intro (3s) + Content (84s) + Outro (3s)
4. Generate 15 captions from the script (max 10 words each)
5. Associate each caption with an image
6. Apply the visual styles from skill_videoInstagram.md:
   - Blurred background (opacity 0.4, blur 20px)
   - Main image with zoom animation (scale 1.0 to 1.1)
   - Caption text with text-shadow for readability
   - Logo in bottom-right corner (circular, 180x180px)
7. Output the composition to: ${outputDir}/composition.tsx
8. The final video should be rendered to: ${outputDir}/output.mp4

Follow all the technical specifications from skill_videoInstagram.md including:
- Transition logic using contentFrame (not frame)
- Audio fade in/out
- Image opacity and zoom animations
- Caption fade timing

Generate the complete TSX code for the composition.`;
}

/**
 * Run Cline CLI with the given prompt
 */
function runCline(projectId, promptFile, workspaceDir) {
  return new Promise((resolve, reject) => {
    updateStatus(projectId, {
      status: 'processing',
      progress: 40,
      message: 'Executing Cline CLI with Mimo v2...'
    });

    // Get AI configuration from environment variables
    const aiProvider = process.env.AI_PROVIDER || 'mimo';
    const aiModel = process.env.AI_MODEL || 'mimo-v2';

    // Command to run Cline CLI
    // -y flag for headless mode (auto-approve)
    const command = `cline -y --provider ${aiProvider} --model ${aiModel} --prompt-file "${promptFile}"`;

    console.log(`Executing: ${command}`);

    const cline = exec(command, {
      cwd: workspaceDir,
      maxBuffer: 50 * 1024 * 1024, // 50MB buffer
      env: { ...process.env }
    });

    cline.stdout.on('data', (data) => {
      console.log(`Cline stdout: ${data}`);
      updateStatus(projectId, {
        status: 'processing',
        progress: 50,
        message: 'Processing with AI...',
        log: data.toString().slice(-200)
      });
    });

    cline.stderr.on('data', (data) => {
      console.error(`Cline stderr: ${data}`);
    });

    cline.on('close', (code) => {
      if (code === 0) {
        console.log('Cline completed successfully');
        resolve();
      } else {
        reject(new Error(`Cline exited with code ${code}`));
      }
    });

    cline.on('error', (error) => {
      reject(error);
    });
  });
}

/**
 * Render video with Remotion
 */
function renderWithRemotion(projectId, workspaceDir, outputPath) {
  return new Promise((resolve, reject) => {
    updateStatus(projectId, {
      status: 'rendering',
      progress: 85,
      message: 'Starting Remotion render...'
    });

    // Ensure output directory exists
    const outputDir = path.dirname(outputPath);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // Remotion render command
    const compositionName = `${projectId}-composition`;
    const command = `npx remotion render ${compositionName} mp4 "${outputPath}" --fps 30 --dimensions 1080x1920`;

    console.log(`Rendering: ${command}`);

    const render = exec(command, {
      cwd: workspaceDir,
      maxBuffer: 50 * 1024 * 1024,
      env: { ...process.env }
    });

    render.stdout.on('data', (data) => {
      console.log(`Remotion stdout: ${data}`);
    });

    render.stderr.on('data', (data) => {
      console.error(`Remotion stderr: ${data}`);
    });

    render.on('close', (code) => {
      if (code === 0) {
        console.log('Remotion render completed');
        resolve();
      } else {
        reject(new Error(`Remotion render exited with code ${code}`));
      }
    });

    render.on('error', (error) => {
      reject(error);
    });
  });
}

/**
 * Update project status
 */
function updateStatus(projectId, updates) {
  const current = projectStatuses.get(projectId);
  if (current) {
    projectStatuses.set(projectId, {
      ...current,
      ...updates,
      updatedAt: new Date().toISOString()
    });
  }
}

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Cline Video Creator API running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`Generate endpoint: POST http://localhost:${PORT}/generate`);
  console.log(`Status endpoint: GET http://localhost:${PORT}/status/:projectId`);
});