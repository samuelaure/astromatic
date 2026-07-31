/**
 * Local render script for Violeta ASFA-T1 videos
 * Uses local files without R2 dependencies
 */

import path from "path";
import fs from "fs";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { calculateTotalFrames } from "./modules/rendering/utils.ts";
import logger from "./modules/shared/logger.ts";

interface ContentPayload {
  id: string;
  sequences: Record<string, string>;
  caption: string;
  templateId: string;
}

const OUT_DIR = "out";

// Content pieces for 4 videos
const contentPieces: ContentPayload[] = [
  {
    id: "violeta-001-marco-legal",
    templateId: "asfa-t1",
    sequences: {
      hook: "¿Es ilegal el homeschooling en España?",
      problem:
        "Existe una paradoja: la escolarización es obligatoria, pero no es delito. La Sentencia TC 133/2010 lo reconoce.",
      solution:
        "La jurisprudencia ampara la libertad de enseñanza si documentas responsablemente todo el proceso educativo.",
      cta: "Descarga nuestra guía sobre la paradoja legal constitucional",
    },
    caption:
      "Marco Legal 📜 La paradoja constitucional del homeschooling en España #HomeschoolingEspaña #LegalidadEducativa",
  },
  {
    id: "violeta-002-documentos",
    templateId: "asfa-t1",
    sequences: {
      hook: "3 documentos que te salvarán ante una inspección",
      problem:
        "Muchas familias llegan a inspección sin preparación. No documentan su proceso educativo.",
      solution:
        "PI, Portafolio de Evidencias y Dossier Informativo son el escudo legal que necesitas. Estos documentos impresionan a jueces.",
      cta: "Consulta plantillas gratuitas de estos documentos esenciales",
    },
    caption:
      "Defensa Legal ⚖️ Los 3 documentos esenciales para familias homeschoolers #DocumentaciónLegal #HomeschoolingDefensa",
  },
  {
    id: "violeta-003-absentismo",
    templateId: "asfa-t1",
    sequences: {
      hook: "Servicios Sociales acaba de contactarte ¿Qué haces ahora?",
      problem:
        "La mayoría de familias responden emocionalmente en lugar de estratégicamente en el primer contacto.",
      solution:
        "Responsabilidad, documentación y transparencia. Estas son tus mejores herramientas de defensa ante autoridades.",
      cta: "Descarga el checklist de preparación para el primer contacto oficial",
    },
    caption:
      "Protección Defensiva 🛡️ Cómo responder ante Servicios Sociales #EstrategiaLegal #FamiliasPreparadas",
  },
  {
    id: "violeta-004-titulacion",
    templateId: "asfa-t1",
    sequences: {
      hook: "Quiero un título oficial ¿Se puede sin haber ido al colegio?",
      problem:
        "Las opciones parecen limitadas: exámenes libres a los 18, mayores de 25, escuelas extranjeras...",
      solution:
        "Hay 4 vías legales y viables para obtener título oficial sin colegio. Todas están respaldadas por jurisprudencia.",
      cta: "Descubre las 4 vías legales de titulación antes de los 18 años",
    },
    caption:
      "Futuro Académico 🎓 Opciones de titulación oficial para estudiantes en homeschooling #TitulaciónOficial",
  },
];

// Background videos - local paths relative to public folder
const bgVideos = [
  "/videos/IMG_0824.mov",
  "/videos/IMG_0966.mov",
  "/videos/IMG_1145.mov",
  "/videos/IMG_1208.mov",
];

const audioPath = "/background_music/astro-background-music-1.mp3";

async function renderVideo(
  content: ContentPayload,
  bg1Url: string,
  bg2Url: string,
  musicUrl: string,
  outputPath: string,
): Promise<void> {
  const entryPath = path.resolve("src/index.ts");

  logger.info({ videoId: content.id }, `🎬 Rendering ${content.id}...`);

  try {
    const bundled = await bundle(entryPath);
    const durationInFrames = calculateTotalFrames(content.sequences);

    const inputProps = {
      ...content,
      durationInFrames,
      bg1Url,
      bg2Url,
      musicUrl,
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

    logger.info({ videoId: content.id }, "✅ Render complete!");
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    logger.error({ videoId: content.id, error: msg }, "❌ Render failed");
    throw error;
  }
}

async function main(): Promise<void> {
  logger.info("🚀 Starting local render for 4 Violeta ASFA-T1 videos...");

  if (!fs.existsSync(OUT_DIR)) {
    fs.mkdirSync(OUT_DIR, { recursive: true });
  }

  try {
    for (let i = 0; i < contentPieces.length; i++) {
      const content = contentPieces[i];
      const bg1 = bgVideos[i % bgVideos.length];
      const bg2 = bgVideos[(i + 1) % bgVideos.length];
      const outputPath = path.join(OUT_DIR, `${content.id}.mp4`);

      await renderVideo(content, bg1, bg2, audioPath, outputPath);
    }

    logger.info("✅ All videos rendered successfully!");
    logger.info(`📁 Output directory: ${path.resolve(OUT_DIR)}`);
  } catch (error) {
    logger.error({ error }, "Fatal error during rendering");
    process.exit(1);
  }
}

main();
