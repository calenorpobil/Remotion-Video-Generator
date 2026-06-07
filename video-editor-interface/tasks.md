# Video Editor Web Interface - Implementation Tasks

## Overview

This document outlines the implementation tasks for the Video Editor Web Interface. Tasks are organized in incremental steps, building on each other to create a fully functional editor.

---

## Tasks

- [x] **1. Set up project dependencies and basic structure**
  - Install required dependencies: zustand, @dnd-kit/core, @dnd-kit/sortable, @dnd-kit/utilities, express, cors
  - Create `src/editor/` folder structure
  - Create TypeScript interfaces in `src/editor/types/index.ts`
  - References: Design document - Technology Stack, File Structure

- [x] **1.1. Create core TypeScript interfaces**
  - Create Slide interface with id, type, duration, text, subtitle, image
  - Create VideoProject interface with id, name, compositionId, dimensions, slides, audio, logo
  - Create EditorState interface for global state
  - Export all interfaces from types/index.ts
  - References: Requirements 1-10, Design - Key Interfaces

- [x] **1.2. Set up Zustand store**
  - Create `src/editor/store/editorStore.ts`
  - Define state: currentProject, selectedSlideId, isPlaying, currentFrame, hasUnsavedChanges
  - Define actions: setProject, selectSlide, updateSlide, addSlide, deleteSlide, reorderSlides
  - References: Requirements 1.1-1.5, 9.1-9.4

- [x] **2. Create Express backend server**
  - Create `server/` folder for backend code
  - Create `server/index.ts` with Express app
  - Configure CORS for development
  - Add scripts to package.json for running server
  - References: Design - API Endpoints

- [x] **2.1. Implement project API endpoints**
  - GET `/api/projects` - List all projects
  - GET `/api/projects/:id` - Get project by ID
  - POST `/api/projects` - Create new project
  - PUT `/api/projects/:id` - Update project
  - DELETE `/api/projects/:id` - Delete project
  - Store projects as JSON files in `projects/` folder
  - References: Requirements 9.1-9.4, Design - API Endpoints

- [x] **2.2. Implement image API endpoints**
  - GET `/api/images` - List all images in public/images (recursive)
  - POST `/api/images/upload` - Handle image upload with multer
  - GET `/api/images/download/:filename` - Download image
  - Support nested folder structure in public/images
  - References: Requirements 5.1-5.6

- [x] **2.3. Implement composition API endpoints**
  - GET `/api/compositions` - Parse and list compositions from src/Root.tsx
  - POST `/api/compositions/generate` - Generate TSX file from project data
  - References: Requirements 10.1-10.4

- [ ] **3. Create common UI components**
  - Create `src/editor/components/common/Button.tsx`
  - Create `src/editor/components/common/Input.tsx`
  - Create `src/editor/components/common/Dialog.tsx`
  - Create `src/editor/components/common/Toast.tsx`
  - Style with Tailwind CSS
  - References: Design - Component Specifications

- [ ] **4. Create Sidebar components**
  - Create `src/editor/components/Sidebar/Sidebar.tsx` container
  - Create `src/editor/components/Sidebar/SlideList.tsx` for slide list
  - Create `src/editor/components/Sidebar/SlideThumbnail.tsx` for individual slides
  - Create `src/editor/components/Sidebar/AddSlideButton.tsx`
  - References: Requirements 1.1-1.5, 6.1-6.6, 7.1-7.7

- [ ] **4.1. Implement SlideThumbnail component**
  - Display slide number badge
  - Show image thumbnail (100x60px)
  - Show slide type indicator (I/C/O)
  - Show duration badge
  - Add delete button for content slides
  - Handle selection click
  - References: Requirements 1.2-1.5, 7.5-7.7

- [ ] **4.2. Implement drag-and-drop slide reordering**
  - Integrate @dnd-kit/sortable in SlideList
  - Implement drag handlers
  - Constrain Intro to first position
  - Constrain Outro to last position
  - Update order after drop
  - References: Requirements 6.1-6.6

- [ ] **4.3. Implement Add Slide functionality**
  - Add button click handler
  - Create new slide with default values
  - Insert before Outro slide
  - Select new slide automatically
  - References: Requirements 7.1-7.4

- [ ] **5. Create Properties Panel components**
  - Create `src/editor/components/Properties/PropertiesPanel.tsx` container
  - Create `src/editor/components/Properties/SlideTypeSelector.tsx`
  - Create `src/editor/components/Properties/DurationEditor.tsx`
  - Create `src/editor/components/Properties/TextEditor.tsx`
  - References: Requirements 2.1-2.5, 3.1-3.5, 4.1-4.5

- [ ] **5.1. Implement SlideTypeSelector component**
  - Dropdown with Intro, Content, Outro options
  - Disable options if Intro/Outro already exist
  - Update slide type on selection
  - Auto-position Intro first and Outro last
  - References: Requirements 4.1-4.5

- [ ] **5.2. Implement DurationEditor component**
  - Number input for duration in seconds
  - Slider control (0.5s - 30s range)
  - Validation for minimum 0.5 seconds
  - Update total video duration display
  - References: Requirements 2.1-2.5

