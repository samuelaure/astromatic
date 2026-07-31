/**
 * Manual Render Script for ASFA-T1 Videos
 * Generates 3-4 videos with manually injected content
 * Uses background videos from C:\Users\Sam\Desktop\Brolls Violeta
 */

import path from "path";
import fs from "fs";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { calculateTotalFrames, FPS } from "./modules/rendering/utils.ts";
import { getVideoDuration } from "./modules/rendering/metadata.ts";
import logger from "./modules/shared/logger.ts";
import { env } from "./modules/shared/config.ts";

interface ManualContentPayload {
  id: string;
  sequences: Record<string, string>;
  caption: string;
}

const BROLLS_PATH = "C:\\Users\\Sam\\Desktop\\Brolls Violeta";
const OUTPUT_DIR = "out";

// Content pieces for 4 videos
const contentPieces: ManualContentPayload[] = [
  {
    id: "violeta-001-marco-legal",
    sequences: {
      hook: "¿Es ilegal el homeschooling en España?",
      problem: "Existe una paradoja: la escolarización es obligatoria, pero no es delito. La Sentencia TC 133/2010 lo reconoce.",
      solution: "La jurisprudencia ampara la libertad de enseñanza si documentas responsablemente todo el proceso educativo.",
      cta: "Descarga nuestra guía sobre la paradoja legal constitucional",
    },
    caption:
      "Marco Legal 📜 La paradoja constitucional del homeschooling en España explicada por especialista en educación legal #HomeschoolingEspaña #LegalidadEducativa #Constitución",
  },
  {
    id: "violeta-002-documentos",
    sequences: {
      hook: "3 documentos que te salvarán ante una inspección",
      problem:
        "Muchas familias llegan a inspecciónsin preparación. No documentan su proceso educativo.",
      solution:
        "PI, Portafolio de Evidencias y Dossier Informativo son el escudo legal que necesitas. Estos documentos impresionan a jueces.",
      cta: "Consulta plantillas gratuitas de estos documentos esenciales",
    },
    caption:
      "Defensa Legal ⚖️ Los 3 documentos esenciales que toda familia homeschooler debe tener listos #DocumentaciónLegal #HomeschoolingDefensa #PlantillasGratis",
  },
  {
    id: "violeta-003-absentismo",
    sequences: {
      hook: "Servicios Sociales acaba de contactarte ¿Qué haces ahora?",
      problem:
        "La mayoría de familias responden emocionalmente en lugar de estratégicamente en el primer contacto.",
      solution:
        "Responsabilidad, documentación y transparencia. Estas son tus mejores herramientas de defensa ante autoridades.",
      cta: "Descarga el checklist de preparación para el primer contacto oficial",
    },
    caption:
      "Protección Defensiva 🛡️ Cómo responder ante el primer contacto de Servicios Sociales o inspección educativa #EstrategiaLegal #AbsentismoEscolar #FamiliasPreparadas",
  },
  {
    id: "violeta-004-titulacion",
    sequences: {
      hook: "Quiero un título oficial ¿Se puede sin haber ido al colegio?",
      problem:
        "Las opciones parecen limitadas: exámenes libres a los 18, mayores de 25, escuelas extranjeras...",
      solution:
        "Hay 4 vías legales y viables para obtener título oficial sin colegio. Todas están respaldadas por jurisprudencia.",
      cta: "Descubre las 4 vías legales de titulación antes de los 18 años",
    },
    caption:
      "Futuro Académico 🎓 Opciones reales de titulación oficial para estudiantes en educación en casa #TitulaciónOficial #FuturoAcadémico #HomeschoolingLegal",
  },
];

// Available background videos (from Brolls Violeta folder)
const availableVideos = [
  "IMG_0824.mov",
  "IMG_0966.mov",
  "IMG_1145.mov",
  "IMG_1208.mov",
  "IMG_1918.MOV",
  "IMG_2709.mov",
  "IMG_1501.mov",
  "A61A9EEA-B32D-4F47-A75F-70FE90A3C574.MP4",
  "B5C156E1-A824-4C7D-BA02-A76C584D0EEB.MP4",
  "25AB7DF0-AB16-4381-A349-739BDBB0F626.MP4",
];

