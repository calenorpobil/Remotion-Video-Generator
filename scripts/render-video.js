import { renderMedia } from "@remotion/cli";
import { getCompositions } from "@remotion/renderer";
import { RemotionRoot } from "./src/Root.tsx";

const render = async () => {
  console.log("Starting video render...");
  
  // Get the composition
  const comps = await getCompositions(RemotionRoot, {
    inputProps: {},
  });
  
  const composition = comps.find((c) => c.id === "MushroomVideo");
  
  if (!composition) {
    throw new Error("Composition not found: MushroomVideo");
  }
  
  // Render the video
  await renderMedia({
    composition,
    serveUrl: RemotionRoot,
    codec: "h264",
    outputLocation: "output/video.mp4",
    imageFormat: "jpeg",
    concurrency: 10,
    quality: 80,
  });
  
  console.log("Video rendered successfully! Check output/video.mp4");
};

render().catch(console.error);