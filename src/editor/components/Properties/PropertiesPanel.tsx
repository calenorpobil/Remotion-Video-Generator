import React from 'react';
import { SlideTypeSelector } from './SlideTypeSelector';
import { DurationEditor } from './DurationEditor';
import { TextEditor } from './TextEditor';
import type { Slide, SlideType } from '../../types';

interface PropertiesPanelProps {
  slide: Slide | null;
  hasIntro: boolean;
  hasOutro: boolean;
  onUpdateSlide: (updates: Partial<Slide>) => void;
}

/**
 * Properties panel for editing selected slide properties
 */
export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({
  slide,
  hasIntro,
  hasOutro,
  onUpdateSlide,
}) => {
  if (!slide) {
    return (
      <div className="w-80 h-full bg-white border-l border-gray-200 flex items-center justify-center">
        <div className="text-center text-gray-400 p-4">
          <svg
            className="w-12 h-12 mx-auto mb-2 text-gray-300"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122"
            />
          </svg>
          <p className="text-sm">Select a slide to edit</p>
        </div>
      </div>
    );
  }
  
  const handleTypeChange = (type: SlideType) => {
    onUpdateSlide({ type });
  };
  
  const handleDurationChange = (duration: number) => {
    onUpdateSlide({ duration });
  };
  
  const handleTextChange = (text: string) => {
    onUpdateSlide({ text });
  };
  
  const handleSubtitleChange = (subtitle: string) => {
    onUpdateSlide({ subtitle });
  };
  
  return (
    <div className="w-80 h-full bg-white border-l border-gray-200 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-800">Properties</h2>
        <p className="text-sm text-gray-500">
          Slide {slide.type === 'intro' ? 'Intro' : slide.type === 'outro' ? 'Outro' : 'Content'}
        </p>
      </div>
      
      {/* Properties Form */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Slide Type */}
        <SlideTypeSelector
          value={slide.type}
          onChange={handleTypeChange}
          hasIntro={hasIntro}
          hasOutro={hasOutro}
        />
        
        {/* Duration */}
        <DurationEditor
          value={slide.duration}
          onChange={handleDurationChange}
        />
        
        {/* Text */}
        <TextEditor
          text={slide.text}
          subtitle={slide.subtitle}
          type={slide.type}
          onTextChange={handleTextChange}
          onSubtitleChange={handleSubtitleChange}
        />
        
        {/* Image Preview */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Image
          </label>
          <div className="relative w-full h-32 rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
            <img
              src={`/public/${slide.image}`}
              alt={slide.text}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/public/images/ava.png';
              }}
            />
          </div>
          <p className="text-xs text-gray-400 truncate">
            {slide.image}
          </p>
        </div>
      </div>
    </div>
  );
};