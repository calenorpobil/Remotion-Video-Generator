import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  staticFile,
  Img,
  Audio,
} from "remotion";
import type { VideoProps, Slide } from "./schemas";

// Helper to get slide start frame
const getSlideStartFrame = (slides: Slide[], index: number, fps: number): number => {
  let startFrame = 0;
  for (let i = 0; i < index; i++) {
    startFrame += slides[i].duration * fps;
  }
  return startFrame;
};

// Helper to get total duration in frames
const getTotalDuration = (slides: Slide[], fps: number): number => {
  return slides.reduce((total, slide) => total + slide.duration * fps, 0);
};

// Intro Slide Component
const IntroSlide: React.FC<{
  slide: Slide;
  opacity: number;
}> = ({ slide, opacity }) => {
  return (
    <div
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        width: "90%",
        textAlign: "center",
        color: "#ffffff",
        zIndex: 10,
        opacity,
      }}
    >
      <div
        style={{
          fontSize: 64,
          fontWeight: 700,
          marginBottom: "40px",
          fontFamily: "system-ui, -apple-system, sans-serif",
          textShadow: "6px 6px 20px rgba(0,0,0,0.95)",
        }}
      >
        {slide.text}
      </div>
      <div
        style={{
          fontSize: 42,
          fontWeight: 400,
          fontFamily: "system-ui, -apple-system, sans-serif",
          textShadow: "6px 6px 20px rgba(0,0,0,0.95)",
          whiteSpace: "pre-line",
        }}
      >
        {slide.subtitle || ""}
      </div>
    </div>
  );
};

// Content Slide Component
const ContentSlide: React.FC<{
  slide: Slide;
  frame: number;
  fps: number;
  durationInFrames: number;
}> = ({ slide, frame, fps, durationInFrames }) => {
  // Caption fade timing
  const fadeInFrames = fps;
  const fadeOutFrames = fps;

  // Caption opacity
  const captionOpacity = interpolate(
    frame,
    [0, fadeInFrames, durationInFrames - fadeOutFrames, durationInFrames],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Image opacity
  const imageOpacity = interpolate(
    frame,
    [0, fps, durationInFrames - fps, durationInFrames],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Image zoom animation
  const imageScale = interpolate(
    frame,
    [0, durationInFrames],
    [1.0, 1.1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <>
      {/* Main image display with zoom animation */}
      <div
        style={{
          position: "absolute",
          top: "10%",
          left: "5%",
          width: "90%",
          height: "65%",
          overflow: "hidden",
          boxShadow: "0 4px 12px rgba(0,0,0,0.16)",
          zIndex: 5,
          opacity: imageOpacity,
          transform: `scale(${imageScale})`,
        }}
      >
        <Img
          src={staticFile(slide.image)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </div>

      {/* Caption text */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: "90%",
          textAlign: "center",
          color: "#ffffff",
          fontSize: 64,
          fontWeight: 700,
          fontFamily: "system-ui, -apple-system, sans-serif",
          textShadow: "6px 6px 20px rgba(0,0,0,0.95)",
          zIndex: 10,
          opacity: captionOpacity,
        }}
      >
        {slide.text}
      </div>
    </>
  );
};

// Outro Slide Component
const OutroSlide: React.FC<{
  slide: Slide;
  opacity: number;
}> = ({ slide, opacity }) => {
  return (
    <div
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        width: "90%",
        textAlign: "center",
        color: "#ffffff",
        zIndex: 10,
        opacity,
      }}
    >
      <div
        style={{
          fontSize: 64,
          fontWeight: 700,
          marginBottom: "40px",
          fontFamily: "system-ui, -apple-system, sans-serif",
          textShadow: "6px 6px 20px rgba(0,0,0,0.95)",
        }}
      >
        {slide.text}
      </div>
      <div
        style={{
          fontSize: 42,
          fontWeight: 400,
          fontFamily: "system-ui, -apple-system, sans-serif",
          textShadow: "6px 6px 20px rgba(0,0,0,0.95)",
          whiteSpace: "pre-line",
        }}
      >
        {slide.subtitle || ""}
      </div>
    </div>
  );
};

// Main Video Composition
export const MushroomVideo: React.FC<VideoProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const { slides, audio, logo } = props;

  // Find current slide index
  let currentSlideIndex = 0;
  let accumulatedFrames = 0;
  for (let i = 0; i < slides.length; i++) {
    const slideFrames = slides[i].duration * fps;
    if (frame < accumulatedFrames + slideFrames) {
      currentSlideIndex = i;
      break;
    }
    accumulatedFrames += slideFrames;
    if (i === slides.length - 1) {
      currentSlideIndex = i;
    }
  }

  const currentSlide = slides[currentSlideIndex];
  const slideStartFrame = getSlideStartFrame(slides, currentSlideIndex, fps);
  const slideFrame = frame - slideStartFrame;
  const slideDurationInFrames = currentSlide.duration * fps;

  // Audio fade in (1 second) and fade out (4 seconds)
  const audioVolume = interpolate(
    frame,
    [0, 30, durationInFrames - 120, durationInFrames],
    [0, 0.25, 0.25, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Intro/Outro fade effect
  const fadeInOutOpacity = interpolate(
    slideFrame,
    [0, fps, slideDurationInFrames - fps, slideDurationInFrames],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Get background image (current slide's image or first/last for intro/outro)
  const getBackgroundImage = () => {
    if (currentSlide.type === "intro" && slides.length > 1) {
      return slides[1].image;
    }
    if (currentSlide.type === "outro" && slides.length > 1) {
      return slides[slides.length - 2].image;
    }
    return currentSlide.image;
  };

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0a" }}>
      {/* Background Music with fade in/out */}
      {audio && (
        <Audio src={staticFile(audio)} volume={audioVolume} startFrom={0} />
      )}

      {/* Dark blurred background - always visible */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          filter: "blur(20px)",
          opacity: 0.4,
          zIndex: 1,
        }}
      >
        <Img
          src={staticFile(getBackgroundImage())}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </div>

      {/* Render current slide based on type */}
      {currentSlide.type === "intro" && (
        <IntroSlide slide={currentSlide} opacity={fadeInOutOpacity} />
      )}
      {currentSlide.type === "content" && (
        <ContentSlide
          slide={currentSlide}
          frame={slideFrame}
          fps={fps}
          durationInFrames={slideDurationInFrames}
        />
      )}
      {currentSlide.type === "outro" && (
        <OutroSlide slide={currentSlide} opacity={fadeInOutOpacity} />
      )}

      {/* Logo in bottom-right */}
      {logo && (
        <div
          style={{
            position: "absolute",
            bottom: "40px",
            right: "40px",
            width: "180px",
            height: "180px",
            borderRadius: "50%",
            overflow: "hidden",
            boxShadow: "0 4px 15px rgba(0,0,0,0.25)",
            zIndex: 20,
          }}
        >
          <Img
            src={staticFile(logo)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </div>
      )}
    </AbsoluteFill>
  );
};