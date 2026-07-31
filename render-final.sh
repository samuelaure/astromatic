#!/bin/bash

echo "🚀 Rendering 4 Violeta ASFA-T1 Videos..."
echo ""

# Videos configuration  
declare -a titles=(
  "violeta-001-marco-legal"
  "violeta-002-documentos"
  "violeta-003-absentismo"
  "violeta-004-titulacion"
)

declare -a hooks=(
  "¿Es ilegal el homeschooling en España?"
  "3 documentos que te salvarán ante una inspección"
  "Servicios Sociales acaba de contactarte ¿Qué haces ahora?"
  "Quiero un título oficial ¿Se puede sin haber ido al colegio?"
)

declare -a problems=(
  "Existe una paradoja: la escolarización es obligatoria, pero no es delito. La Sentencia TC 133/2010 lo reconoce."
  "Muchas familias llegan a inspección sin preparación. No documentan su proceso educativo."
  "La mayoría de familias responden emocionalmente en lugar de estratégicamente en el primer contacto."
  "Las opciones parecen limitadas: exámenes libres a los 18, mayores de 25, escuelas extranjeras..."
)

declare -a solutions=(
  "La jurisprudencia ampara la libertad de enseñanza si documentas responsablemente todo el proceso educativo."
  "PI, Portafolio de Evidencias y Dossier Informativo son el escudo legal que necesitas. Estos documentos impresionan a jueces."
  "Responsabilidad, documentación y transparencia. Estas son tus mejores herramientas de defensa ante autoridades."
  "Hay 4 vías legales y viables para obtener título oficial sin colegio. Todas están respaldadas por jurisprudencia."
)

declare -a ctas=(
  "Descarga nuestra guía sobre la paradoja legal constitucional"
  "Consulta plantillas gratuitas de estos documentos esenciales"
  "Descarga el checklist de preparación para el primer contacto oficial"
  "Descubre las 4 vías legales de titulación antes de los 18 años"
)

# Background videos - using staticFile paths
declare -a bg_videos=(
  "/videos/IMG_0824.mov"
  "/videos/IMG_0966.mov"
  "/videos/IMG_1145.mov"
  "/videos/IMG_1208.mov"
)

# Render each video
for i in {0..3}; do
  title="${titles[$i]}"
  hook="${hooks[$i]}"
  problem="${problems[$i]}"
  solution="${solutions[$i]}"
  cta="${ctas[$i]}"
  bg1="${bg_videos[$i]}"
  bg2="${bg_videos[$(((i + 1) % 4))]}"
  
  output="out/${title}.mp4"
  
  echo "🎬 [$((i+1))/4] $title"
  echo "   Hook: ${hook:0:45}..."
  
  # Create props JSON with staticFile paths
  npm run remotion -- render src/index.ts Main "$output" \
    --props='{"templateId":"asfa-t1","sequences":{"hook":"'"$hook"'","problem":"'"$problem"'","solution":"'"$solution"'","cta":"'"$cta"'"},"bg1Url":"'"$bg1"'","bg2Url":"'"$bg2"'","musicUrl":"/background_music/astro-background-music-1.mp3"}' \
    --codec=h264 \
    --audio-codec=aac > /tmp/render.log 2>&1
  
  if [ $? -eq 0 ]; then
    size=$(ls -lh "$output" | awk '{print $5}')
    echo "   ✅ Done! ($size)"
  else
    echo "   ❌ Failed"
    tail -20 /tmp/render.log
  fi
  echo ""
done

echo "🎉 All renders complete!"
echo ""
ls -lh out/*.mp4 2>/dev/null | grep violeta | awk '{print "   " $9 " (" $5 ")"}'
