import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  staticFile,
  Img,
  Easing,
  Audio,
} from "remotion";

/**
 * BackgroundVideo - Circus themed video with layered animations
 *
 * All images are designed to overlay perfectly - centered and same size.
 *
 * Layer sequence with smooth easing:
 * 1. "Fondo circo" - Fades in from black (0s - 0.67s)
 * 2. "Mascara" - Fades in together with Fondo (0s - 0.67s)
 * 3. "Title" - Fades in and zooms in slowly (0s - 1s)
 * 4. "Willy" - Moves from right to left (0.5s - 1.83s, overlaps with Title)
 * 5. "Subtitle" - Fades in and moves upwards (1.26s - 2.26s)
 */

export const BackgroundVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  // Smooth fade duration: ~0.67 seconds (2/3 of a second)
  const fadeDuration = (6 / 3) * fps;

  // Delay for all animations except Fondo and Mascara
  const delay = 0.8 * fps;

  // Layer 1: Fondo circo (Background) - Fades in from black starting at frame 0
  // Using smooth easing for a more natural fade
  const fondoOpacity = interpolate(frame, [0, fadeDuration], [0, 1], {
    easing: Easing.inOut(Cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Layer 2: Mascara (Mask) - Fades in starting 0.5 seconds BEFORE Fondo, lasts 1 second longer
  const mascaraStart = -0.7 * fps;
  const mascaraOpacity = interpolate(frame, [mascaraStart, mascaraStart + fadeDuration + 1 * fps], [0, 1], {
    easing: Easing.inOut(Cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Layer 3: Title - Fades in and zooms in from upper-left third to center
  // Smooth fade in over 1s, smooth zoom/translate over 1.5s
  const titleOpacity = interpolate(frame, [delay, delay + 1 * fps], [0, 1], {
    easing: Easing.inOut(Cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleScale = interpolate(frame, [delay, delay + 1.5 * fps], [0.5, 1], {
    easing: Easing.out(Cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Start position: upper-left third (16.67%, 16.67%), end position: center (50%, 50%)
  const titleStartX = 40.33; // percent
  const titleStartY = 50.33; // percent
  const titleEndX = 50; // percent (center)
  const titleEndY = 50; // percent (center)
  const titleX = interpolate(frame, [delay, delay + 1.5 * fps], [titleStartX, titleEndX], {
    easing: Easing.out(Cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleY = interpolate(frame, [delay, delay + 1.5 * fps], [titleStartY, titleEndY], {
    easing: Easing.out(Cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Layer 4: Willy - Moves from right to left, starts 0.5s after Title + delay
  // Smooth slide with easing
  const willyStart = 0.7 * fps + delay;
  const willyDuration = (4 / 3) * fps; // ~1.33 seconds
  const willyOpacity = interpolate(
    frame,
    [willyStart, willyStart + fadeDuration],
    [0, 1],
    {
      easing: Easing.inOut(Cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const willyX = interpolate(
    frame,
    [willyStart, willyStart + willyDuration],
    [width * 0.5, 0],
    {
      easing: Easing.out(Cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  // Layer 5: Subtitle - Fades in and moves up starting at 1.46 seconds + delay (0.2s later, 0.3s faster)
  const subtitleStart = 1.46 * fps + delay;
  const subtitleDuration = 1.7 * fps; // 1.7 seconds (0.3s faster)
  const subtitleOpacity = interpolate(
    frame,
    [subtitleStart, subtitleStart + fadeDuration],
    [0, 1],
    {
      easing: Easing.inOut(Cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const subtitleY = interpolate(
    frame,
    [subtitleStart, subtitleStart + subtitleDuration],
    [height * 0.5, 0],
    {
      easing: Easing.out(Cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  // Common style for full-screen centered overlay
  const overlayStyle: React.CSSProperties = {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  };

  // Image style - full screen, centered
  const imageStyle: React.CSSProperties = {
    width: "100%",
    height: "100%",
    objectFit: "contain",
  };

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      {/* Background Audio - Wonkas mix */}
      <Audio src={staticFile("audio/Wonkas mix.mp3")} volume={0.3} />
      {/* Layer 1: Fondo circo (Circus Background) - Full screen, enlarged 4% */}
      <div
        style={{
          ...overlayStyle,
          opacity: fondoOpacity,
          zIndex: 1,
          transform: "scale(1.04)",
        }}
      >
        <Img src={staticFile("images/Willy/Fondo circo.png")} style={imageStyle} />
      </div>

      {/* Layer 2: Mascara (Mask overlay) - Full screen, 80% opacity, enlarged 4% */}
      <div
        style={{
          ...overlayStyle,
          opacity: mascaraOpacity * 0.75,
          zIndex: 2,
          transform: "scale(1.04)",
        }}
      >
        <Img src={staticFile("images/Willy/Mascara.png")} style={imageStyle} />
      </div>

      {/* Layer 3: Title - Fade in and zoom in from upper-left third to center, enlarged 4% */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          opacity: titleOpacity,
          transform: `translate(${titleX - 50}%, ${titleY - 50}%) scale(${titleScale})`,
          zIndex: 3,
        }}
      >
        <Img src={staticFile("images/Willy/Title.png")} style={imageStyle} />
      </div>

      {/* Layer 4: Willy - Moves from right to left to center, enlarged 4% */}
      <div
        style={{
          ...overlayStyle,
          opacity: willyOpacity,
          transform: `translateX(${willyX}px) scale(1.04)`,
          zIndex: 4,
        }}
      >
        <Img src={staticFile("images/Willy/Willy.png")} style={imageStyle} />
      </div>

      {/* Layer 5: Subtitle - Fades in and moves up to center, enlarged 4% */}
      <div
        style={{
          ...overlayStyle,
          opacity: subtitleOpacity,
          transform: `translateY(${subtitleY}px)`,
          zIndex: 5,
        }}
      >
        <Img src={staticFile("images/Willy/Subtitle.png")} style={imageStyle} />
      </div>
    </AbsoluteFill>
  );
};

// Cubic easing function for smoother animations
function Cubic(t: number): number {
  return t * t * t;
}