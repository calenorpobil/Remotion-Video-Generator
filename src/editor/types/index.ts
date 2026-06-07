// Core data types for the Video Editor

/**
 * Slide type enum
 * - intro: Opening slide with title and subtitle
 * - content: Main content slide with caption and image
 * - outro: Closing slide with call-to-action
 */
export type SlideType = 'intro' | 'content' | 'outro';

/**
 * Individual slide in a video project
 */
export interface Slide {
  /** Unique identifier for the slide */
  id: string;
  /** Type of slide (intro, content, outro) */
  type: SlideType;
  /** Duration in seconds */
  duration: number;
  /** Main text content (title for intro/outro, caption for content) */
  text: string;
  /** Subtitle text (only for intro/outro slides) */
  subtitle?: string;
  /** Image path relative to public/images/ */
  image: string;
}

/**
 * Video project containing all slides and settings
 */
export interface VideoProject {
  /** Unique identifier for the project */
  id: string;
  /** Display name of the project */
  name: string;
  /** Associated Remotion composition ID */
  compositionId: string;
  /** Video width in pixels */
  width: number;
  /** Video height in pixels */
  height: number;
  /** Frames per second */
  fps: number;
  /** Array of slides in order */
  slides: Slide[];
  /** Audio file path relative to public/ */
  audio?: string;
  /** Logo image path relative to public/images/ */
  logo?: string;
  /** Project creation timestamp */
  createdAt: string;
  /** Project last update timestamp */
  updatedAt: string;
}

/**
 * Editor state for Zustand store
 */
export interface EditorState {
  /** Currently loaded project */
  currentProject: VideoProject | null;
  /** ID of currently selected slide */
  selectedSlideId: string | null;
  /** Whether video is currently playing */
  isPlaying: boolean;
  /** Current frame number in preview */
  currentFrame: number;
  /** Whether there are unsaved changes */
  hasUnsavedChanges: boolean;
  /** Loading state */
  isLoading: boolean;
  /** Error message if any */
  error: string | null;
}

/**
 * Editor actions for Zustand store
 */
export interface EditorActions {
  // Project actions
  setProject: (project: VideoProject | null) => void;
  updateProject: (updates: Partial<VideoProject>) => void;
  
  // Slide selection
  selectSlide: (slideId: string | null) => void;
  
  // Slide CRUD
  addSlide: (slide: Slide) => void;
  updateSlide: (slideId: string, updates: Partial<Slide>) => void;
  deleteSlide: (slideId: string) => void;
  reorderSlides: (slides: Slide[]) => void;
  
  // Playback
  setIsPlaying: (isPlaying: boolean) => void;
  setCurrentFrame: (frame: number) => void;
  
  // State
  setHasUnsavedChanges: (hasChanges: boolean) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  
  // Utility
  getSelectedSlide: () => Slide | null;
  getTotalDuration: () => number;
}

/**
 * Combined store type
 */
export type EditorStore = EditorState & EditorActions;

/**
 * Image info from the server
 */
export interface ImageInfo {
  /** File name */
  name: string;
  /** Full path relative to public/images/ */
  path: string;
  /** Full URL for display */
  url: string;
  /** File size in bytes */
  size?: number;
  /** Last modified date */
  modified?: string;
}

/**
 * Composition info from Root.tsx
 */
export interface CompositionInfo {
  /** Composition ID */
  id: string;
  /** Component name */
  component: string;
  /** Duration in frames */
  durationInFrames: number;
  /** FPS */
  fps: number;
  /** Width in pixels */
  width: number;
  /** Height in pixels */
  height: number;
}

/**
 * API response wrapper
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Toast notification type
 */
export interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
}