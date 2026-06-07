import React from "react";
import { Composition } from "remotion";

// Import compositions from the compositions folder
import { CosmicBackground } from "../compositions/CosmicBackground";
import { PhotoGallery3D } from "../compositions/PhotoGallery3D";
import { MushroomVideo } from "../compositions/MushroomVideo";
import { ReinoHongosInfantil } from "../compositions/ReinoHongosInfantil";
import { ActividadHongosAnuncio } from "../compositions/ActividadHongosAnuncio";
import { PsilocybeAnuncio } from "../compositions/PsilocybeAnuncio";
import { WwVideo } from "../compositions/WwVideo";
import { BackgroundVideo } from "../compositions/BackgroundVideo";
import {
  WebMakerVideo,
  calculateWebMakerMetadata,
  defaultWebMakerProps,
} from "../compositions/WebMakerVideo";

// Import schema for visual editing
import { videoPropsSchema } from "../compositions/schemas";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="CosmicBackground"
        component={CosmicBackground}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="CosmicBackground1"
        component={CosmicBackground}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="3DPhotoGallery"
        component={PhotoGallery3D}
        durationInFrames={240}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="MushroomVideo"
        component={MushroomVideo}
        durationInFrames={2700}
        fps={30}
        width={1080}
        height={1920}
        schema={videoPropsSchema}
        defaultProps={{
          slides: [
            {
              type: "intro",
              duration: 3,
              text: "El Mundo Oculto de los Hongos",
              subtitle:
                "Este video trata sobre el cultivo de setas.\nAprenderás sobre su biología, cultivo y aplicaciones.",
              image:
                "images/fromdoc/🏭Cultivo de Setas Profesional.pdf/🏭Cultivo de Setas Profesional-2.jpg",
            },
            {
              type: "content",
              duration: 5.6,
              text: "La Tierra alberga millones de especies de hongos por descubrir",
              image:
                "images/fromdoc/🏭Cultivo de Setas Profesional.pdf/🏭Cultivo de Setas Profesional-2.jpg",
            },
            {
              type: "content",
              duration: 5.6,
              text: "Las esporas viajan con el viento para colonizar nuevas áreas",
              image:
                "images/fromdoc/🏭Cultivo de Setas Profesional.pdf/🏭Cultivo de Setas Profesional-13.jpg",
            },
            {
              type: "content",
              duration: 5.6,
              text: "Los hongos forman alianzas vitales con las plantas",
              image:
                "images/fromdoc/🏭Cultivo de Setas Profesional.pdf/🏭Cultivo de Setas Profesional-16.jpg",
            },
            {
              type: "content",
              duration: 5.6,
              text: "Los recicladores de la naturaleza descomponen materia orgánica",
              image:
                "images/fromdoc/🏭Cultivo de Setas Profesional.pdf/🏭Cultivo de Setas Profesional-17.jpg",
            },
            {
              type: "content",
              duration: 5.6,
              text: "Intercambio mutuo: nutrientes por carbohidratos sustenta ecosistemas",
              image:
                "images/fromdoc/🏭Cultivo de Setas Profesional.pdf/🏭Cultivo de Setas Profesional-19.jpg",
            },
            {
              type: "content",
              duration: 5.6,
              text: "Cultivar setas requiere condiciones estériles y paciencia",
              image:
                "images/fromdoc/🏭Cultivo de Setas Profesional.pdf/🏭Cultivo de Setas Profesional-24.jpg",
            },
            {
              type: "content",
              duration: 5.6,
              text: "Cultivos puros provienen de esporas o tejido único",
              image:
                "images/fromdoc/🏭Cultivo de Setas Profesional.pdf/🏭Cultivo de Setas Profesional-31.jpg",
            },
            {
              type: "content",
              duration: 5.6,
              text: "El micelio se expande lentamente por sustratos nutritivos",
              image:
                "images/fromdoc/🏭Cultivo de Setas Profesional.pdf/🏭Cultivo de Setas Profesional-32.jpg",
            },
            {
              type: "content",
              duration: 5.6,
              text: "Madera, paja o café son fuentes de alimento perfectas",
              image:
                "images/fromdoc/🏭Cultivo de Setas Profesional.pdf/🏭Cultivo de Setas Profesional-33.jpg",
            },
            {
              type: "content",
              duration: 5.6,
              text: "Aire fresco, humedad y luz activan la formación de setas",
              image:
                "images/fromdoc/🏭Cultivo de Setas Profesional.pdf/🏭Cultivo de Setas Profesional-34.jpg",
            },
            {
              type: "content",
              duration: 5.6,
              text: "La cosecha perfecta requiere observar el crecimiento diario",
              image:
                "images/fromdoc/🏭Cultivo de Setas Profesional.pdf/🏭Cultivo de Setas Profesional-35.jpg",
            },
            {
              type: "content",
              duration: 5.6,
              text: "Delicioso gourmet rico en proteínas y nutrientes",
              image:
                "images/fromdoc/🏭Cultivo de Setas Profesional.pdf/🏭Cultivo de Setas Profesional-36.jpg",
            },
            {
              type: "content",
              duration: 5.6,
              text: "Compuestos naturales potencian el sistema inmune y curan enfermedades",
              image:
                "images/fromdoc/🏭Cultivo de Setas Profesional.pdf/🏭Cultivo de Setas Profesional-37.jpg",
            },
            {
              type: "content",
              duration: 5.6,
              text: "Los hongos limpian la contaminación y restauran ecosistemas",
              image:
                "images/fromdoc/🏭Cultivo de Setas Profesional.pdf/🏭Cultivo de Setas Profesional-38.jpg",
            },
            {
              type: "content",
              duration: 5.6,
              text: "Los hongos conectan toda la vida en la red de la naturaleza",
              image:
                "images/fromdoc/🏭Cultivo de Setas Profesional.pdf/🏭Cultivo de Setas Profesional-39.jpg",
            },
            {
              type: "outro",
              duration: 3,
              text: "¡Gracias por ver!",
              subtitle:
                "¿Te gustaría aprender más sobre el cultivo de setas?\nSíguenos para más contenido sobre micología",
              image:
                "images/fromdoc/🏭Cultivo de Setas Profesional.pdf/🏭Cultivo de Setas Profesional-39.jpg",
            },
          ],
          audio:
            "audio/haircuts for men - 理髪店 Beat 2000-2006 - 03 tight corner (hfm barber chop edit).mp3",
          logo: "images/ava1.png",
        }}
      />
      <Composition
        id="ReinoHongosInfantil"
        component={ReinoHongosInfantil}
        durationInFrames={2700}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ActividadHongosAnuncio"
        component={ActividadHongosAnuncio}
        durationInFrames={2700}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="PsilocybeAnuncio"
        component={PsilocybeAnuncio}
        durationInFrames={900}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="WwVideo"
        component={WwVideo}
        durationInFrames={900}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          imageSrc: "images/ww.png",
          audioSrc: "audio/Wonkas mix.mp3",
        }}
      />
      <Composition
        id="BackgroundVideo"
        component={BackgroundVideo}
        durationInFrames={77250}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="WebMakerVideo"
        component={WebMakerVideo}
        durationInFrames={900}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={defaultWebMakerProps}
        calculateMetadata={calculateWebMakerMetadata}
      />
    </>
  );
};
