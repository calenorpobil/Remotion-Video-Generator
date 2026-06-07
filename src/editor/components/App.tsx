import React, { useEffect, useState } from 'react';
import { Sidebar } from './Sidebar';
import { PropertiesPanel } from './Properties';
import { useEditorStore, createNewSlide } from '../store/editorStore';
import type { VideoProject, Slide, ImageInfo } from '../types';

const API_BASE = 'http://localhost:3001/api';

/**
 * Main Video Editor Application
 */
export const VideoEditorApp: React.FC = () => {
  const {
    currentProject,
    selectedSlideId,
    setProject,
    selectSlide,
    addSlide,
    updateSlide,
    deleteSlide,
    reorderSlides,
    getTotalDuration,
    hasUnsavedChanges,
    setHasUnsavedChanges,
  } = useEditorStore();
  
  const [images, setImages] = useState<ImageInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Load images on mount
  useEffect(() => {
    const fetchImages = async () => {
      try {
        const response = await fetch(`${API_BASE}/images`);
        const data = await response.json();
        if (data.success) {
          setImages(data.data);
        }
      } catch (err) {
        console.error('Failed to fetch images:', err);
      }
    };
    fetchImages();
  }, []);
  
  // Create a default project on mount
  useEffect(() => {
    const createDefaultProject = async () => {
      try {
        setIsLoading(true);
        
        // Create a default project with intro, one content slide, and outro
        const firstImage = images.length > 0 ? images[0].path : 'images/ava.png';
        
        const defaultProject: Omit<VideoProject, 'id' | 'createdAt' | 'updatedAt'> = {
          name: 'New Video Project',
          compositionId: 'NewVideo',
          width: 1080,
          height: 1920,
          fps: 30,
          slides: [
            {
              id: 'slide-intro',
              type: 'intro',
              duration: 3,
              text: 'Welcome to My Video',
              subtitle: 'Created with Video Editor',
              image: firstImage,
            },
            {
              id: 'slide-content-1',
              type: 'content',
              duration: 5,
              text: 'Your first slide',
              image: firstImage,
            },
            {
              id: 'slide-outro',
              type: 'outro',
              duration: 3,
              text: 'Thanks for watching!',
              subtitle: 'Follow for more content',
              image: firstImage,
            },
          ],
          logo: 'images/ava1.png',
        };
        
        const response = await fetch(`${API_BASE}/projects`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(defaultProject),
        });
        
        const data = await response.json();
        if (data.success) {
          setProject(data.data);
          // Select the first content slide by default
          selectSlide('slide-content-1');
        }
      } catch (err) {
        console.error('Failed to create project:', err);
        setError('Failed to create project');
      } finally {
        setIsLoading(false);
      }
    };
    
    if (images.length > 0 && !currentProject) {
      createDefaultProject();
    }
  }, [images, currentProject, setProject, selectSlide]);
  
  // Get selected slide
  const selectedSlide = currentProject?.slides.find(s => s.id === selectedSlideId) || null;
  
  // Check if project has intro/outro
  const hasIntro = currentProject?.slides.some(s => s.type === 'intro') || false;
  const hasOutro = currentProject?.slides.some(s => s.type === 'outro') || false;
  
  // Handlers
  const handleSelectSlide = (id: string) => {
    selectSlide(id);
  };
  
  const handleReorderSlides = (newSlides: Slide[]) => {
    reorderSlides(newSlides);
    setHasUnsavedChanges(true);
  };
  
  const handleAddSlide = () => {
    if (!currentProject || images.length === 0) return;
    
    const firstImage = images[0].path;
    const newSlide = createNewSlide(firstImage);
    addSlide(newSlide);
    setHasUnsavedChanges(true);
  };
  
  const handleDeleteSlide = (id: string) => {
    deleteSlide(id);
    setHasUnsavedChanges(true);
  };
  
  const handleUpdateSlide = (updates: Partial<Slide>) => {
    if (!selectedSlideId) return;
    updateSlide(selectedSlideId, updates);
    setHasUnsavedChanges(true);
  };
  
  const handleSave = async () => {
    if (!currentProject) return;
    
    try {
      const response = await fetch(`${API_BASE}/projects/${currentProject.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(currentProject),
      });
      
      const data = await response.json();
      if (data.success) {
        setProject(data.data);
        setHasUnsavedChanges(false);
        alert('Project saved successfully!');
      }
    } catch (err) {
      console.error('Failed to save project:', err);
      alert('Failed to save project');
    }
  };
  
  if (isLoading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading editor...</p>
        </div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-gray-100">
        <div className="text-center text-red-600">
          <p className="text-xl font-semibold mb-2">Error</p>
          <p>{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="h-screen w-screen flex flex-col bg-gray-100">
      {/* Header */}
      <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-semibold text-gray-800">
            🎬 Video Editor
          </h1>
          {currentProject && (
            <span className="text-sm text-gray-500">
              {currentProject.name}
            </span>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          {hasUnsavedChanges && (
            <span className="text-sm text-amber-600">● Unsaved changes</span>
          )}
          <button
            onClick={handleSave}
            disabled={!hasUnsavedChanges}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Save
          </button>
        </div>
      </header>
      
      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        {currentProject && (
          <Sidebar
            slides={currentProject.slides}
            selectedSlideId={selectedSlideId}
            onSelectSlide={handleSelectSlide}
            onReorderSlides={handleReorderSlides}
            onAddSlide={handleAddSlide}
            onDeleteSlide={handleDeleteSlide}
            totalDuration={getTotalDuration()}
          />
        )}
        
        {/* Preview Area */}
        <div className="flex-1 flex items-center justify-center bg-gray-900">
          {selectedSlide ? (
            <div className="text-center text-white">
              <div className="w-64 h-96 bg-gray-800 rounded-lg overflow-hidden shadow-xl mb-4">
                <img
                  src={`/public/${selectedSlide.image}`}
                  alt={selectedSlide.text}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/public/images/ava.png';
                  }}
                />
              </div>
              <p className="text-lg font-medium">{selectedSlide.text}</p>
              <p className="text-sm text-gray-400 mt-1">
                {selectedSlide.duration}s • {selectedSlide.type}
              </p>
            </div>
          ) : (
            <p className="text-gray-400">Select a slide to preview</p>
          )}
        </div>
        
        {/* Properties Panel */}
        <PropertiesPanel
          slide={selectedSlide}
          hasIntro={hasIntro}
          hasOutro={hasOutro}
          onUpdateSlide={handleUpdateSlide}
        />
      </div>
    </div>
  );
};