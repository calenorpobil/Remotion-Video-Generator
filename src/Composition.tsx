import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  Img,
  staticFile,
  Audio,
} from "remotion";

const COLOR_BG = "#1a1a1a";
const COLOR_TEXT = "#ffffff";
const FONT_SIZE = 64;
const FONT_WEIGHT = 700;
const TITLE_TEXT = "Welcome to Remotion";
const SUBTITLE_TEXT = "Creating videos with React";

const images = [
  { src: "IMG_20230530_193501.jpg", label: "Setas Frescas" },
  { src: "IMG_20230723_214855.jpg", label: "Cultivo Natural" },
  { src: "IMG_20230728_185608_1.jpg", label: "Micelio Blanco" },
  { src: "IMG_20231204_100255.jpg", label: "Fructificación" },
  { src: "IMG_20240108_130038.jpg", label: "Setas Gourmet" },
  { src: "IMG_20240207_115058.jpg", label: "Cosecha Artesanal" },
  { src: "IMG_20240506_131224_1.jpg", label: "Calidad Premium" },
  { src: "IMG_20230530_193501.jpg", label: "Saprótrofos" },
  { src: "IMG_20230723_214855.jpg", label: "Simbiontes" },
  { src: "IMG_20230728_185608_1.jpg", label: "Parásitos" },
  { src: "IMG_20231204_100255.jpg", label: "Podredumbre Blanca" },
  { src: "IMG_20240108_130038.jpg", label: "Podredumbre Marrón" },
  { src: "IMG_20240207_115058.jpg", label: "Cultivo Líquido" },
  { src: "IMG_20240506_131224_1.jpg", label: "Medicina Natural" },
  { src: "IMG_20230530_193501.jpg", label: "Biorremediación" },
  { src: "IMG_20230723_214855.jpg", label: "Alimentos Saludables" },
  { src: "IMG_20230728_185608_1.jpg", label: "Hongos Medicinales" },
  { src: "IMG_20231204_100255.jpg", label: "Cultivo Sostenible" },
  { src: "IMG_20240108_130038.jpg", label: "Economía Circular" },
  { src: "IMG_20240207_115058.jpg", label: "Futura Proteína" }
];

export const MyComposition = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  
  // Music sync timing
  const textDuration = 4 * fps; // Both texts show together for 4 seconds
  const imageStart = 4 * fps; // Images start at 4 seconds
  
  // Image sequence with labels (each image shows for 2 seconds)
  const imageDuration = 2 * fps;
  const imageIndex = Math.floor((frame - imageStart) / imageDuration);
  const currentImage = images[Math.max(0, Math.min(imageIndex, images.length - 1))];
  
  // Show both texts together for first 4 seconds
  const showTexts = frame < textDuration;
  
  // Show images after text
  const showImage = frame >= imageStart;
  const showLabel = frame >= imageStart;

  return (
    <AbsoluteFill style={{ backgroundColor: COLOR_BG }}>
      {/* Background Music */}
      <Audio
        src={staticFile("audio/haircuts for men - 理髪店 Beat 2000-2006 - 03 tight corner (hfm barber chop edit).mp3")}
        volume={0.3}
      />
      
      {/* Blurred and Darkened Background */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          filter: "blur(8px)",
          opacity: 0.3,
          zIndex: 1,
        }}
      >
        <Img
          src={staticFile("images/IMG_20230728_185608_1.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </div>
      
      {/* Title and Subtitle together for 4 seconds */}
      {showTexts && (
        <>
          <div
            style={{
              position: "absolute",
              top: "10%",
              left: "50%",
              transform: "translateX(-50%)",
              color: COLOR_TEXT,
              fontSize: 120,
              fontWeight: 800,
              fontFamily: "'Playfair Display', 'Georgia', serif",
              textAlign: "center",
              lineHeight: 1.1,
              textShadow: "4px 4px 0px rgba(0,0,0,0.5)",
              zIndex: 10,
            }}
          >
            {TITLE_TEXT}
          </div>
          
          <div
            style={{
              position: "absolute",
              top: "25%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              color: "#ffffff",
              fontSize: 60,
              fontWeight: 300,
              fontFamily: "'Playfair Display', 'Georgia', serif",
              textAlign: "center",
              lineHeight: 1.3,
              textShadow: "2px 2px 4px rgba(0,0,0,0.5)",
              zIndex: 10,
            }}
          >
            {SUBTITLE_TEXT}
          </div>
        </>
      )}
      
      {/* Image Gallery with Labels */}
      {showImage && (
        <>
          <div
            style={{
              position: "absolute",
              top: "55%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: width * 0.9,
              height: height * 0.6,
              overflow: "hidden",
              boxShadow: "0 15px 40px rgba(0,0,0,0.8)",
              zIndex: 5,
            }}
          >
            <Img
              src={staticFile(`images/${currentImage.src}`)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          </div>
          
          {/* Label for current image */}
          <div
            style={{
              position: "absolute",
              bottom: "20%",
              left: "50%",
              transform: "translateX(-50%)",
              color: "#ffffff",
              fontSize: 80,
              fontWeight: 700,
              fontFamily: "'Playfair Display', 'Georgia', serif",
              textAlign: "center",
              textShadow: "3px 3px 6px rgba(0,0,0,0.8)",
              zIndex: 10,
              backgroundColor: "rgba(0, 0, 0, 0.6)",
              padding: "20px 40px",
              borderRadius: "15px",
              backdropFilter: "blur(4px)",
            }}
          >
            {currentImage.label}
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};