- [ ] **5.3. Implement TextEditor component**
  - Textarea for slide text
  - Multi-line support
  - Character/word count display
  - Real-time update to store
  - Show subtitle field for intro/outro slides
  - References: Requirements 3.1-3.5

- [ ] **6. Create Image Manager components**
  - Create `src/editor/components/Properties/ImageManager.tsx` container
  - Create `src/editor/components/Properties/ImagePicker.tsx`
  - Create `src/editor/components/Properties/ImagePreview.tsx`
  - References: Requirements 5.1-5.6

- [ ] **6.1. Implement ImagePicker component**
  - Grid display of available images
  - Thumbnail previews
  - Click to select image
  - Search/filter by filename
  - Show nested folder structure
  - References: Requirements 5.2-5.3

- [ ] **6.2. Implement image upload functionality**
  - Drag-and-drop zone
  - File browser input
  - Accept JPG, PNG, GIF, WEBP formats
  - Upload to public/images folder
  - Show upload progress
  - References: Requirements 5.4.1-5.4.4

- [ ] **6.3. Implement image download functionality**
  - Download button for current image
  - Trigger browser download
  - Maintain original quality
  - References: Requirements 5.5.1-5.5.2

- [ ] **7. Create Preview Panel components**
  - Create `src/editor/components/Preview/PreviewPanel.tsx`
  - Create `src/editor/components/Preview/PlaybackControls.tsx`
  - References: Requirements 8.1-8.4

- [ ] **7.1. Integrate Remotion Player**
  - Embed Player component from @remotion/player
  - Configure with project dimensions
  - Pass slides data to composition
  - Sync with selected slide
  - References: Requirements 8.1-8.2

- [ ] **7.2. Implement playback controls**
  - Play/Pause button
  - Seek bar
  - Current time / total duration display
  - Frame-by-frame navigation
  - References: Requirements 8.2-8.4

- [ ] **8. Create Header components**
  - Create `src/editor/components/Header/Header.tsx`
  - Create `src/editor/components/Header/CompositionSelector.tsx`
  - Create `src/editor/components/Header/ActionButtons.tsx`
  - References: Requirements 9.2-9.3, 10.1-10.4

- [ ] **8.1. Implement CompositionSelector component**
  - Fetch compositions from API
  - Dropdown to select composition
  - Display composition name and dimensions
  - Load composition slides on selection
  - References: Requirements 10.1-10.4

- [ ] **8.2. Implement Save and Export buttons**
  - Save button with manual save
  - Auto-save indicator
  - Export button to generate TSX
  - Success/error notifications
  - References: Requirements 9.2-9.3

- [ ] **9. Create main App component**
  - Create `src/editor/components/App.tsx`
  - Implement three-column layout (Sidebar, Preview, Properties)
  - Connect to Zustand store
  - Handle loading states
  - References: Design - Component Hierarchy

- [ ] **10. Create composition generator service**
  - Create `src/editor/services/compositionService.ts`
  - Generate TSX file from VideoProject data
  - Use template based on skill_videoInstagram.md structure
  - Handle intro, content, outro slide types
  - Write to compositions/ folder
  - References: Design - Component Specifications, skill_videoInstagram.md

- [ ] **11. Implement auto-save functionality**
  - Set up 30-second interval timer
  - Check for unsaved changes
  - Save project via API
  - Show save status indicator
  - References: Requirements 9.2

- [ ] **12. Create project initialization**
  - Create new project from existing composition
  - Parse composition file to extract slides
  - Generate project JSON
  - Save to projects folder
  - References: Requirements 9.1, 10.3

- [ ] **13. Add delete confirmation dialog**
  - Use Dialog component
  - Show slide info in confirmation
  - Confirm/Cancel buttons
  - Only for content slides
  - References: Requirements 7.5-7.7

- [ ] **14. Add error handling and validation**
  - Form validation for duration
  - Image upload error handling
  - API error responses
  - Toast notifications for errors
  - References: Design - Error Handling

- [ ] **15. Create editor entry point and routing**
  - Add editor route to Remotion Studio or separate port
  - Configure development server proxy
  - Test full integration
  - References: Design - Architecture

---

## Task Dependencies

```
1 → 1.1 → 1.2
2 → 2.1, 2.2, 2.3
3 → 4, 5, 6, 7, 8
4 → 4.1 → 4.2 → 4.3
5 → 5.1, 5.2, 5.3
6 → 6.1 → 6.2, 6.3
7 → 7.1 → 7.2
8 → 8.1, 8.2
9 (depends on 4, 5, 6, 7, 8)
10 (depends on 1.1)
11 (depends on 2.1, 8.2)
12 (depends on 2.1, 2.3)
13 (depends on 3, 4.1)
14 (depends on all previous)
15 (depends on all previous)
```

---

## Notes

- Each task should be implemented and tested before moving to the next
- Tasks are designed to be incremental - each builds on previous work
- Focus on one task at a time
- Test functionality after each task completion