async function getVideoPathAndDuration(
  videoName: string,
): Promise<{ path: string; duration: number }> {
  const videoPath = path.join(BROLLS_PATH, videoName);
  const duration = await getVideoDuration(videoPath);
  return { path: videoPath, duration };
}

async function renderVideo(
  contentPayload: ManualContentPayload,
  bg1: { path: string; duration: number },
  bg2: { path: string; duration: number },
  audioPath: string,
  outputPath: string,
): Promise<void> {
  const entryPath = path.resolve("src/index.ts");

  logger.info(
    { videoId: contentPayload.id },
    `🎬 Starting render for ${contentPayload.id}...`,
  );

  try {
    // Bundle the Remotion app
    const bundled = await bundle(entryPath);
    const durationInFrames = calculateTotalFrames(contentPayload.sequences);

    const inputProps = {
      ...contentPayload,
      templateId: "asfa-t1",
      durationInFrames,
      bg1Url: bg1.path,
      bg2Url: bg2.path,
      musicUrl: audioPath,
      video1Duration: Math.floor(bg1.duration),
      video2Duration: Math.floor(bg2.duration),
      r2BaseUrl: "", // Not used in manual render
      names: {
        vid1: path.basename(bg1.path),
        vid2: path.basename(bg2.path),
        aud: path.basename(audioPath),
      },
    };

    const composition = await selectComposition({
      serveUrl: bundled,
      id: "Main",
      inputProps,
    });

    composition.durationInFrames = durationInFrames;

    await renderMedia({
      composition,
      serveUrl: bundled,
      outputLocation: outputPath,
      inputProps,
      codec: "h264",
      audioCodec: "aac",
    });

    logger.info({ videoId: contentPayload.id, output: outputPath }, "✅ Render complete!");
  } catch (error: unknown) {
    const errorMsg =
      error instanceof Error ? error.message : String(error);
    logger.error(
      { videoId: contentPayload.id, error: errorMsg },
      "❌ Render failed",
    );
    throw error;
  }
}

async function main(): Promise<void> {
  logger.info(
    "🚀 Starting manual render pipeline for ASFA-T1 videos (Violeta content)...",
  );

  // Create output directory
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  // Verify brolls directory exists
  if (!fs.existsSync(BROLLS_PATH)) {
    logger.error(
      { path: BROLLS_PATH },
      "❌ Brolls directory not found. Please check path.",
    );
    process.exit(1);
  }

  logger.info(
    { brollsPath: BROLLS_PATH },
    "✓ Brolls directory verified",
  );

  // Audio path from R2 storage
  const audioPath = `${env.R2_PUBLIC_URL.endsWith("/") ? env.R2_PUBLIC_URL : `${env.R2_PUBLIC_URL}/`}background_music/astro-background-music-1.mp3`;

  try {
    // Get video metadata
    const videos: { [key: string]: { path: string; duration: number } } = {};
    for (const videoName of availableVideos.slice(0, 4)) {
      videos[videoName] = await getVideoPathAndDuration(videoName);
    }

    // Render each content piece
    for (let i = 0; i < contentPieces.length; i++) {
      const content = contentPieces[i];
      const bg1Video = videos[availableVideos[i % availableVideos.length]];
      const bg2Video =
        videos[availableVideos[(i + 1) % availableVideos.length]];

      const outputPath = path.join(OUTPUT_DIR, `violeta-${String(i + 1).padStart(2, "0")}.mp4`);

      await renderVideo(content, bg1Video, bg2Video, audioPath, outputPath);
    }

    logger.info(
      "✅ All videos rendered successfully!",
    );
    logger.info(
      { outputDir: path.resolve(OUTPUT_DIR) },
      "📁 Videos saved to:",
    );
  } catch (error: unknown) {
    const errorMsg =
      error instanceof Error ? error.message : String(error);
    logger.error({ error: errorMsg }, "Fatal error during rendering");
    process.exit(1);
  }
}

main();
