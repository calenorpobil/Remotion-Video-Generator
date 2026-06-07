import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing } from 'remotion';

interface DynamicMetadataDemoProps {
  frame: number;
  duration: number;
  data: {
    title: string;
    subtitle: string;
    color: string;
    items: string[];
  };
}

export const DynamicMetadataDemo: React.FC<DynamicMetadataDemoProps> = ({ 
  frame, 
  duration, 
  data 
}) => {
  const { fps } = useVideoConfig();
  
  // Animate background color change
  const colorProgress = interpolate(
    frame,
    [0, duration / 2, duration],
    [0, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin) }
  );

  // Title reveal animation
  const titleReveal = interpolate(
    frame,
    [0, 30, 60],
    [0, 1, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Item list animation
  const itemAnimations = data.items.map((_, i) => {
    const delay = i * 10;
    return interpolate(
      frame - delay,
      [0, 30],
      [0, 1],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );
  });

  return (
    <AbsoluteFill style={{
      background: `linear-gradient(135deg, 
        ${data.color} ${colorProgress * 50}%, 
        #1a1a1a ${colorProgress * 50 + 50}%)`,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 40
    }}>
      {/* Animated Background Pattern */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: `radial-gradient(circle at ${50 + colorProgress * 20}% ${50 - colorProgress * 20}%, 
          rgba(255,255,255,0.1) 0%, 
          transparent 50%)`,
        opacity: colorProgress * 0.5
      }} />

      {/* Title */}
      <div style={{
        fontSize: 48,
        fontWeight: 'bold',
        color: '#ffffff',
        marginBottom: 20,
        opacity: titleReveal,
        transform: `translateY(${(1 - titleReveal) * 20}px)`,
        transition: 'all 0.1s ease-out'
      }}>
        {data.title}
      </div>

      {/* Subtitle */}
      <div style={{
        fontSize: 24,
        color: '#cccccc',
        marginBottom: 60,
        opacity: titleReveal,
        transform: `translateY(${(1 - titleReveal) * 10}px)`,
        transition: 'all 0.1s ease-out'
      }}>
        {data.subtitle}
      </div>

      {/* Dynamic List Items */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
        alignItems: 'flex-start',
        maxWidth: 600
      }}>
        {data.items.map((item, i) => (
          <div
            key={i}
            style={{
              fontSize: 20,
              color: '#ffffff',
              opacity: itemAnimations[i],
              transform: `translateX(${(1 - itemAnimations[i]) * -30}px)`,
              transition: 'all 0.2s ease-out',
              display: 'flex',
              alignItems: 'center',
              gap: 15
            }}
          >
            <div style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              backgroundColor: data.color,
              opacity: itemAnimations[i]
            }} />
            {item}
          </div>
        ))}
      </div>

      {/* Footer */}
      <div style={{
        position: 'absolute',
        bottom: 40,
        fontSize: 14,
        color: '#888888',
        textAlign: 'center'
      }}>
        Dynamic metadata allows for data-driven compositions
      </div>
    </AbsoluteFill>
  );
};