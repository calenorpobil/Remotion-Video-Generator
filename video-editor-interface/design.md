# Video Editor Web Interface - Design Document

## Overview

The Video Editor Web Interface will be a React-based web application that integrates with the existing Remotion project. It will provide a visual editor for modifying video compositions without directly editing code. The editor will read/write project data to JSON files and generate/update Remotion composition files.

---

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    Video Editor Web Interface                    │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │   Sidebar   │  │   Preview   │  │    Properties Panel     │  │
│  │  (Slides)   │  │   Panel     │  │   (Edit Controls)       │  │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘  │
├─────────────────────────────────────────────────────────────────┤
│                      State Management (Zustand)                  │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────┐  ┌─────────────────────────────────┐   │
│  │   Project Service   │  │   Composition Generator         │   │
│  │   (JSON R/W)        │  │   (TSX File Generation)         │   │
│  └─────────────────────┘  └─────────────────────────────────┘   │
├─────────────────────────────────────────────────────────────────┤
│                         File System API                          │
│              (public/images, projects/, compositions/)           │
└─────────────────────────────────────────────────────────────────┘
```

### Technology Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| Frontend | React 19 + TypeScript | UI Components |
| State Management | Zustand | Global state for slides, selection |
| Styling | Tailwind CSS v4 | Already configured in project |
| Drag & Drop | @dnd-kit/core | Slide reordering |
| File Handling | Native File API | Image upload/download |
| Preview | Remotion Player | Video preview |
| Backend | Node.js Express | File system operations |

---

## Components and Interfaces

### Component Hierarchy

```
App
├── Header
│   ├── CompositionSelector
│   ├── ProjectName
│   └── ActionButtons (Save, Export)
├── MainContent
│   ├── Sidebar
│   │   ├── SlideList
│   │   │   └── SlideThumbnail (multiple)
│   │   └── AddSlideButton
│   ├── PreviewPanel
│   │   ├── RemotionPlayer
│   │   └── PlaybackControls
│   └── PropertiesPanel
│       ├── SlideTypeSelector
│       ├── DurationEditor
│       ├── TextEditor
│       └── ImageManager
│           ├── ImagePreview
│           ├── ImagePicker
│           └── ImageActions (Upload/Download)
└── ConfirmationDialog (for delete)
```

### Key Interfaces

```typescript
// Core data types
interface Slide {
  id: string;
  type: 'intro' | 'content' | 'outro';
  duration: number; // in seconds
  text: string;
  subtitle?: string; // for intro/outro
  image: string; // path relative to public/images/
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

interface EditorState {
  currentProject: VideoProject | null;
  selectedSlideId: string | null;
  isPlaying: boolean;
  currentFrame: number;
  hasUnsavedChanges: boolean;
}
```

---

## Data Models

### Project File Structure

```
projects/
├── video-editor-interface/
│   ├── project.json          # Main project data
│   ├── requirements.md       # This file
│   ├── design.md            # Design document
│   └── tasks.md             # Implementation tasks
```

### Project JSON Schema

```json
{
  "id": "uuid-v4",
  "name": "Mi Video de Hongos",
  "compositionId": "MushroomVideo",
  "width": 1080,
  "height": 1920,
  "fps": 30,
  "slides": [
    {
      "id": "slide-1",
      "type": "intro",
      "duration": 3,
      "text": "El Mundo Oculto de los Hongos",
      "subtitle": "Este video trata sobre el cultivo de setas.",
      "image": "images/fromdoc/🏭Cultivo de Setas Profesional.pdf/🏭Cultivo de Setas Profesional-2.jpg"
    },
    {
      "id": "slide-2",
      "type": "content",
      "duration": 5.6,
      "text": "La Tierra alberga millones de especies de hongos",
      "image": "images/fromdoc/🏭Cultivo de Setas Profesional.pdf/🏭Cultivo de Setas Profesional-2.jpg"
    }
  ],
  "audio": "audio/haircuts for men - 理髪店 Beat 2000-2006 - 03 tight corner (hfm barber chop edit).mp3",
  "logo": "images/ava1.png",
  "createdAt": "2026-03-04T22:00:00.000Z",
  "updatedAt": "2026-03-04T22:30:00.000Z"
}
```

---

## Component Specifications

### 1. SlideList Component

**Purpose**: Display all slides with thumbnails for selection and reordering

**Props**:
```typescript
interface SlideListProps {
  slides: Slide[];
  selectedSlideId: string | null;
  onSelectSlide: (id: string) => void;
  onReorderSlides: (slides: Slide[]) => void;
  onAddSlide: () => void;
  onDeleteSlide: (id: string) => void;
}
```

**Behavior**:
- Renders vertical list of `SlideThumbnail` components
- Uses @dnd-kit for drag-and-drop reordering
- Highlights selected slide with border/background
- Shows add button at bottom (before outro)
- Delete button on each content slide

### 2. SlideThumbnail Component

**Purpose**: Display a single slide preview in the list

**Props**:
```typescript
interface SlideThumbnailProps {
  slide: Slide;
  index: number;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
  canDelete: boolean;
}
```

**Visual**:
- Shows slide number badge
- Displays image thumbnail (100x60px)
- Shows slide type icon (I/C/O)
- Shows duration badge
- Delete button (X) for content slides

### 3. PropertiesPanel Component

**Purpose**: Edit properties of selected slide

**Sub-components**:
- **SlideTypeSelector**: Radio buttons or dropdown for type
- **DurationEditor**: Number input + slider (0.5s - 30s)
- **TextEditor**: Textarea with word count
- **SubtitleEditor**: Textarea (only for intro/outro)
- **ImageManager**: Image preview + picker + upload/download

### 4. ImagePicker Component

**Purpose**: Select image from project or upload new

**Props**:
```typescript
interface ImagePickerProps {
  currentImage: string;
  onImageSelect: (imagePath: string) => void;
  onImageUpload: (file: File) => void;
  onImageDownload: () => void;
}
```

**Behavior**:
- Shows grid of available images from `public/images/`
- Supports drag-and-drop upload
- File browser for upload
- Download button for current image
- Search/filter by filename

### 5. PreviewPanel Component

**Purpose**: Show video preview using Remotion Player

**Props**:
```typescript
interface PreviewPanelProps {
  project: VideoProject;
  currentFrame: number;
  onFrameChange: (frame: number) => void;
}
```

**Behavior**:
- Embeds Remotion Player component
- Syncs with selected slide
- Shows playback controls
- Displays current timestamp

---

## Error Handling

### Error Types

| Error | Handling |
|-------|----------|
| Invalid duration | Show validation message, prevent save |
| Missing image | Show placeholder, allow save |
| Upload failure | Show error toast, retry option |
| Save failure | Show error dialog, keep unsaved state |
| Invalid project file | Show error, offer to create new |

### Validation Rules

```typescript
const validateSlide = (slide: Slide): string[] => {
  const errors: string[] = [];
  
  if (slide.duration < 0.5) {
    errors.push("Duration must be at least 0.5 seconds");
  }
  
  if (slide.type === 'content' && slide.text.split(' ').length > 15) {
    errors.push("Caption should be 10 words or less for best readability");
  }
  
  if (!slide.image) {
    errors.push("Image is required");
  }
  
  return errors;
};
```

---

## Testing Strategy

### Unit Tests

1. **Slide validation** - Test duration limits, text length
2. **Slide reordering** - Test drag-drop logic, constraints
3. **Image path resolution** - Test relative path handling
4. **Project serialization** - Test JSON save/load

### Integration Tests

1. **Full edit workflow** - Select slide, edit, save, reload
2. **Image upload** - Upload, verify file exists, use in slide
3. **Composition generation** - Edit project, generate TSX, verify output

### E2E Tests

1. **Create new project** - From scratch to first save
2. **Edit existing project** - Load, modify, save, verify
3. **Export composition** - Generate TSX file, render video

---

## File Structure After Implementation

```
src/
├── editor/                          # New editor module
│   ├── components/
│   │   ├── App.tsx
│   │   ├── Header/
│   │   │   ├── Header.tsx
│   │   │   ├── CompositionSelector.tsx
│   │   │   └── ActionButtons.tsx
│   │   ├── Sidebar/
│   │   │   ├── Sidebar.tsx
│   │   │   ├── SlideList.tsx
│   │   │   ├── SlideThumbnail.tsx
│   │   │   └── AddSlideButton.tsx
│   │   ├── Preview/
│   │   │   ├── PreviewPanel.tsx
│   │   │   └── PlaybackControls.tsx
│   │   ├── Properties/
│   │   │   ├── PropertiesPanel.tsx
│   │   │   ├── SlideTypeSelector.tsx
│   │   │   ├── DurationEditor.tsx
│   │   │   ├── TextEditor.tsx
│   │   │   └── ImageManager.tsx
│   │   └── common/
│   │       ├── Button.tsx
│   │       ├── Input.tsx
│   │       ├── Dialog.tsx
│   │       └── Toast.tsx
│   ├── hooks/
│   │   ├── useProject.ts
│   │   ├── useSlides.ts
│   │   └── useImageManager.ts
│   ├── store/
│   │   └── editorStore.ts          # Zustand store
│   ├── services/
│   │   ├── projectService.ts       # JSON file operations
│   │   ├── compositionService.ts   # TSX generation
│   │   └── imageService.ts         # Image upload/download
│   ├── types/
│   │   └── index.ts                # TypeScript interfaces
│   └── utils/
│       ├── validators.ts
│       └── formatters.ts
├── Composition.tsx                  # Existing
├── Root.tsx                         # Existing (will add editor route)
└── index.ts
```

---

## Design Decisions

### 1. Zustand for State Management
**Rationale**: Lightweight, no boilerplate, works well with React 19. Simpler than Redux for this use case.

### 2. Separate Editor Module
**Rationale**: Keeps editor code isolated from existing Remotion compositions. Easier to maintain and test.

### 3. JSON Project Files
**Rationale**: Human-readable, version-controllable, easy to parse. Can be committed to git.

### 4. @dnd-kit for Drag-Drop
**Rationale**: Modern, accessible, well-maintained. Better than react-beautiful-dnd for this use case.

### 5. Express Backend for File Operations
**Rationale**: Browser cannot directly write to filesystem. Express provides simple API for file operations.

---

## API Endpoints (Express Backend)

### Project Operations

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/projects` | List all projects |
| GET | `/api/projects/:id` | Get project by ID |
| POST | `/api/projects` | Create new project |
| PUT | `/api/projects/:id` | Update project |
| DELETE | `/api/projects/:id` | Delete project |

### Image Operations

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/images` | List all images in public/images |
| POST | `/api/images/upload` | Upload new image |
| GET | `/api/images/:path/download` | Download image |

### Composition Operations

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/compositions` | List available compositions |
| POST | `/api/compositions/generate` | Generate TSX from project |

---

## UI Mockup

```
┌────────────────────────────────────────────────────────────────────────────┐
│  🎬 Video Editor                    [MushroomVideo ▼]  [Save] [Export]    │
├────────────────┬─────────────────────────────┬─────────────────────────────┤
│                │                             │                             │
│  ┌──────────┐  │                             │  Slide Properties           │
│  │ 1. Intro │  │      Video Preview          │  ───────────────────────    │
│  │   [img]  │  │                             │                             │
│  │   3.0s   │  │   ┌───────────────────┐     │  Type: [Intro ▼]           │
│  └──────────┘  │   │                   │     │                             │
│                │   │                   │     │  Duration: [5.6] seconds    │
│  ┌──────────┐  │   │   Preview Area    │     │                             │
│  │ 2. Content│ │   │                   │     │  Text:                      │
│  │   [img]  │◄─┤   │                   │     │  ┌─────────────────────┐    │
│  │   5.6s   │  │   └───────────────────┘     │  │ La Tierra alberga   │    │
│  └──────────┘  │                             │  │ millones de especies│    │
│                │   ◀ ▶ ⏸  [00:05 / 01:30]    │  └─────────────────────┘    │
│  ┌──────────┐  │                             │  Words: 6/10 recommended    │
│  │ 3. Content│ │                             │                             │
│  │   [img]  │  │                             │  Image:                     │
│  │   5.6s   │  │                             │  ┌─────────┐               │
│  └──────────┘  │                             │  │ [thumb] │ [Change]      │
│                │                             │  └─────────┘ [Upload]      │
│  ┌──────────┐  │                             │              [Download]     │
│  │ 4. Outro │  │                             │                             │
│  │   [img]  │  │                             │                             │
│  │   3.0s   │  │                             │                             │
│  └──────────┘  │                             │                             │
│                │                             │                             │
│  [+ Add Slide] │                             │                             │
└────────────────┴─────────────────────────────┴─────────────────────────────┘