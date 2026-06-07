import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Slide } from '../../types';

interface SlideThumbnailProps {
  slide: Slide;
  index: number;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
  canDelete: boolean;
}

/**
 * Individual slide thumbnail in the sidebar
 * Supports drag-and-drop reordering via @dnd-kit
 */
export const SlideThumbnail: React.FC<SlideThumbnailProps> = ({
  slide,
  index,
  isSelected,
  onSelect,
  onDelete,
  canDelete,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: slide.id });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };
  
  // Type badge styling
  const typeBadges = {
    intro: { label: 'I', color: 'bg-purple-500', text: 'text-white' },
    content: { label: 'C', color: 'bg-blue-500', text: 'text-white' },
    outro: { label: 'O', color: 'bg-green-500', text: 'text-white' },
  };
  
  const badge = typeBadges[slide.type];
  
  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        relative group cursor-pointer rounded-lg border-2 transition-all
        ${isSelected ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-200 hover:border-gray-300'}
        ${isDragging ? 'shadow-lg z-10' : ''}
      `}
      onClick={onSelect}
    >
      <div className="flex items-stretch p-2 gap-2" {...attributes} {...listeners}>
        {/* Drag handle and slide number */}
        <div className="flex flex-col items-center justify-between py-1">
          <span className="text-xs font-medium text-gray-400 w-5 text-center">
            {index + 1}
          </span>
          <div className="cursor-grab active:cursor-grabbing text-gray-300 hover:text-gray-500">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path d="M7 2a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 2zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 8zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 14zm6-8a2 2 0 1 0-.001-4.001A2 2 0 0 0 13 6zm0 2a2 2 0 1 0 .001 4.001A2 2 0 0 0 13 8zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 13 14z" />
            </svg>
          </div>
        </div>
        
        {/* Image thumbnail */}
        <div className="relative w-20 h-14 flex-shrink-0 rounded overflow-hidden bg-gray-100">
          <img
            src={`/public/${slide.image}`}
            alt={slide.text}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/public/images/ava.png';
            }}
          />
          {/* Type badge */}
          <span
            className={`absolute top-0 left-0 px-1 text-xs font-bold rounded-br ${badge.color} ${badge.text}`}
          >
            {badge.label}
          </span>
        </div>
        
        {/* Slide info */}
        <div className="flex-1 min-w-0 flex flex-col justify-center">
          <p className="text-sm font-medium text-gray-700 truncate">
            {slide.text || 'Sin texto'}
          </p>
          <p className="text-xs text-gray-400">
            {slide.duration}s
          </p>
        </div>
        
        {/* Delete button */}
        {canDelete && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="
              opacity-0 group-hover:opacity-100
              self-center p-1 rounded
              text-gray-400 hover:text-red-500 hover:bg-red-50
              transition-all
            "
            aria-label="Delete slide"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};