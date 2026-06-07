# Video Creator Interface - Implementation Tasks

## Implementation Plan

This document contains the step-by-step tasks for implementing the Video Creator Interface. Each task is designed to be completed incrementally, building upon previous work.

---

## Tasks

### 1. Docker Container Setup

- [ ] **1.1 Create Docker Container Directory Structure**
  - Create `cline-api-container/` directory
  - Create `Dockerfile` for Node.js 20 with Cline CLI and Mimo v2 configuration
  - Requirements: 1.4, 5.1, 6.2

- [ ] **1.2 Create Docker package.json**
  - Create `cline-api-container/package.json` with Express dependency
  - Requirements: 1.4

- [ ] **1.3 Create Docker Server (server.js)**
  - Create `cline-api-container/server.js` with:
    - POST /generate endpoint to receive project data
    - GET /status/:projectId endpoint for status tracking
    - Cline CLI execution with skill_videoInstagram.md
  - Requirements: 1.4, 5.1, 6.1, 6.2, 6.3

- [ ] **1.4 Build and Test Docker Container**
  - Build Docker image with `docker build -t cline-video-creator .`
  - Test container runs correctly
  - Requirements: 1.4

### 2. Backend API Extensions

- [ ] **2.1 Add Project Generation Types**
  - Add `GenerationStatus` enum to `server/index.ts`
  - Add `ProjectMetadata` interface
  - Requirements: 6.2, 7.4

- [ ] **2.2 Create POST /api/projects/generate Endpoint**
  - Add multer configuration for handling image uploads
  - Create project directory structure in `projects/{projectId}/`
  - Save images to `projects/{projectId}/images/`
  - Save project metadata to `projects/{projectId}/metadata.json`
  - Forward request to Docker container
  - Requirements: 3.1, 5.1, 7.3, 7.4

- [ ] **2.3 Create GET /api/projects/:id/status Endpoint**
  - Return current generation status from project metadata
  - Requirements: 6.1, 6.2, 6.3

- [ ] **2.4 Create GET /api/projects/:id/video Endpoint**
  - Stream video file from `projects/{projectId}/output.mp4`
  - Set proper Content-Type header
  - Requirements: 7.1, 7.2, 7.3

- [ ] **2.5 Add Error Handling Middleware**
  - Add error handling for validation, upload, and generation errors
  - Requirements: 9.1, 9.2, 9.3

### 3. Web Interface - CreateProject Page

- [ ] **3.1 Create CreateProject Page Structure**
  - Create `src/editor/create-project/` directory
  - Create `CreateProject.tsx` with basic form structure
  - Add form state management with useState
  - Requirements: 1.1, 1.2, 1.3, 1.4

- [ ] **3.2 Implement Prompt Input Field**
  - Add textarea for prompt input
  - Add character count display (10-500 chars)
  - Add validation logic
  - Add placeholder with example prompts
  - Requirements: 2.1, 2.2, 2.3, 2.4

- [ ] **3.3 Implement Script Input Field**
  - Add textarea for script input
  - Add character count display (50-2000 chars)
  - Add validation logic
  - Add guidance text
  - Requirements: 4.1, 4.2, 4.3, 4.4

- [ ] **3.4 Create ImageUploader Component**
  - Create `src/editor/create-project/ImageUploader.tsx`
  - Implement drag-and-drop zone
  - Add file browser button
  - Add file type validation (JPG, PNG, GIF, WEBP)
  - Add file size validation (max 10MB)
  - Requirements: 3.1, 3.2, 3.3, 3.4, 3.5

- [ ] **3.5 Add Image Preview and Management**
  - Display thumbnails of uploaded images
  - Add remove button for each image
  - Display total image count
  - Enforce max 20 images limit
  - Requirements: 3.6, 3.7, 3.8

- [ ] **3.6 Implement Form Submission**
  - Add submit handler for "Create Video" button
  - Add loading state during submission
  - Prevent multiple submissions
  - Display success/error messages
  - Requirements: 5.1, 5.2, 5.3, 5.4, 5.5

### 4. Web Interface - Project Status

- [ ] **4.1 Create ProjectStatus Component**
  - Create `src/editor/create-project/ProjectStatus.tsx`
  - Add status display with different states
  - Requirements: 6.1, 6.2

