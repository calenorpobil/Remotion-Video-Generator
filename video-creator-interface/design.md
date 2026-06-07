# Video Creator Interface - Design Document

## Overview

This document describes the technical architecture and design for the Video Creator Interface, which allows users to create Instagram-style vertical videos (9:16) by providing a prompt, images, and script. The system uses a Docker container with Cline CLI and Mimo v2 AI model to generate videos following the `skill_videoInstagram.md` specifications.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              Web Interface                                   │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐             │
│  │  CreateProject  │  │   ImageUploader │  │  ProjectStatus  │             │
│  │     .tsx        │  │      .tsx       │  │      .tsx       │             │
│  └────────┬────────┘  └────────┬────────┘  └────────┬────────┘             │
│           │                    │                    │                       │
│           └────────────────────┼────────────────────┘                       │
│                                │                                            │
└────────────────────────────────┼────────────────────────────────────────────┘
                                 │ API Calls
┌────────────────────────────────┼────────────────────────────────────────────┐
│                                ▼                                            │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                    Express Server (server/index.ts)                  │   │
│  │  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐     │   │
│  │  │ POST /api/      │  │ GET /api/       │  │ GET /api/       │     │   │
│  │  │ projects/       │  │ projects/:id/   │  │ projects/:id/   │     │   │
│  │  │ generate        │  │ status          │  │ video           │     │   │
│  │  └────────┬────────┘  └────────┬────────┘  └────────┬────────┘     │   │
│  │           │                    │                    │               │   │
│  │           └────────────────────┼────────────────────┘               │   │
│  │                                │                                    │   │
│  └────────────────────────────────┼────────────────────────────────────┘   │
│                                   │                                        │
│                                   │ HTTP POST /generate                    │
└───────────────────────────────────┼────────────────────────────────────────┘
                                    │
┌───────────────────────────────────┼────────────────────────────────────────┐
│                                   ▼                                        │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                   Docker Container (cline-api-container)             │   │
│  │  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐     │   │
│  │  │   Express       │  │   Cline CLI     │  │   Remotion      │     │   │
│  │  │   Server        │──│   (Mimo v2)     │──│   Renderer      │     │   │
│  │  │   (port 3000)   │  │                 │  │                 │     │   │
│  │  └─────────────────┘  └─────────────────┘  └─────────────────┘     │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Components and Interfaces

### 1. Web Interface Components

#### CreateProject.tsx
Main page component for creating new video projects.

```typescript
interface CreateProjectProps {
  onSubmit: (data: ProjectData) => Promise<void>;
}

interface ProjectData {
  prompt: string;
  script: string;
  images: File[];
}

interface FormState {
  prompt: string;
  script: string;
  images: File[];
  isSubmitting: boolean;
  errors: FormErrors;
}

interface FormErrors {
  prompt?: string;
  script?: string;
  images?: string;
}
```

**Key Features:**
- Form with validation for prompt (10-500 chars) and script (50-2000 chars)
- Image upload with drag-and-drop
- Submit button with loading state
- Error display

#### ImageUploader.tsx
Component for handling image uploads.

```typescript
interface ImageUploaderProps {
  images: File[];
  onImagesChange: (images: File[]) => void;
  maxImages?: number;
  maxSizeMB?: number;
}

interface ImagePreview {
  file: File;
  previewUrl: string;
  id: string;
}
```

**Key Features:**
- Drag-and-drop zone
- File browser button
- Thumbnail previews
- Remove image button
- Validation for file type and size

#### ProjectStatus.tsx
Component for displaying project generation status.

```typescript
interface ProjectStatusProps {
  projectId: string;
  onComplete: (videoUrl: string) => void;
}

enum GenerationStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  RENDERING = 'rendering',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

interface StatusResponse {
  status: GenerationStatus;
  progress: number;
  message: string;
  videoUrl?: string;
  error?: string;
}
```

**Key Features:**
- Status indicator with progress bar
- Auto-refresh every 5 seconds
- Manual refresh button
- Video preview when completed
- Download button

### 2. Backend API Endpoints

#### POST /api/projects/generate
Creates a new video project and triggers generation.

**Request:**
```typescript
interface GenerateRequest {
  prompt: string;
  script: string;
}

// Images sent as multipart/form-data
```

**Response:**
```typescript
interface GenerateResponse {
  success: boolean;
  data: {
    projectId: string;
    status: string;
    message: string;
  };
}
```

**Flow:**
1. Receive prompt, script, and images
2. Create project directory in `projects/{projectId}/`
3. Save images to `projects/{projectId}/images/`
4. Save project metadata to `projects/{projectId}/metadata.json`
5. Forward request to Docker container
6. Return project ID

#### GET /api/projects/:id/status
Returns the current status of video generation.

**Response:**
```typescript
interface StatusResponse {
  success: boolean;
  data: {
    projectId: string;
    status: GenerationStatus;
    progress: number;
    message: string;
    videoUrl?: string;
    error?: string;
  };
}
```

#### GET /api/projects/:id/video
Streams the rendered video file.

**Response:**
- Content-Type: video/mp4
- Video file stream

### 3. Docker Container

