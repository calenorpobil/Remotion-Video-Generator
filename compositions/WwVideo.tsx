import React from "react";
import {
  AbsoluteFill,
  Img,
  Audio,
  useVideoConfig,
  staticFile,
} from "remotion";

interface WwVideoProps {
  imageSrc?: string;
  audioSrc?: string;
}

export const WwVideo: React.FC<WwVideoProps> = ({
  imageSrc = "images/ww.png",
  audioSrc = "audio/Wonkas mix.mp3",
}) => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      <Audio src={staticFile(audioSrc)} />
      <AbsoluteFill
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Img
          src={staticFile(imageSrc)}
          style={{
            maxWidth: width,
            maxHeight: height,
            objectFit: "contain",
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