- [ ] **4.2 Add Progress Indicator**
  - Add progress bar component
  - Update progress based on status
  - Requirements: 6.3

- [ ] **4.3 Implement Status Polling**
  - Add auto-refresh every 5 seconds
  - Add manual refresh button
  - Handle polling cleanup on unmount
  - Requirements: 6.4

- [ ] **4.4 Add Video Preview and Download**
  - Display video player when status is "completed"
  - Add download button
  - Handle video URL from API
  - Requirements: 7.1, 7.2

### 5. Styling and Integration

- [ ] **5.1 Add CSS Styles**
  - Create `src/editor/create-project/styles.css`
  - Style form elements consistently with existing editor
  - Add responsive design
  - Requirements: 10.1, 10.2, 10.4

- [ ] **5.2 Add Navigation Integration**
  - Add route for create-project page in editor
  - Add navigation link from main editor page
  - Requirements: 8.3

- [ ] **5.3 Add Visual Feedback**
  - Add loading spinners
  - Add success/error toast notifications
  - Add hover states for interactive elements
  - Requirements: 10.3

### 6. Testing and Polish

- [ ] **6.1 Test Form Validation**
  - Test prompt validation (min/max chars)
  - Test script validation (min/max chars)
  - Test image validation (type, size, count)
  - Requirements: 1.2, 2.2, 3.2, 3.3, 4.2

- [ ] **6.2 Test API Integration**
  - Test project creation flow
  - Test status polling
  - Test video download
  - Requirements: 5.1, 6.1, 7.1, 7.2

- [ ] **6.3 Test Docker Integration**
  - Test communication with Docker container
  - Test error handling for container failures
  - Requirements: 5.5, 9.1

- [ ] **6.4 Cross-Browser Testing**
  - Test in Chrome, Firefox, Safari
  - Test responsive design on mobile
  - Requirements: 10.2

---

## Task Dependencies

```
1. Docker Container Setup
    ├── 1.1 Create directory structure
    ├── 1.2 Create package.json
    ├── 1.3 Create server.js
    └── 1.4 Build and test

2. Backend API Extensions
    ├── 2.1 Add types (depends on: none)
    ├── 2.2 POST /generate (depends on: 2.1)
    ├── 2.3 GET /status (depends on: 2.1)
    ├── 2.4 GET /video (depends on: 2.1)
    └── 2.5 Error handling (depends on: 2.2, 2.3, 2.4)

3. Web Interface - CreateProject
    ├── 3.1 Page structure (depends on: none)
    ├── 3.2 Prompt input (depends on: 3.1)
    ├── 3.3 Script input (depends on: 3.1)
    ├── 3.4 ImageUploader component (depends on: 3.1)
    ├── 3.5 Image preview (depends on: 3.4)
    └── 3.6 Form submission (depends on: 3.2, 3.3, 3.5)

4. Web Interface - ProjectStatus
    ├── 4.1 Status component (depends on: none)
    ├── 4.2 Progress indicator (depends on: 4.1)
    ├── 4.3 Status polling (depends on: 4.1, requires: 2.3)
    └── 4.4 Video preview (depends on: 4.1, requires: 2.4)

5. Styling and Integration
    ├── 5.1 CSS styles (depends on: 3.x, 4.x)
    ├── 5.2 Navigation (depends on: 3.1)
    └── 5.3 Visual feedback (depends on: 3.6, 4.x)

6. Testing and Polish
    └── All testing tasks (depends on: 2.x, 3.x, 4.x, 5.x)
```

---

## Implementation Order

1. **Phase 1**: Docker Container Setup (1.1 → 1.4)
2. **Phase 2**: Backend API (2.1 → 2.5)
3. **Phase 3**: Web Interface CreateProject (3.1 → 3.6)
4. **Phase 4**: Web Interface ProjectStatus (4.1 → 4.4)
5. **Phase 5**: Styling and Integration (5.1 → 5.3)
6. **Phase 6**: Testing (6.1 → 6.4)

---

## Notes for Implementation

- All file paths are relative to the project root (`c:\Users\Carlos\Documents\proyectos\VideoMaker1`)
- Use TypeScript for all new code
- Follow existing code style and patterns from `src/editor/`
- Use the existing Express server as the base for API extensions
- Docker container should be configured with Mimo v2 as the AI provider
- The `skill_videoInstagram.md` file should be accessible to the Docker container