#### Dockerfile
```dockerfile
FROM node:20-slim

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Install Cline CLI globally
RUN npm install -g cline

# Install Remotion CLI
RUN npm install -g @remotion/cli

# Install FFmpeg for video rendering
RUN apt-get update && apt-get install -y ffmpeg

# Copy application code
COPY . .

# Configure Cline with Mimo v2
ARG AI_PROVIDER=mimo
ARG AI_API_KEY
ARG AI_MODEL=mimo-v2
RUN cline auth -p ${AI_PROVIDER} -k ${AI_API_KEY} -m ${AI_MODEL}

EXPOSE 3000

CMD ["node", "server.js"]
```

#### server.js (Docker Container)
```javascript
const express = require('express');
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.json());

// Store for project statuses
const projectStatuses = new Map();

// POST /generate - Start video generation
app.post('/generate', async (req, res) => {
  const { projectId, prompt, script, imagePaths } = req.body;
  
  // Initialize status
  projectStatuses.set(projectId, {
    status: 'processing',
    progress: 0,
    message: 'Analyzing content and generating video...'
  });
  
  // Execute Cline CLI with skill_videoInstagram
  const clineCommand = `cline -y "Create an Instagram video using skill_videoInstagram.md with:
    - Prompt: ${prompt}
    - Script: ${script}
    - Images: ${imagePaths.join(', ')}
    - Output to projects/${projectId}/output.mp4"`;
  
  exec(clineCommand, { cwd: '/workspace' }, (error, stdout, stderr) => {
    if (error) {
      projectStatuses.set(projectId, {
        status: 'failed',
        progress: 0,
        message: 'Generation failed',
        error: stderr || error.message
      });
      return;
    }
    
    // Update status to rendering
    projectStatuses.set(projectId, {
      status: 'rendering',
      progress: 80,
      message: 'Rendering video...'
    });
    
    // Render with Remotion
    const renderCommand = `npx remotion render ${projectId}-composition output.mp4`;
    exec(renderCommand, { cwd: '/workspace' }, (renderError) => {
      if (renderError) {
        projectStatuses.set(projectId, {
          status: 'failed',
          progress: 0,
          message: 'Rendering failed',
          error: renderError.message
        });
        return;
      }
      
      // Mark as completed
      projectStatuses.set(projectId, {
        status: 'completed',
        progress: 100,
        message: 'Video ready!',
        videoUrl: `/projects/${projectId}/output.mp4`
      });
    });
  });
  
  res.json({
    success: true,
    projectId,
    status: 'processing'
  });
});

// GET /status/:projectId - Get generation status
app.get('/status/:projectId', (req, res) => {
  const { projectId } = req.params;
  const status = projectStatuses.get(projectId);
  
  if (!status) {
    return res.status(404).json({
      success: false,
      error: 'Project not found'
    });
  }
  
  res.json({
    success: true,
    data: status
  });
});

app.listen(PORT, () => {
  console.log(`Cline API Container running on port ${PORT}`);
});
```

---

## Data Models

### Project Metadata
```typescript
interface ProjectMetadata {
  id: string;
  prompt: string;
  script: string;
  images: string[]; // Relative paths
  status: GenerationStatus;
  createdAt: string;
  updatedAt: string;
  videoPath?: string;
  error?: string;
}
```

### Generation Status
```typescript
enum GenerationStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  RENDERING = 'rendering',
  COMPLETED = 'completed',
  FAILED = 'failed',
}
```

---

## Error Handling

### Client-Side Validation
- Prompt: 10-500 characters
- Script: 50-2000 characters
- Images: 1-20 files, max 10MB each, valid formats (JPG, PNG, GIF, WEBP)

### Server-Side Error Responses
```typescript
interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: string;
  };
}
```

### Error Codes
- `VALIDATION_ERROR`: Invalid input data
- `UPLOAD_ERROR`: Failed to upload files
- `GENERATION_ERROR`: Video generation failed
- `RENDER_ERROR`: Video rendering failed
- `DOCKER_ERROR`: Docker container communication failed

---

## Testing Strategy

### Unit Tests
- Form validation logic
- Image upload validation
- Status polling logic

### Integration Tests
- API endpoint responses
- Docker container communication
- File upload and storage

### End-to-End Tests
- Complete video creation flow
- Status tracking
- Video download

---

## File Structure

```
VideoMaker1/
├── video-creator-interface/
│   ├── requirements.md
│   ├── design.md
│   └── tasks.md
├── cline-api-container/
│   ├── Dockerfile
│   ├── package.json
│   └── server.js
├── src/
│   ├── editor/
│   │   └── create-project/
│   │       ├── CreateProject.tsx
│   │       ├── ImageUploader.tsx
│   │       ├── ProjectStatus.tsx
│   │       └── index.tsx
│   │       └── styles.css
├── server/
│   └── index.ts (modified)
└── projects/
    └── {projectId}/
        ├── images/
        ├── metadata.json
        └── output.mp4
```

---

## Design Decisions

1. **Docker Container on Same Machine**: Simplifies deployment and network configuration
2. **Express Server as Gateway**: Centralizes API and file management
3. **Polling for Status**: Simple implementation, no WebSocket complexity needed
4. **Project-Based Storage**: Each video has its own directory for organization
5. **Multipart Form Upload**: Standard approach for file uploads