import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

interface StarData {
  depth: number;
  startX: number;
  startY: number;
  size: number;
  colorHue: number;
  twinkleSpeed: number;
  speed: number;
  directionX: number;
  directionY: number;
}

const CosmicAnimation: React.FC<{
  frame: number;
  fps: number;
  starsData: StarData[];
}> = ({ frame, fps, starsData }) => {
  const stars = [];

  // Create 50 moving stars with 3D depth system
  for (let i = 0; i < starsData.length; i++) {
    const star = starsData[i];

    // Calculate movement based on frame and speed
    const x = (star.startX + frame * star.speed * star.directionX * 10) % 100;
    const y = (star.startY + frame * star.speed * star.directionY * 10) % 100;

    // Calculate 3D perspective effects
    const perspectiveScale = 1.0 + star.depth * 0.5;
    const perspectiveOpacity = 0.3 + star.depth * 0.7;

    // Calculate twinkle effect
    const twinkle = Math.sin(frame * star.twinkleSpeed + i) * 0.5 + 0.5;
    const opacity = perspectiveOpacity * (0.5 + twinkle * 0.5);

    stars.push(
      <div
        key={i}
        style={{
          position: "absolute",
          left: `${x}%`,
          top: `${y}%`,
          width: `${star.size}px`,
          height: `${star.size}px`,
          backgroundColor: `hsla(${star.colorHue}, 100%, 80%, ${opacity})`,
          borderRadius: "50%",
          transform: `
            scale(${perspectiveScale})
            translateZ(${star.depth * 100}px)
          `,
          transformStyle: "preserve-3d",
          perspective: "1000px",
          boxShadow: `
            0 0 ${star.size * 2 * perspectiveScale}px hsla(${star.colorHue}, 100%, 80%, ${opacity * 1.5}),
            0 0 ${star.size * 4 * perspectiveScale}px hsla(${star.colorHue}, 100%, 60%, ${opacity * 1.0}),
            0 0 ${star.size * 6 * perspectiveScale}px hsla(${star.colorHue}, 100%, 40%, ${opacity * 0.7}),
            0 0 ${star.size * 8 * perspectiveScale}px hsla(${star.colorHue}, 100%, 20%, ${opacity * 0.4})
          `,
          animation: `twinkle ${6 + Math.random() * 8}s infinite`,
        }}
      />,
    );
  }

  return <>{stars}</>;
};

export const CosmicBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Create star data once and cache it
  const starsData = React.useMemo<StarData[]>(() => {
    const stars: StarData[] = [];
    for (let i = 0; i < 50; i++) {
      const depth = 0.1 + Math.random() * 0.9;
      const baseSize = 4 + Math.random() * 8;
      const size = baseSize * (0.5 + depth * 1.5);

      stars.push({
        depth,
        startX: Math.random() * 100,
        startY: Math.random() * 100,
        size,
        colorHue: Math.random() * 360,
        twinkleSpeed: 0.01 + Math.random() * 0.03,
        speed: (0.001 + Math.random() * 0.005) * 3,
        directionX: -1,
        directionY: 1,
      });
    }
    return stars;
  }, []);

  return (
    <AbsoluteFill style={{ backgroundColor: "#050510" }}>
      <CosmicAnimation frame={frame} fps={fps} starsData={starsData} />
    </AbsoluteFill>
  );
};