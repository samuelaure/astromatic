#!/bin/bash

echo "🎬 Rendering 4 Violeta ASFA-T1 Videos"
echo ""

# Content configuration
read -d '' VIDEO1_PROPS << 'JSON'
{"templateId":"asfa-t1","sequences":{"hook":"¿Es ilegal el homeschooling en España?","problem":"Existe una paradoja: la escolarización es obligatoria, pero no es delito. La Sentencia TC 133/2010 lo reconoce.","solution":"La jurisprudencia ampara la libertad de enseñanza si documentas responsablemente todo el proceso educativo.","cta":"Descarga nuestra guía sobre la paradoja legal constitucional"}}
JSON

read -d '' VIDEO2_PROPS << 'JSON'
{"templateId":"asfa-t1","sequences":{"hook":"3 documentos que te salvarán ante una inspección","problem":"Muchas familias llegan a inspección sin preparación. No documentan su proceso educativo.","solution":"PI, Portafolio de Evidencias y Dossier Informativo son el escudo legal que necesitas. Estos documentos impresionan a jueces.","cta":"Consulta plantillas gratuitas de estos documentos esenciales"}}
JSON

read -d '' VIDEO3_PROPS << 'JSON'
{"templateId":"asfa-t1","sequences":{"hook":"Servicios Sociales acaba de contactarte ¿Qué haces ahora?","problem":"La mayoría de familias responden emocionalmente en lugar de estratégicamente en el primer contacto.","solution":"Responsabilidad, documentación y transparencia. Estas son tus mejores herramientas de defensa ante autoridades.","cta":"Descarga el checklist de preparación para el primer contacto oficial"}}
JSON

read -d '' VIDEO4_PROPS << 'JSON'
{"templateId":"asfa-t1","sequences":{"hook":"Quiero un título oficial ¿Se puede sin haber ido al colegio?","problem":"Las opciones parecen limitadas: exámenes libres a los 18, mayores de 25, escuelas extranjeras...","solution":"Hay 4 vías legales y viables para obtener título oficial sin colegio. Todas están respaldadas por jurisprudencia.","cta":"Descubre las 4 vías legales de titulación antes de los 18 años"}}
JSON

declare -a PROPS=("$VIDEO1_PROPS" "$VIDEO2_PROPS" "$VIDEO3_PROPS" "$VIDEO4_PROPS")
declare -a TITLES=("violeta-001-marco-legal" "violeta-002-documentos" "violeta-003-absentismo" "violeta-004-titulacion")

for i in {0..3}; do
  title="${TITLES[$i]}"
  props="${PROPS[$i]}"
  output="out/${title}.mp4"
  
  echo "[$((i+1))/4] Rendering $title..."
  npm run remotion -- render src/index.ts Main "$output" --props="$props" --codec=h264 --audio-codec=aac > /dev/null 2>&1
  
  if [ -f "$output" ]; then
    size=$(ls -lh "$output" | awk '{print $5}')
    echo "  ✅ Done! ($size)"
  else
    echo "  ❌ Failed"
  fi
done

echo ""
echo "📁 Videos exported to out/"
ls -lh out/violeta*.mp4 2>/dev/null | awk '{print "  " $9 " (" $5 ")"}'
