import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  staticFile,
} from "remotion";

interface Floating3DShapesProps {
  frame: number;
  fps: number;
}

const Floating3DShapes: React.FC<Floating3DShapesProps> = ({ frame, fps }) => {
  const shapes = [];

  for (let i = 0; i < 15; i++) {
    const rotationSpeed = 0.02 + i * 0.002;
    const floatSpeed = 0.05 + i * 0.01;
    const size = 20 + i * 10;

    shapes.push(
      <div
        key={i}
        style={{
          position: "absolute",
          top: `${20 + Math.sin(frame * floatSpeed + i) * 30}%`,
          left: `${10 + Math.cos(frame * floatSpeed * 0.8 + i) * 40}%`,
          width: `${size}px`,
          height: `${size}px`,
          backgroundColor: `hsla(${i * 24}, 70%, 50%, 0.3)`,
          transform: `
            rotateX(${frame * rotationSpeed}deg)
            rotateY(${frame * rotationSpeed * 1.5}deg)
            rotateZ(${frame * rotationSpeed * 0.8}deg)
            translateZ(${Math.sin(frame * 0.05 + i) * 100}px)
          `,
          transformStyle: "preserve-3d",
          borderRadius: i % 3 === 0 ? "50%" : i % 3 === 1 ? "0" : "5px",
          boxShadow: `0 0 20px hsla(${i * 24}, 70%, 50%, 0.5)`,
          border: "1px solid rgba(255,255,255,0.2)",
        }}
      />,
    );
  }

  return <>{shapes}</>;
};

interface Floating3DPhotoProps {
  src: string;
  frame: number;
  fps: number;
  style?: React.CSSProperties;
}

const Floating3DPhoto: React.FC<Floating3DPhotoProps> = ({
  src,
  frame,
  fps,
  style,
}) => {
  return (
    <div
      style={{
        ...style,
        boxShadow: "0 20px 40px rgba(0,0,0,0.6)",
        borderRadius: "12px",
        overflow: "hidden",
        border: "3px solid rgba(255,255,255,0.4)",
        transformStyle: "preserve-3d",
      }}
    >
      <img
        src={src}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
        alt="3D Floating photo"
      />
      {/* 3D reflection effect */}
      <div
        style={{
          position: "absolute",
          bottom: "-20px",
          left: "0",
          width: "100%",
          height: "20px",
          background:
            "linear-gradient(to bottom, rgba(255,255,255,0.3), transparent)",
          transform: "rotateX(90deg)",
          transformOrigin: "top",
          opacity: 0.5,
        }}
      />
    </div>
  );
};

interface PhotoGallery3DAnimationProps {
  photos: string[];
  frame: number;
  fps: number;
}

const PhotoGallery3DAnimation: React.FC<PhotoGallery3DAnimationProps> = ({
  photos,
  frame,
  fps,
}) => {
  const photoDuration = 30; // frames per photo
  const transitionDuration = 20; // frames for transition

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* 3D Photo Cubes */}
      {photos.map((photo, index) => {
        const startTime = index * photoDuration;
        const endTime = startTime + photoDuration;
        const transitionStart = endTime - transitionDuration;

        // Calculate opacity for crossfade transition
        const opacity = interpolate(
          frame,
          [startTime, transitionStart, endTime],
          [0, 1, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        );

        // 3D rotation animation
        const rotationX = interpolate(frame, [startTime, endTime], [0, 360]);
        const rotationY = interpolate(frame, [startTime, endTime], [0, 180]);
        const rotationZ = interpolate(frame, [startTime, endTime], [0, 90]);

        // Floating animation
        const floatY = Math.sin(frame * 0.1 + index) * 20;
        const floatX = Math.cos(frame * 0.08 + index) * 15;

        return (
          <div
            key={index}
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              width: "400px",
              height: "300px",
              opacity,
              transform: `
                translate(-50%, -50%)
                translateY(${floatY}px)
                translateX(${floatX}px)
                rotateX(${rotationX}deg)
                rotateY(${rotationY}deg)
                rotateZ(${rotationZ}deg)
                scale(${interpolate(frame, [startTime, endTime], [0.8, 1.2])})
              `,
              transformStyle: "preserve-3d",
              perspective: "1000px",
              boxShadow: "0 20px 50px rgba(0,0,0,0.8)",
              borderRadius: "12px",
              overflow: "hidden",
              border: "4px solid rgba(255,255,255,0.3)",
            }}
          >
            <img
              src={staticFile(photo)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: "brightness(0.9) saturate(1.1)",
                transform: "translateZ(20px)",
              }}
              alt={`Photo ${index + 1}`}
            />
            {/* 3D border effect */}
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                border: "2px solid rgba(255,255,255,0.5)",
                transform: "translateZ(-10px)",
                pointerEvents: "none",
              }}
            />
          </div>
        );
      })}
      {/* Floating 3D Shapes Background */}
      <Floating3DShapes frame={frame} fps={fps} />
      {/* Title with 3D effect */}
      <div
        style={{
          position: "absolute",
          top: 50,
          left: 50,
          color: "white",
          fontSize: 72,
          fontWeight: "bold",
          textShadow:
            "4px 4px 8px rgba(0,0,0,0.8), 0 0 50px rgba(255,255,255,0.3)",
          opacity: interpolate(frame, [0, 40], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          transform: `rotateX(${interpolate(frame, [0, 120], [10, 0])}deg)`,
          transformStyle: "preserve-3d",
        }}
      >
        3D Photo Memories
      </div>
      {/* Floating photo with enhanced 3D effect */}
      <Floating3DPhoto
        src={staticFile("images/IMG_20230530_193501.jpg")}
        frame={frame}
        fps={fps}
        style={{
          position: "absolute",
          top: "15%",
          right: "5%",
          width: "250px",
          height: "auto",
          transform: `
            rotateY(${interpolate(frame, [0, 240], [0, 720])}deg)
            rotateX(${Math.sin(frame * 0.05) * 10}deg)
            translateY(${Math.sin(frame * 0.1) * 15}px)
            translateZ(50px)
          `,
          transformStyle: "preserve-3d",
          perspective: "800px",
          opacity: interpolate(frame, [60, 100], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      />
    </div>
  );
};

export const PhotoGallery3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Photo array from public/images
  const photos = [
    "images/IMG_20230530_193501.jpg",
    "images/IMG_20230723_214855.jpg",
    "images/IMG_20230728_185608_1.jpg",
    "images/IMG_20231204_100255.jpg",
    "images/IMG_20240108_130038.jpg",
    "images/IMG_20240207_115058.jpg",
    "images/IMG_20240506_131224_1.jpg",
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      <PhotoGallery3DAnimation photos={photos} frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};