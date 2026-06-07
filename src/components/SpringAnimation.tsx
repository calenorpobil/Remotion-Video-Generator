import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring } from 'remotion';

interface SpringAnimationProps {
  frame: number;
  duration: number;
}

export const SpringAnimation: React.FC<SpringAnimationProps> = ({ frame, duration }) => {
  const { fps } = useVideoConfig();
  
  // Spring animation for bouncing shapes
  const progress = spring({
    frame,
    fps,
    config: { damping: 20, stiffness: 200 },
    durationInFrames: duration
  });

  // Scale animation
  const scale = 1 + (progress * 0.5);
  
  // Rotation animation
  const rotation = progress * 360;

  return (
    <AbsoluteFill style={{
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: '#2d1b4e'
    }}>
      <div style={{
        display: 'flex',
        gap: 40,
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        {/* Bouncing Circle */}
        <div style={{
          width: 100,
          height: 100,
          borderRadius: '50%',
          backgroundColor: '#ff6b6b',
          transform: `scale(${scale})`,
          boxShadow: '0 10px 20px rgba(255, 107, 107, 0.3)',
          transition: 'transform 0.1s ease-out'
        }} />
        
        {/* Rotating Square */}
        <div style={{
          width: 100,
          height: 100,
          backgroundColor: '#4ecdc4',
          transform: `rotate(${rotation}deg) scale(${scale})`,
          boxShadow: '0 10px 20px rgba(78, 205, 196, 0.3)',
          transition: 'transform 0.1s ease-out'
        }} />
        
        {/* Pulsing Triangle */}
        <div style={{
          width: 0,
          height: 0,
          borderLeft: '50px solid transparent',
          borderRight: '50px solid transparent',
          borderBottom: '86.6px solid #45b7d1',
          transform: `scale(${scale})`,
          filter: 'drop-shadow(0 10px 20px rgba(69, 183, 209, 0.3))',
          transition: 'transform 0.1s ease-out'
        }} />
      </div>
      
      <div style={{
        position: 'absolute',
        bottom: 60,
        fontSize: 24,
        color: '#ffffff',
        textAlign: 'center'
      }}>
        Spring Physics Animation
      </div>
    </AbsoluteFill>
  );
};