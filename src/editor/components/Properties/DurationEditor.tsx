import React from 'react';
import { Input, Slider } from '../common';

interface DurationEditorProps {
  value: number;
  onChange: (duration: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
}

/**
 * Editor for slide duration with input and slider
 */
export const DurationEditor: React.FC<DurationEditorProps> = ({
  value,
  onChange,
  min = 0.5,
  max = 30,
  disabled = false,
}) => {
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = parseFloat(e.target.value);
    if (!isNaN(newValue) && newValue >= min && newValue <= max) {
      onChange(newValue);
    }
  };
  
  const handleSliderChange = (newValue: number) => {
    onChange(newValue);
  };
  
  return (
    <div className="space-y-3">
      <Input
        label="Duration (seconds)"
        type="number"
        value={value}
        onChange={handleInputChange}
        min={min}
        max={max}
        step={0.1}
        disabled={disabled}
        helperText={`Range: ${min}s - ${max}s`}
      />
      
      <Slider
        value={value}
        onChange={handleSliderChange}
        min={min}
        max={max}
        step={0.1}
        unit="s"
        disabled={disabled}
      />
    </div>
  );
};