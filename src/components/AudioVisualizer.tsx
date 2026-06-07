import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate } from 'remotion';

interface AudioVisualizerProps {
  frame: number;
  duration: number;
}

export const AudioVisualizer: React.FC<AudioVisualizerProps> = ({ frame, duration }) => {
  const { fps, width, height } = useVideoConfig();
  
  // Simulate audio frequency data
  const getAudioData = (currentFrame: number) => {
    const baseFreq = Math.sin(currentFrame * 0.1) * 0.5 + 0.5;
    const midFreq = Math.sin(currentFrame * 0.3) * 0.3 + 0.3;
    const highFreq = Math.sin(currentFrame * 0.5) * 0.2 + 0.2;
    
    return [
      baseFreq * (1 + Math.sin(currentFrame * 0.05)),
      midFreq * (1 + Math.cos(currentFrame * 0.08)),
      highFreq * (1 + Math.sin(currentFrame * 0.12)),
      baseFreq * 0.8,
      midFreq * 0.9,
      highFreq * 1.1,
      baseFreq * 0.7,
      midFreq * 1.2,
      highFreq * 0.8,
      baseFreq * 1.1
    ];
  };

  const audioData = getAudioData(frame);
  const barCount = audioData.length;
  const barWidth = (width - 100) / barCount - 10;
  const maxBarHeight = height - 200;

  return (
    <AbsoluteFill style={{
      backgroundColor: '#000000',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center'
    }}>
      <div style={{
        fontSize: 36,
        fontWeight: 'bold',
        color: '#ffffff',
        marginBottom: 40,
        textShadow: '0 0 20px #00d2ff'
      }}>
        Audio Spectrum Visualizer
      </div>

      <div style={{
        display: 'flex',
        alignItems: 'flex-end',
        gap: 10,
        height: maxBarHeight,
        width: width - 100
      }}>
        {audioData.map((value, i) => {
          const barHeight = Math.max(0, value * maxBarHeight);
          const hue = (i / barCount) * 360;
          
          return (
            <div
              key={i}
              style={{
                width: barWidth,
                height: barHeight,
                backgroundColor: `hsl(${hue}, 100%, 50%)`,
                borderRadius: '4px 4px 0 0',
                boxShadow: `0 0 10px hsl(${hue}, 100%, 50%)`,
                transition: 'height 0.05s ease-out',
                animation: `pulse ${0.5 + i * 0.1}s infinite ease-in-out`
              }}
            />
          );
        })}
      </div>

      <div style={{
        position: 'absolute',
        bottom: 40,
        fontSize: 16,
        color: '#666',
        textAlign: 'center'
      }}>
        Simulated audio visualization using sine waves
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scaleY(1); }
          50% { transform: scaleY(1.2); }
        }
      `}</style>
    </AbsoluteFill>
  );
};