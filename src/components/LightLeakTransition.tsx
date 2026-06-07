import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing } from 'remotion';

interface LightLeakTransitionProps {
  frame: number;
  duration: number;
}

export const LightLeakTransition: React.FC<LightLeakTransitionProps> = ({ frame, duration }) => {
  const { fps } = useVideoConfig();
  
  // Light leak animation
  const progress = interpolate(
    frame,
    [0, duration / 2, duration],
    [0, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) }
  );

  // Particle animation
  const particleCount = 20;
  const particles = Array.from({ length: particleCount }, (_, i) => {
    const angle = (i / particleCount) * Math.PI * 2;
    const distance = interpolate(
      frame,
      [0, duration],
      [0, 200],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );
    
    return {
      x: Math.cos(angle) * distance,
      y: Math.sin(angle) * distance,
      opacity: Math.random() * 0.8 + 0.2,
      size: Math.random() * 4 + 2
    };
  });

  return (
    <AbsoluteFill style={{
      backgroundColor: '#000000',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      overflow: 'hidden'
    }}>
      {/* Light Leak Effect */}
      <div style={{
        position: 'absolute',
        top: '-50%',
        left: '-50%',
        width: '200%',
        height: '200%',
        background: `radial-gradient(circle at ${50 + progress * 20}% ${50 - progress * 20}%, 
          rgba(255, 255, 255, ${progress * 0.8}) 0%, 
          rgba(255, 100, 100, ${progress * 0.3}) 30%, 
          rgba(100, 100, 255, ${progress * 0.2}) 60%, 
          transparent 80%)`,
        filter: 'blur(20px)',
        transform: `scale(${1 + progress * 0.5})`,
        transition: 'all 0.1s ease-out'
      }} />

      {/* Central Glow */}
      <div style={{
        width: 400,
        height: 400,
        borderRadius: '50%',
        background: `radial-gradient(circle, 
          rgba(255, 255, 255, ${progress * 0.9}) 0%, 
          rgba(255, 200, 100, ${progress * 0.6}) 40%, 
          rgba(255, 100, 100, ${progress * 0.4}) 70%, 
          transparent 100%)`,
        boxShadow: `0 0 ${100 * progress}px rgba(255, 200, 100, ${progress * 0.8})`,
        transform: `scale(${0.5 + progress * 1.5})`,
        transition: 'all 0.1s ease-out'
      }} />

      {/* Animated Particles */}
      <div style={{ position: 'relative', width: 400, height: 400 }}>
        {particles.map((particle, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: `50%`,
              top: `50%`,
              width: particle.size,
              height: particle.size,
              backgroundColor: `hsl(${i * 18}, 100%, 50%)`,
              borderRadius: '50%',
              transform: `translate(${particle.x}px, ${particle.y}px)`,
              opacity: particle.opacity * progress,
              boxShadow: `0 0 10px hsl(${i * 18}, 100%, 50%)`,
              transition: 'all 0.1s ease-out'
            }}
          />
        ))}
      </div>

      {/* Text Overlay */}
      <div style={{
        position: 'absolute',
        bottom: 80,
        fontSize: 28,
        color: '#ffffff',
        textAlign: 'center',
        textShadow: '0 4px 8px rgba(0,0,0,0.8)'
      }}>
        Light Leak Transition Effect
      </div>

      {/* Scan Lines */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: `linear-gradient(
          to bottom,
          transparent,
          transparent 50%,
          rgba(255,255,255,0.05) 50%,
          rgba(255,255,255,0.05)
        )`,
        backgroundSize: '100% 4px',
        opacity: progress * 0.5,
        pointerEvents: 'none'
      }} />
    </AbsoluteFill>
  );
};