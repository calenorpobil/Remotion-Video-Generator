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

// Vídeo publicitario para el Manual de Cultivo de Psilocybe Cubensis
// Vertical format (1080x1920) - 30 segundos
// Formato: Intro (3s) + 8 slides (3s cada uno) + Outro (3s)
export const PsilocybeAnuncio: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Duración total: 30 segundos (900 frames)
  // Intro: 3s (90 frames), Outro: 3s (90 frames), Contenido: 24s (720 frames)
  const introDuration = 3 * fps;
  const outroStartFrame = 900 - (3 * fps);
  
  // Main content: 8 slides de 3 segundos cada uno
  const contentStartFrame = introDuration;
  const contentEndFrame = 900 - (3 * fps);
  const contentDuration = contentEndFrame - contentStartFrame;
  const slideDuration = contentDuration / 8; // 90 frames por slide (3 segundos)

  // 8 slides con captions publicitarios basados en el guión de 30 segundos
  const slides = [
    { 
      text: "Aprende a cultivar setas en casa", 
      image: "images/fromdoc/🏭Cultivo de Setas Profesional.pdf/🏭Cultivo de Setas Profesional-2.jpg"
    },
    { 
      text: "Manual paso a paso para principiantes", 
      image: "images/fromdoc/🏭Cultivo de Setas Profesional.pdf/🏭Cultivo de Setas Profesional-24.jpg"
    },
    { 
      text: "Materiales sencillos y económicos", 
      image: "images/fromdoc/🏭Cultivo de Setas Profesional.pdf/🏭Cultivo de Setas Profesional-31.jpg"
    },
    { 
      text: "Técnica Monotube explicada", 
      image: "images/fromdoc/🏭Cultivo de Setas Profesional.pdf/🏭Cultivo de Setas Profesional-33.jpg"
    },
    { 
      text: "Del spawn a la cosecha", 
      image: "images/fromdoc/🏭Cultivo de Setas Profesional.pdf/🏭Cultivo de Setas Profesional-35.jpg"
    },
    { 
      text: "Resultados profesionales", 
      image: "images/fromdoc/🏭Cultivo de Setas Profesional.pdf/🏭Cultivo de Setas Profesional-36.jpg"
    },
    { 
      text: "Tu guía de micología", 
      image: "images/fromdoc/🏭Cultivo de Setas Profesional.pdf/🏭Cultivo de Setas Profesional-38.jpg"
    },
    { 
      text: "¡Consigue el manual ahora!", 
      image: "images/fromdoc/🏭Cultivo de Setas Profesional.pdf/🏭Cultivo de Setas Profesional-58.jpg"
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
          src={staticFile(isIntro ? "images/fromdoc/🏭Cultivo de Setas Profesional.pdf/🏭Cultivo de Setas Profesional-2.jpg" : (isOutro ? "images/fromdoc/🏭Cultivo de Setas Profesional.pdf/🏭Cultivo de Setas Profesional-58.jpg" : (currentSlide ? currentSlide.image : "images/fromdoc/🏭Cultivo de Setas Profesional.pdf/🏭Cultivo de Setas Profesional-2.jpg")))}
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
      
      {/* Slide text - centered, optimized for advertising */}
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
            Cultiva Tus Propios Hongos
          </div>
          <div style={{ fontSize: 42, fontWeight: 400, fontFamily: "system-ui, -apple-system, sans-serif", textShadow: "6px 6px 20px rgba(0,0,0,0.95)" }}>
            La guía definitiva para principiantes<br/>
            Por Rodri Escobar
          </div>
        </div>
      )}
      
      {/* Outro slide - Call to action */}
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
            ¡Consigue el Manual Ahora!
          </div>
          <div style={{ fontSize: 42, fontWeight: 400, fontFamily: "system-ui, -apple-system, sans-serif", textShadow: "6px 6px 20px rgba(0,0,0,0.95)" }}>
            Link en bio - Cultiva tu propia magia<br/>
            El documento que necesitas está aquí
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