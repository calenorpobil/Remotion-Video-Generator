import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing } from 'remotion';
import { TypewriterText } from './components/TypewriterText';

export const DemoProject: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Scene timing
  const scene1End = 60;

  return (
    <AbsoluteFill style={{ backgroundColor: '#1a1a1a', fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, Noto Sans, sans-serif' }}>
      {/* Scene 1: Typewriter Text */}
      {frame >= 0 && frame < scene1End && (
        <TypewriterText 
          text="Welcome to Remotion Demo"
          frame={frame}
          startFrame={0}
          duration={60}
        />
      )}
    </AbsoluteFill>
  );
};
