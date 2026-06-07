import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import type { Slide, VideoProject, EditorStore } from '../types';

/**
 * Zustand store for the Video Editor
 * Manages project state, slide selection, and playback
 */
export const useEditorStore = create<EditorStore>((set, get) => ({
  // Initial state
  currentProject: null,
  selectedSlideId: null,
  isPlaying: false,
  currentFrame: 0,
  hasUnsavedChanges: false,
  isLoading: false,
  error: null,

  // Project actions
  setProject: (project) => set({ 
    currentProject: project, 
    selectedSlideId: null,
    hasUnsavedChanges: false,
    error: null 
  }),

  updateProject: (updates) => set((state) => ({
    currentProject: state.currentProject 
      ? { ...state.currentProject, ...updates, updatedAt: new Date().toISOString() }
      : null,
    hasUnsavedChanges: true
  })),

  // Slide selection
  selectSlide: (slideId) => set({ selectedSlideId: slideId }),

  // Slide CRUD
  addSlide: (slide) => set((state) => {
    if (!state.currentProject) return state;
    
    const slides = [...state.currentProject.slides];
    const outroIndex = slides.findIndex(s => s.type === 'outro');
    
    // Insert before outro if exists, otherwise at end
    if (outroIndex !== -1) {
      slides.splice(outroIndex, 0, slide);
    } else {
      slides.push(slide);
    }
    
    return {
      currentProject: {
        ...state.currentProject,
        slides,
        updatedAt: new Date().toISOString()
      },
      selectedSlideId: slide.id,
      hasUnsavedChanges: true
    };
  }),

  updateSlide: (slideId, updates) => set((state) => {
    if (!state.currentProject) return state;
    
    const slides = state.currentProject.slides.map(slide =>
      slide.id === slideId ? { ...slide, ...updates } : slide
    );
    
    // Handle type changes - reposition intro/outro
    if (updates.type) {
      const slideIndex = slides.findIndex(s => s.id === slideId);
      const [movedSlide] = slides.splice(slideIndex, 1);
      
      if (updates.type === 'intro') {
        // Remove existing intro if any
        const filteredSlides = slides.filter(s => s.type !== 'intro');
        filteredSlides.unshift(movedSlide);
        return {
          currentProject: {
            ...state.currentProject,
            slides: filteredSlides,
            updatedAt: new Date().toISOString()
          },
          hasUnsavedChanges: true
        };
      } else if (updates.type === 'outro') {
        // Remove existing outro if any
        const filteredSlides = slides.filter(s => s.type !== 'outro');
        filteredSlides.push(movedSlide);
        return {
          currentProject: {
            ...state.currentProject,
            slides: filteredSlides,
            updatedAt: new Date().toISOString()
          },
          hasUnsavedChanges: true
        };
      }
    }
    
    return {
      currentProject: {
        ...state.currentProject,
        slides,
        updatedAt: new Date().toISOString()
      },
      hasUnsavedChanges: true
    };
  }),

  deleteSlide: (slideId) => set((state) => {
    if (!state.currentProject) return state;
    
    const slideToDelete = state.currentProject.slides.find(s => s.id === slideId);
    
    // Prevent deletion of intro/outro
    if (slideToDelete?.type === 'intro' || slideToDelete?.type === 'outro') {
      return state;
    }
    
    const slides = state.currentProject.slides.filter(s => s.id !== slideId);
    
    return {
      currentProject: {
        ...state.currentProject,
        slides,
        updatedAt: new Date().toISOString()
      },
      selectedSlideId: state.selectedSlideId === slideId ? null : state.selectedSlideId,
      hasUnsavedChanges: true
    };
  }),

  reorderSlides: (newSlides) => set((state) => {
    if (!state.currentProject) return state;
    
    // Ensure intro stays first and outro stays last
    const introSlide = newSlides.find(s => s.type === 'intro');
    const outroSlide = newSlides.find(s => s.type === 'outro');
    const contentSlides = newSlides.filter(s => s.type === 'content');
    
    const orderedSlides: Slide[] = [];
    if (introSlide) orderedSlides.push(introSlide);
    orderedSlides.push(...contentSlides);
    if (outroSlide) orderedSlides.push(outroSlide);
    
    return {
      currentProject: {
        ...state.currentProject,
        slides: orderedSlides,
        updatedAt: new Date().toISOString()
      },
      hasUnsavedChanges: true
    };
  }),

  // Playback
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  
  setCurrentFrame: (frame) => set({ currentFrame: frame }),

  // State
  setHasUnsavedChanges: (hasChanges) => set({ hasUnsavedChanges: hasChanges }),
  
  setLoading: (isLoading) => set({ isLoading }),
  
  setError: (error) => set({ error }),

  // Utility
  getSelectedSlide: () => {
    const state = get();
    if (!state.currentProject || !state.selectedSlideId) return null;
    return state.currentProject.slides.find(s => s.id === state.selectedSlideId) || null;
  },

  getTotalDuration: () => {
    const state = get();
    if (!state.currentProject) return 0;
    return state.currentProject.slides.reduce((total, slide) => total + slide.duration, 0);
  }
}));

/**
 * Helper function to create a new slide with default values
 */
export const createNewSlide = (image: string): Slide => ({
  id: uuidv4(),
  type: 'content',
  duration: 5,
  text: 'Nuevo slide',
  image
});

/**
 * Helper function to create a new project with default structure
 */
export const createNewProject = (name: string, compositionId: string, firstImage: string): VideoProject => ({
  id: uuidv4(),
  name,
  compositionId,
  width: 1080,
  height: 1920,
  fps: 30,
  slides: [
    {
      id: uuidv4(),
      type: 'intro',
      duration: 3,
      text: 'Título del Video',
      subtitle: 'Subtítulo del video',
      image: firstImage
    },
    {
      id: uuidv4(),
      type: 'outro',
      duration: 3,
      text: '¡Gracias por ver!',
      subtitle: 'Síguenos para más contenido',
      image: firstImage
    }
  ],
  logo: 'images/ava1.png',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
});