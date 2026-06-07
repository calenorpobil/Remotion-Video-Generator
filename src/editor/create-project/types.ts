/**
 * Types for the Video Creator Interface
 */

/**
 * Generation status enum
 */
export enum GenerationStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  RENDERING = 'rendering',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

/**
 * Project data for creating a new video
 */
export interface ProjectData {
  prompt: string;
  script: string;
  images: File[];
  title?: string;
  subtitle?: string;
  outroText?: string;
}

/**
 * Form state for the create project page
 */
export interface FormState {
  prompt: string;
  script: string;
  images: File[];
  title: string;
  subtitle: string;
  outroText: string;
  isSubmitting: boolean;
  errors: FormErrors;
}

/**
 * Form validation errors
 */
export interface FormErrors {
  prompt?: string;
  script?: string;
  images?: string;
  title?: string;
  subtitle?: string;
  outroText?: string;
}

/**
 * Image preview data
 */
export interface ImagePreview {
  file: File;
  previewUrl: string;
  id: string;
}

/**
 * Status response from the API
 */
export interface StatusResponse {
  success: boolean;
  data: {
    projectId: string;
    status: GenerationStatus;
    progress: number;
    message: string;
    videoPath?: string;
    videoUrl?: string;
    error?: string;
    log?: string;
    createdAt?: string;
    updatedAt?: string;
  };
}

/**
 * Generate response from the API
 */
export interface GenerateResponse {
  success: boolean;
  projectId: string;
  status: string;
  message: string;
  error?: {
    code: string;
    message: string;
  };
}

/**
 * Validation constraints
 */
export const VALIDATION = {
  prompt: {
    minLength: 10,
    maxLength: 500,
  },
  script: {
    minLength: 50,
    maxLength: 2000,
  },
  images: {
    minCount: 1,
    maxCount: 20,
    maxSizeMB: 10,
    allowedTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'] as const,
  },
} as const;

/**
 * Example prompts for placeholder text
 */
export const EXAMPLE_PROMPTS = [
  'Crea un video educativo sobre los beneficios de las setas medicinales...',
  'Video promocional para mi restaurante mostrando nuestros platos estrella...',
  'Tutorial paso a paso sobre cómo cultivar hongos en casa...',
  'Presentación de mi nuevo producto con imágenes del proceso de fabricación...',
] as const;

/**
 * Default values for form fields
 */
export const DEFAULT_VALUES = {
  title: 'Generated Video',
  subtitle: 'Created with VideoMaker',
  outroText: '¡Gracias por ver!',
} as const;