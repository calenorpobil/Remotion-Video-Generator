import React, { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { SlideThumbnail } from './SlideThumbnail';
import { ConfirmDialog } from '../common/Dialog';
import type { Slide } from '../../types';

interface SlideListProps {
  slides: Slide[];
  selectedSlideId: string | null;
  onSelectSlide: (id: string) => void;
  onReorderSlides: (slides: Slide[]) => void;
  onDeleteSlide: (id: string) => void;
}

/**
 * List of slides with drag-and-drop reordering
 */
export const SlideList: React.FC<SlideListProps> = ({
  slides,
  selectedSlideId,
  onSelectSlide,
  onReorderSlides,
  onDeleteSlide,
}) => {
  const [deleteConfirm, setDeleteConfirm] = useState<{
    isOpen: boolean;
    slideId: string | null;
    slideText: string;
  }>({
    isOpen: false,
    slideId: null,
    slideText: '',
  });
  
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Require 8px movement before starting drag
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );
  
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (over && active.id !== over.id) {
      const oldIndex = slides.findIndex((s) => s.id === active.id);
      const newIndex = slides.findIndex((s) => s.id === over.id);
      
      // Check if trying to move intro/outro
      const activeSlide = slides[oldIndex];
      const overSlide = slides[newIndex];
      
      // Prevent moving intro from first position
      if (activeSlide.type === 'intro' && newIndex !== 0) {
        return;
      }
      
      // Prevent moving outro from last position
      if (activeSlide.type === 'outro' && newIndex !== slides.length - 1) {
        return;
      }
      
      // Prevent other slides from taking first/last position
      if (newIndex === 0 && slides[0].type === 'intro') {
        return;
      }
      if (newIndex === slides.length - 1 && slides[slides.length - 1].type === 'outro') {
        return;
      }
      
      const newSlides = arrayMove(slides, oldIndex, newIndex);
      onReorderSlides(newSlides);
    }
  };
  
  const handleDeleteClick = (slideId: string, slideText: string) => {
    setDeleteConfirm({
      isOpen: true,
      slideId,
      slideText,
    });
  };
  
  const handleConfirmDelete = () => {
    if (deleteConfirm.slideId) {
      onDeleteSlide(deleteConfirm.slideId);
    }
    setDeleteConfirm({ isOpen: false, slideId: null, slideText: '' });
  };
  
  const handleCancelDelete = () => {
    setDeleteConfirm({ isOpen: false, slideId: null, slideText: '' });
  };
  
  return (
    <>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={slides.map((s) => s.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="flex flex-col gap-2 p-2">
            {slides.map((slide, index) => (
              <SlideThumbnail
                key={slide.id}
                slide={slide}
                index={index}
                isSelected={selectedSlideId === slide.id}
                onSelect={() => onSelectSlide(slide.id)}
                onDelete={() => handleDeleteClick(slide.id, slide.text)}
                canDelete={slide.type === 'content'}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
      
      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title="Eliminar Slide"
        message={`¿Estás seguro de que quieres eliminar "${deleteConfirm.slideText}"?`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        variant="danger"
      />
    </>
  );
};