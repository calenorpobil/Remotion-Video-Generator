import React from 'react';
import { Button } from '../common';

interface AddSlideButtonProps {
  onClick: () => void;
  disabled?: boolean;
}

/**
 * Button to add a new slide to the video
 */
export const AddSlideButton: React.FC<AddSlideButtonProps> = ({
  onClick,
  disabled = false,
}) => {
  return (
    <div className="p-2 border-t border-gray-200">
      <Button
        variant="secondary"
        className="w-full flex items-center justify-center gap-2"
        onClick={onClick}
        disabled={disabled}
      >
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 4v16m8-8H4"
          />
        </svg>
        Add Slide
      </Button>
    </div>
  );
};