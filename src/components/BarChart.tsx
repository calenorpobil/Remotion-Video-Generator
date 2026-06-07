import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring } from 'remotion';

interface BarChartProps {
  frame: number;
  duration: number;
}

export const BarChart: React.FC<BarChartProps> = ({ frame, duration }) => {
  const { fps, height } = useVideoConfig();
  
  const data = [
    { month: 'Jan', value: 2039 },
    { month: 'Feb', value: 2160 },
    { month: 'Mar', value: 2327 },
    { month: 'Apr', value: 2426 },
    { month: 'May', value: 2634 },
    { month: 'Jun', value: 2672 }
  ];

  const minVal = 2000;
  const maxVal = 2800;
  const valRange = maxVal - minVal;
  const chartHeight = height - 200;
  const barWidth = 60;
  const barGap = 20;

  return (
    <AbsoluteFill style={{
      backgroundColor: '#1a1a1a',
      padding: 40,
      display: 'flex',
      flexDirection: 'column'
    }}>
      <div style={{
        fontSize: 32,
        fontWeight: 'bold',
        color: '#ffffff',
        marginBottom: 30,
        textAlign: 'center'
      }}>
        Monthly Sales Data
      </div>

      <div style={{
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'space-around',
        height: chartHeight,
        borderLeft: '2px solid #444',
        borderBottom: '2px solid #444',
        paddingLeft: 20,
        paddingBottom: 20
      }}>
        {data.map((item, i) => {
          const progress = spring({
            frame: frame - i * 5 - 10,
            fps,
            config: { damping: 18, stiffness: 80 },
            durationInFrames: duration
          });

          const barHeight = ((item.value - minVal) / valRange) * chartHeight * progress;

          return (
            <div key={item.month} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: barWidth }}>
              <div style={{
                width: barWidth - 20,
                height: Math.max(0, barHeight),
                backgroundColor: '#00d2ff',
                borderRadius: '4px 4px 0 0',
                marginBottom: 5,
                boxShadow: '0 4px 8px rgba(0, 210, 255, 0.3)',
                transition: 'height 0.1s ease-out'
              }} />
              <div style={{
                fontSize: 14,
                color: '#888',
                fontWeight: 'bold'
              }}>
                {item.month}
              </div>
              <div style={{
                fontSize: 12,
                color: '#666',
                marginTop: 4
              }}>
                ${item.value}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{
        position: 'absolute',
        bottom: 20,
        left: 40,
        fontSize: 14,
        color: '#666'
      }}>
        Using spring animations for smooth bar growth
      </div>
    </AbsoluteFill>
  );
};