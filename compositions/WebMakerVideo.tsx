import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  staticFile,
  Img,
  Audio,
  CalculateMetadataFunction,
} from "remotion";

// Prop-driven generic version of PsilocybeAnuncio.
// Driven entirely by props so the web maker page can edit slides,
// swap images and render without writing a new .tsx file each time.

export type WebMakerSlide = {
  text: string;
  image: string; // path relative to public/ (e.g. "images/foo.jpg")
};

export type WebMakerProps = {
  fps: number;
  width: number;
  height: number;
  introDuration: number; // seconds
  outroDuration: number; // seconds
  slideDuration: number; // seconds per content slide
  introTitle: string;
  introSubtitle: string;
  outroTitle: string;
  outroSubtitle: string;
  audio: string | null;
  logo: string | null;
  slides: WebMakerSlide[];
};

export const defaultWebMakerProps: WebMakerProps = {
  fps: 30,
  width: 1080,
  height: 1920,
  introDuration: 3,
  outroDuration: 3,
  slideDuration: 3,
  introTitle: "Tu título de intro",
  introSubtitle: "Subtítulo de la intro",
  outroTitle: "¡Llamada a la acción!",
  outroSubtitle: "Link en bio",
  audio: null,
  logo: null,
  slides: [
    { text: "Primer mensaje", image: "images/ava1.png" },
    { text: "Segundo mensaje", image: "images/ava1.png" },
  ],
};

// Compute composition metadata (duration / size) from the props.
export const calculateWebMakerMetadata: CalculateMetadataFunction<
  WebMakerProps
> = ({ props }) => {
  const slideCount = Math.max(props.slides.length, 1);
  const totalSeconds =
    props.introDuration + slideCount * props.slideDuration + props.outroDuration;
  return {
    durationInFrames: Math.max(1, Math.round(totalSeconds * props.fps)),
    fps: props.fps,
    width: props.width,
    height: props.height,
  };
};

export const WebMakerVideo: React.FC<WebMakerProps> = ({
  introDuration: introSeconds,
  outroDuration: outroSeconds,
  introTitle,
  introSubtitle,
  outroTitle,
  outroSubtitle,
  audio,
  logo,
  slides,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const safeSlides = slides.length > 0 ? slides : [{ text: "", image: "" }];

  const introDuration = introSeconds * fps;
  const outroDuration = outroSeconds * fps;
  const totalDuration = durationInFrames;
  const outroStartFrame = totalDuration - outroDuration;

  const contentStartFrame = introDuration;
  const contentEndFrame = outroStartFrame;
  const contentDuration = contentEndFrame - contentStartFrame;
  const slideDuration = contentDuration / safeSlides.length;

  const isIntro = frame < introDuration;
  const isOutro = frame >= outroStartFrame;

  const contentFrame = frame - contentStartFrame;
  const slideIndex =
    isIntro || isOutro
      ? -1
      : Math.min(Math.floor(contentFrame / slideDuration), safeSlides.length - 1);
  const currentSlide = isIntro || isOutro ? null : safeSlides[slideIndex];

  const slideStartFrame = contentStartFrame + slideIndex * slideDuration;
  const fadeInFrames = fps;
  const fadeOutFrames = fps;

  const slideOpacity =
    isIntro || isOutro
      ? 0
      : interpolate(
          frame,
          [
            slideStartFrame,
            slideStartFrame + fadeInFrames,
            slideStartFrame + slideDuration - fadeOutFrames,
            slideStartFrame + slideDuration,
          ],
          [0, 1, 1, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        );

  const showImage = !isIntro && !isOutro && !!currentSlide?.image;
  const imageOpacity = showImage
    ? interpolate(
        contentFrame % slideDuration,
        [0, fps, slideDuration - fps, slideDuration],
        [0, 1, 1, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      )
    : 0;

  const imageScale =
    isIntro || isOutro
      ? 1
      : interpolate(contentFrame % slideDuration, [0, slideDuration], [1.0, 1.1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  const audioVolume = interpolate(
    frame,
    [0, 30, totalDuration - 30, totalDuration],
    [0, 0.25, 0.25, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const introOutroOpacity = isIntro
    ? interpolate(
        frame,
        [0, fps, introDuration - fps, introDuration],
        [0, 1, 1, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      )
    : isOutro
      ? interpolate(
          frame,
          [
            outroStartFrame,
            outroStartFrame + fps,
            totalDuration - fps,
            totalDuration,
          ],
          [0, 1, 1, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        )
      : 0;

  const backgroundImage = isIntro
    ? safeSlides[0]?.image
    : isOutro
      ? safeSlides[safeSlides.length - 1]?.image
      : currentSlide?.image || safeSlides[0]?.image;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0a" }}>
      {audio && (
        <Audio src={staticFile(audio)} volume={audioVolume} startFrom={0} />
      )}

      {/* Dark blurred background */}
      {backgroundImage && (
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
            src={staticFile(backgroundImage)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
      )}

      {/* Main image display with zoom animation */}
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
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
      )}

      {/* Slide caption */}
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
          <div
            style={{
              fontSize: 64,
              fontWeight: 700,
              marginBottom: "30px",
              fontFamily: "system-ui, -apple-system, sans-serif",
              textShadow: "6px 6px 20px rgba(0,0,0,0.95)",
            }}
          >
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
          <div
            style={{
              fontSize: 64,
              fontWeight: 700,
              marginBottom: "40px",
              fontFamily: "system-ui, -apple-system, sans-serif",
              textShadow: "6px 6px 20px rgba(0,0,0,0.95)",
            }}
          >
            {introTitle}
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
            {introSubtitle}
          </div>
        </div>
      )}

      {/* Outro slide */}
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
          <div
            style={{
              fontSize: 64,
              fontWeight: 700,
              marginBottom: "40px",
              fontFamily: "system-ui, -apple-system, sans-serif",
              textShadow: "6px 6px 20px rgba(0,0,0,0.95)",
            }}
          >
            {outroTitle}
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
            {outroSubtitle}
          </div>
        </div>
      )}

      {/* Logo bottom-right */}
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
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
      )}
    </AbsoluteFill>
  );
};
