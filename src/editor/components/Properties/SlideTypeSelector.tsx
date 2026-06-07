import React from 'react';
import { Select } from '../common';
import type { SlideType } from '../../types';

interface SlideTypeSelectorProps {
  value: SlideType;
  onChange: (type: SlideType) => void;
  hasIntro: boolean;
  hasOutro: boolean;
  disabled?: boolean;
}

/**
 * Dropdown selector for slide type (Intro, Content, Outro)
 */
export const SlideTypeSelector: React.FC<SlideTypeSelectorProps> = ({
  value,
  onChange,
  hasIntro,
  hasOutro,
  disabled = false,
}) => {
  const options = [
    { 
      value: 'intro', 
      label: 'Intro', 
      disabled: hasIntro && value !== 'intro' 
    },
    { 
      value: 'content', 
      label: 'Content', 
      disabled: false 
    },
    { 
      value: 'outro', 
      label: 'Outro', 
      disabled: hasOutro && value !== 'outro' 
    },
  ];
  
  return (
    <div className="space-y-1">
      <Select
        label="Slide Type"
        value={value}
        onChange={(e) => onChange(e.target.value as SlideType)}
        options={options}
        disabled={disabled}
      />
      {(hasIntro && value !== 'intro') && (
        <p className="text-xs text-amber-600">
          ⚠️ An intro slide already exists
        </p>
      )}
      {(hasOutro && value !== 'outro') && (
        <p className="text-xs text-amber-600">
          ⚠️ An outro slide already exists
        </p>
      )}
    </div>
  );
};