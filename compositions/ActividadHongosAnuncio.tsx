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

// Anuncio para actividad del día 21 - Vertical format (1080x1920)
// 3 slides + intro + outro
// Targeted to parents for children activity
export const ActividadHongosAnuncio: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Intro slide
  const introDuration = 3 * fps;
  
  // Outro slide  
  const outroStartFrame = 2700 - (3 * fps);
  
  // Main content: 3 slides
  const contentStartFrame = introDuration;
  const contentEndFrame = 2700 - (3 * fps);
  const contentDuration = contentEndFrame - contentStartFrame;
  const slideDuration = contentDuration / 3;

  // 3 slides with captions for the activity announcement
  const slides = [
    { 
      text: "¡Vive la magia de los hongos!", 
      image: "images/hongos-infantil-10.png",
      subtitle: "Una experiencia única para niños"
    },
    { 
      text: "Aprende y diviertete explorando", 
      image: "images/Presentación Reino hongos infantil-8.png",
      subtitle: "Actividad diseñada para niños de 5 a 10 años"
    },
    { 
      text: "¡No te pierdas esta aventura!", 
      image: "images/IMG_20230728_185608_1.jpg",
      subtitle: "Cupos limitados - Apunta a tu niño"
    }
  ];

  // Determine which phase we're in
  const isIntro = frame < introDuration;
  const isOutro = frame >= outroStartFrame;
  
  // Calculate slide index during content phase
  const contentFrame = frame - contentStartFrame;
  const slideIndex = isIntro ? -1 : (isOutro ? -1 : Math.min(Math.floor(contentFrame / slideDuration), slides.length - 1));
  const currentSlide = isIntro || isOutro ? null : slides[slideIndex];
  
  // Slide fade timing
  const slideStartFrame = contentStartFrame + (slideIndex * slideDuration);
  const fadeInFrames = fps;
  const fadeOutFrames = fps;
  
  // Slide opacity
  const slideOpacity = isIntro || isOutro ? 0 : interpolate(
    frame,
    [slideStartFrame, slideStartFrame + fadeInFrames, slideStartFrame + slideDuration - fadeOutFrames, slideStartFrame + slideDuration],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Image transition
  const showImage = !isIntro && !isOutro;
  const imageOpacity = showImage ? interpolate(
    contentFrame % slideDuration,
    [0, fps, slideDuration - fps, slideDuration],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  ) : 0;

  // Image zoom animation
  const imageScale = isIntro || isOutro ? 1 : interpolate(
    contentFrame % slideDuration,
    [0, slideDuration],
    [1.0, 1.1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Audio fade in (1 second) and fade out (4 seconds)
  const audioVolume = interpolate(
    frame,
    [0, 30, 2670, 2700],
    [0, 0.25, 0.25, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Intro/Outro opacity
  const introOutroOpacity = isIntro 
    ? interpolate(frame, [0, fps, introDuration - fps, introDuration], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : (isOutro ? interpolate(frame, [outroStartFrame, outroStartFrame + fps, 2700 - fps, 2700], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0a" }}>
      {/* Background Music with fade in/out - Plantasia by Mort Garson */}
      <Audio
        src={staticFile("audio/(Mother Earth_s) Plantasia -- Mort Garson (1976) Full Album-l0vrsO3_HpU.opus")}
        volume={audioVolume}
        startFrom={0}
      />
      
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
          src={staticFile(isIntro ? "images/IMG_20230728_185608_1.jpg" : (isOutro ? "images/🏭Cultivo de Setas Profesional-242.jpg" : (currentSlide ? currentSlide.image : "images/IMG_20230728_185608_1.jpg")))}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </div>
      
      {/* Main image display with zoom animation - only show during content phase */}
      {showImage && currentSlide && (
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
            src={staticFile(currentSlide.image)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </div>
      )}
      
      {/* Slide text - centered */}
      {currentSlide && (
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
            opacity: slideOpacity,
          }}
        >
          <div style={{ fontSize: 64, fontWeight: 700, marginBottom: "30px", fontFamily: "system-ui, -apple-system, sans-serif", textShadow: "6px 6px 20px rgba(0,0,0,0.95)" }}>
            {currentSlide.text}
          </div>
          <div style={{ fontSize: 36, fontWeight: 400, fontFamily: "system-ui, -apple-system, sans-serif", textShadow: "4px 4px 15px rgba(0,0,0,0.95)" }}>
            {currentSlide.subtitle}
          </div>
        </div>
      )}
      
      {/* Intro slide */}
      {isIntro && (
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
            opacity: introOutroOpacity,
          }}
        >
          <div style={{ fontSize: 64, fontWeight: 700, marginBottom: "40px", fontFamily: "system-ui, -apple-system, sans-serif", textShadow: "6px 6px 20px rgba(0,0,0,0.95)" }}>
            ¡Descubre el Mundo Mágico!
          </div>
          <div style={{ fontSize: 42, fontWeight: 400, fontFamily: "system-ui, -apple-system, sans-serif", textShadow: "6px 6px 20px rgba(0,0,0,0.95)" }}>
            Una aventura incredible<br/>para los más pequeños
          </div>
        </div>
      )}
      
      {/* Outro slide - Call to action for parents */}
      {isOutro && (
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
            opacity: introOutroOpacity,
          }}
        >
          <div style={{ fontSize: 64, fontWeight: 700, marginBottom: "40px", fontFamily: "system-ui, -apple-system, sans-serif", textShadow: "6px 6px 20px rgba(0,0,0,0.95)" }}>
            ¡Apunta a tu niño!
          </div>
          <div style={{ fontSize: 42, fontWeight: 400, fontFamily: "system-ui, -apple-system, sans-serif", textShadow: "6px 6px 20px rgba(0,0,0,0.95)" }}>
            Actividad especial día 21<br/>
            ¡No te lo pierdas! Cupos limitados.
          </div>
        </div>
      )}
      
      {/* Logo in bottom-right - simple circle frame */}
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
          src={staticFile("images/ava1.png")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};