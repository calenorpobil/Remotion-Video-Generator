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

// Reino Hongos Infantil Video - Vertical format (1080x1920)
// 1:30 minute video with intro, 15 captions, and outro
// Targeted to parents for activity on day 21
export const ReinoHongosInfantil: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Intro slide
  const introDuration = 3 * fps;
  
  // Outro slide  
  const outroStartFrame = 2700 - (3 * fps);
  const outroDuration = 3 * fps;
  
  // Main content: 15 captions
  const contentStartFrame = introDuration;
  const contentEndFrame = 2700 - outroDuration;
  const contentDuration = contentEndFrame - contentStartFrame;
  const captionDuration = contentDuration / 15;

  // Script captions in Spanish for children - focused on activity sign-up (15 total)
  const captions = [
    { text: "Los hongos son organismos vivos fascinantes", image: "Presentación Reino hongos infantil-0.png" },
    { text: "Existen miles de tipos de hongos en la naturaleza", image: "Presentación Reino hongos infantil-1.png" },
    { text: "Algunos hongos son muy coloridos y llamativos", image: "Presentación Reino hongos infantil-2.png" },
    { text: "Los hongos crecen en lugares húmedos y oscuros", image: "Presentación Reino hongos infantil-3.png" },
    { text: "El cuerpo del hongo se llama micelio", image: "Presentación Reino hongos infantil-4.png" },
    { text: "Las setas son los frutos de los hongos", image: "Presentación Reino hongos infantil-5.png" },
    { text: "Los hongos ayudan a descomponer la materia orgánica", image: "Presentación Reino hongos infantil-6.png" },
    { text: "Algunos hongos son comestibles y deliciosos", image: "Presentación Reino hongos infantil-7.png" },
    { text: "Los hongos pueden ser medicinales", image: "Presentación Reino hongos infantil-8.png" },
    { text: "Los hongos forman redes bajo la tierra", image: "Presentación Reino hongos infantil-9.png" },
    { text: "Las esporas ayudan a los hongos a reproducirse", image: "Presentación Reino hongos infantil-10.png" },
    { text: "Podemos encontrar hongos en el bosque", image: "Presentación Reino hongos infantil-11.png" },
    { text: "Los hongos son importantes para el ecosistema", image: "Presentación Reino hongos infantil-12.png" },
    { text: "Descubre el mundo mágico de los hongos", image: "Presentación Reino hongos infantil-13.png" },
    { text: "Aprende junto a nosotros sobre los hongos", image: "Presentación Reino hongos infantil-14.png" }
  ];

  // Determine which phase we're in
  const isIntro = frame < introDuration;
  const isOutro = frame >= outroStartFrame;
  
  // Calculate caption index during content phase
  const contentFrame = frame - contentStartFrame;
  const captionIndex = isIntro ? -1 : (isOutro ? -1 : Math.min(Math.floor(contentFrame / captionDuration), captions.length - 1));
  const currentCaption = isIntro || isOutro ? null : captions[captionIndex];
  
  // Caption fade timing
  const captionStartFrame = contentStartFrame + (captionIndex * captionDuration);
  const fadeInFrames = fps;
  const fadeOutFrames = fps;
  
  // Caption opacity
  const captionOpacity = isIntro || isOutro ? 0 : interpolate(
    frame,
    [captionStartFrame, captionStartFrame + fadeInFrames, captionStartFrame + captionDuration - fadeOutFrames, captionStartFrame + captionDuration],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Image transition - only show during content phase
  const showImage = !isIntro && !isOutro;
  const imageOpacity = showImage ? interpolate(
    contentFrame % captionDuration,
    [0, fps, captionDuration - fps, captionDuration],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  ) : 0;

  // Image zoom animation
  const imageScale = isIntro || isOutro ? 1 : interpolate(
    contentFrame % captionDuration,
    [0, captionDuration],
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
      {/* Background Music with fade in/out */}
      <Audio
        src={staticFile("audio/haircuts for men - 理髪店 Beat 2000-2006 - 03 tight corner (hfm barber chop edit).mp3")}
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
          src={staticFile(`images/Presentación Reino hongos infantil/${isIntro ? "Presentación Reino hongos infantil-0.png" : (isOutro ? "Presentación Reino hongos infantil-24.png" : (currentCaption ? currentCaption.image : "Presentación Reino hongos infantil-0.png"))}`)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </div>
      
      {/* Main image display with zoom animation - only show during content phase */}
      {showImage && (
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
            src={staticFile(`images/Presentación Reino hongos infantil/${currentCaption ? currentCaption.image : "Presentación Reino hongos infantil-0.png"}`)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </div>
      )}
      
      {/* Caption text - centered, no background */}
      {currentCaption && (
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
          {currentCaption.text}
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
            El Reino de los Hongos
          </div>
          <div style={{ fontSize: 42, fontWeight: 400, fontFamily: "system-ui, -apple-system, sans-serif", textShadow: "6px 6px 20px rgba(0,0,0,0.95)" }}>
            ¡Una aventura mágica para niños!<br/>
            Descubre el mundo de los hongos.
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
            Actividad especial el día 21<br/>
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