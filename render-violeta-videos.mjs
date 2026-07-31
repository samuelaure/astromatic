#!/usr/bin/env node

/**
 * Simple render script for Violeta ASFA-T1 videos
 * Runs using Node ESM modules
 */

import { fileURLToPath } from "url";
import { dirname, resolve, join, basename } from "path";
import { existsSync, mkdirSync } from "fs";
import { spawn } from "child_process";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const BROLLS_PATH = "C:\\Users\\Sam\\Desktop\\Brolls Violeta";
const OUT_DIR = "out";

// Create output directory
if (!existsSync(OUT_DIR)) {
  mkdirSync(OUT_DIR, { recursive: true });
}

// Content pieces
const videoConfigs = [
  {
    id: "violeta-001-marco-legal",
    hook: "¿Es ilegal el homeschooling en España?",
    problem:
      "Existe una paradoja: la escolarización es obligatoria, pero no es delito. La Sentencia TC 133/2010 lo reconoce.",
    solution:
      "La jurisprudencia ampara la libertad de enseñanza si documentas responsablemente todo el proceso educativo.",
    cta: "Descarga nuestra guía sobre la paradoja legal constitucional",
    caption:
      "Marco Legal 📜 La paradoja constitucional del homeschooling en España #HomeschoolingEspaña #LegalidadEducativa",
  },
  {
    id: "violeta-002-documentos",
    hook: "3 documentos que te salvarán ante una inspección",
    problem:
      "Muchas familias llegan a inspección sin preparación. No documentan su proceso educativo.",
    solution:
      "PI, Portafolio de Evidencias y Dossier Informativo son el escudo legal que necesitas. Estos documentos impresionan a jueces.",
    cta: "Consulta plantillas gratuitas de estos documentos esenciales",
    caption:
      "Defensa Legal ⚖️ Los 3 documentos esenciales para familias homeschoolers #DocumentaciónLegal #HomeschoolingDefensa",
  },
  {
    id: "violeta-003-absentismo",
    hook: "Servicios Sociales acaba de contactarte ¿Qué haces ahora?",
    problem:
      "La mayoría de familias responden emocionalmente en lugar de estratégicamente en el primer contacto.",
    solution:
      "Responsabilidad, documentación y transparencia. Estas son tus mejores herramientas de defensa ante autoridades.",
    cta: "Descarga el checklist de preparación para el primer contacto oficial",
    caption:
      "Protección Defensiva 🛡️ Cómo responder ante Servicios Sociales #EstrategiaLegal #FamiliasPreparadas",
  },
  {
    id: "violeta-004-titulacion",
    hook: "Quiero un título oficial ¿Se puede sin haber ido al colegio?",
    problem:
      "Las opciones parecen limitadas: exámenes libres a los 18, mayores de 25, escuelas extranjeras...",
    solution:
      "Hay 4 vías legales y viables para obtener título oficial sin colegio. Todas están respaldadas por jurisprudencia.",
    cta: "Descubre las 4 vías legales de titulación antes de los 18 años",
    caption:
      "Futuro Académico 🎓 Opciones de titulación oficial para estudiantes en homeschooling #TitulaciónOficial",
  },
];

// Available background videos
const bgVideos = [
  "IMG_0824.mov",
  "IMG_0966.mov",
  "IMG_1145.mov",
  "IMG_1208.mov",
  "IMG_1918.MOV",
  "IMG_2709.mov",
];

// Function to execute remotion render
function renderWithRemotionCli(config, bg1, bg2, audioUrl, outputPath) {
  return new Promise((resolve, reject) => {
    const propsObj = {
      templateId: "asfa-t1",
      sequences: {
        hook: config.hook,
        problem: config.problem,
        solution: config.solution,
        cta: config.cta,
      },
      bg1Url: bg1,
      bg2Url: bg2,
      musicUrl: audioUrl,
    };

    const propsJson = JSON.stringify(propsObj);

    console.log(
      `🎬 Rendering: ${config.id}`,
    );
    console.log(`   Hook: ${config.hook.substring(0, 50)}...`);
    console.log(`   Output: ${outputPath}\n`);

    const child = spawn(
      "npx.cmd",  // Use npx.cmd on Windows
      [
        "remotion",
        "render",
        "src/index.ts",
        "Main",
        outputPath,
        `--props=${propsJson}`,
        "--codec=h264",
        "--audio-codec=aac",
      ],
      {
        cwd: __dirname,
        stdio: "inherit",
      },
    );

    child.on("close", (code) => {
      if (code === 0) {
        console.log(`✅ Completed: ${config.id}\n`);
        resolve();
      } else {
        console.error(`❌ Failed: ${config.id} (exit code: ${code})\n`);
        reject(new Error(`Render failed for ${config.id}`));
      }
    });

    child.on("error", (err) => {
      reject(err);
    });
  });
}

async function main() {
  console.log(
    "🚀 Rendering 4 Violeta ASFA-T1 videos...\n",
  );

  // Check if brolls directory exists
  if (!existsSync(BROLLS_PATH)) {
    console.error(`❌ Brolls directory not found: ${BROLLS_PATH}`);
    process.exit(1);
  }

  const audioUrl = process.env.R2_PUBLIC_URL
    ? `${process.env.R2_PUBLIC_URL.endsWith("/") ? process.env.R2_PUBLIC_URL : `${process.env.R2_PUBLIC_URL}/`}background_music/astro-background-music-1.mp3`
    : "https://r2-assets.example.com/background_music/astro-background-music-1.mp3";

  try {
    for (let i = 0; i < videoConfigs.length; i++) {
      const config = videoConfigs[i];
      const bg1 = join(
        BROLLS_PATH,
        bgVideos[i % bgVideos.length],
      );
      const bg2 = join(
        BROLLS_PATH,
        bgVideos[(i + 1) % bgVideos.length],
      );
      const outputPath = join(OUT_DIR, `${config.id}.mp4`);

      await renderWithRemotionCli(config, bg1, bg2, audioUrl, outputPath);
    }

    console.log("🎉 All videos rendered successfully!");
    console.log(`📁 Output directory: ${resolve(OUT_DIR)}`);
  } catch (error) {
    console.error("❌ Rendering failed:", error.message);
    process.exit(1);
  }
}

main();
