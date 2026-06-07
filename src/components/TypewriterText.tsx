import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate } from 'remotion';

interface TypewriterTextProps {
  text: string;
  frame: number;
  startFrame: number;
  duration: number;
}

export const TypewriterText: React.FC<TypewriterTextProps> = ({ 
  text, 
  frame, 
  startFrame, 
  duration 
}) => {
  const { fps } = useVideoConfig();
  
  // Typewriter effect: reveal characters over time
  const charFrames = 3; // frames per character
  const typedChars = Math.min(
    text.length,
    Math.floor((frame - startFrame) / charFrames)
  );
  
  const displayedText = text.slice(0, typedChars);
  
  // Cursor blink animation
  const cursorBlinkFrames = 10;
  const cursorOpacity = interpolate(
    frame % cursorBlinkFrames,
    [0, cursorBlinkFrames / 2, cursorBlinkFrames],
    [1, 0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <AbsoluteFill style={{
      justifyContent: 'center',
      alignItems: 'center',
      flexDirection: 'column'
    }}>
      <div style={{
        fontSize: 64,
        fontWeight: 'bold',
        color: '#ffffff',
        textAlign: 'center',
        textShadow: '0 4px 8px rgba(0,0,0,0.5)'
      }}>
        {displayedText}
        {typedChars < text.length && (
          <span style={{ opacity: cursorOpacity }}>|</span>
        )}
      </div>
      
      {/* Subtitle */}
      <div style={{
        fontSize: 24,
        color: '#888888',
        marginTop: 20,
        textAlign: 'center'
      }}>
        Using Remotion best practices
      </div>
    </AbsoluteFill>
  );
};