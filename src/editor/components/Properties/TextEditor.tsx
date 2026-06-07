import React from 'react';
import { Textarea } from '../common';
import type { SlideType } from '../../types';

interface TextEditorProps {
  text: string;
  subtitle?: string;
  type: SlideType;
  onTextChange: (text: string) => void;
  onSubtitleChange?: (subtitle: string) => void;
  disabled?: boolean;
}

/**
 * Editor for slide text with word count
 * Shows subtitle field for intro/outro slides
 */
export const TextEditor: React.FC<TextEditorProps> = ({
  text,
  subtitle,
  type,
  onTextChange,
  onSubtitleChange,
  disabled = false,
}) => {
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const maxWords = type === 'content' ? 10 : 15;
  const isOverLimit = wordCount > maxWords;
  
  const getLabel = () => {
    switch (type) {
      case 'intro':
        return 'Title';
      case 'outro':
        return 'Title';
      case 'content':
      default:
        return 'Caption';
    }
  };
  
  const getPlaceholder = () => {
    switch (type) {
      case 'intro':
        return 'Enter intro title...';
      case 'outro':
        return 'Enter outro title...';
      case 'content':
      default:
        return 'Enter slide caption...';
    }
  };
  
  return (
    <div className="space-y-4">
      {/* Main text field */}
      <div>
        <Textarea
          label={getLabel()}
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          placeholder={getPlaceholder()}
          rows={type === 'content' ? 2 : 1}
          disabled={disabled}
        />
        <div className="flex justify-between items-center mt-1">
          <span className={`text-xs ${isOverLimit ? 'text-red-500' : 'text-gray-400'}`}>
            {wordCount} words
          </span>
          {type === 'content' && (
            <span className={`text-xs ${isOverLimit ? 'text-red-500 font-medium' : 'text-gray-400'}`}>
              Recommended: {maxWords} words max
            </span>
          )}
        </div>
      </div>
      
      {/* Subtitle field for intro/outro */}
      {(type === 'intro' || type === 'outro') && onSubtitleChange && (
        <Textarea
          label="Subtitle"
          value={subtitle || ''}
          onChange={(e) => onSubtitleChange(e.target.value)}
          placeholder="Enter subtitle..."
          rows={2}
          disabled={disabled}
        />
      )}
    </div>
  );
};