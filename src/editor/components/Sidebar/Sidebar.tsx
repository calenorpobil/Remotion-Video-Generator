import React from 'react';
import { SlideList } from './SlideList';
import { AddSlideButton } from './AddSlideButton';
import type { Slide } from '../../types';

interface SidebarProps {
  slides: Slide[];
  selectedSlideId: string | null;
  onSelectSlide: (id: string) => void;
  onReorderSlides: (slides: Slide[]) => void;
  onAddSlide: () => void;
  onDeleteSlide: (id: string) => void;
  totalDuration: number;
}

/**
 * Sidebar component containing slide list and add button
 */
export const Sidebar: React.FC<SidebarProps> = ({
  slides,
  selectedSlideId,
  onSelectSlide,
  onReorderSlides,
  onAddSlide,
  onDeleteSlide,
  totalDuration,
}) => {
  return (
    <div className="w-80 h-full bg-white border-r border-gray-200 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-800">Slides</h2>
        <p className="text-sm text-gray-500">
          {slides.length} slides • {totalDuration.toFixed(1)}s total
        </p>
      </div>
      
      {/* Slide List */}
      <div className="flex-1 overflow-y-auto">
        <SlideList
          slides={slides}
          selectedSlideId={selectedSlideId}
          onSelectSlide={onSelectSlide}
          onReorderSlides={onReorderSlides}
          onDeleteSlide={onDeleteSlide}
        />
      </div>
      
      {/* Add Slide Button */}
      <AddSlideButton onClick={onAddSlide} />
    </div>
  );
};