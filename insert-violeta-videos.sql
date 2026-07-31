-- Insert Violeta Content for ASFA-T1 Videos
-- These videos are ready to be picked up by the rendering pipeline

INSERT INTO content_items (template, text_1_hook, text_2_problem, text_3_solution, text_4_action, caption, status, created_at)
VALUES
  (
    'asfa-t1',
    '¿Es ilegal el homeschooling en España?',
    'Existe una paradoja: la escolarización es obligatoria, pero no es delito. La Sentencia TC 133/2010 lo reconoce.',
    'La jurisprudencia ampara la libertad de enseñanza si documentas responsablemente todo el proceso educativo.',
    'Descarga nuestra guía sobre la paradoja legal constitucional',
    'Marco Legal 📜 La paradoja constitucional del homeschooling en España #HomeschoolingEspaña #LegalidadEducativa #Constitución',
    'approved',
    NOW()
  ),
  (
    'asfa-t1',
    '3 documentos que te salvarán ante una inspección',
    'Muchas familias llegan a inspección sin preparación. No documentan su proceso educativo.',
    'PI, Portafolio de Evidencias y Dossier Informativo son el escudo legal que necesitas. Estos documentos impresionan a jueces.',
    'Consulta plantillas gratuitas de estos documentos esenciales',
    'Defensa Legal ⚖️ Los 3 documentos esenciales que toda familia homeschooler debe tener listos #DocumentaciónLegal #HomeschoolingDefensa #PlantillasGratis',
    'approved',
    NOW()
  ),
  (
    'asfa-t1',
    'Servicios Sociales acaba de contactarte ¿Qué haces ahora?',
    'La mayoría de familias responden emocionalmente en lugar de estratégicamente en el primer contacto.',
    'Responsabilidad, documentación y transparencia. Estas son tus mejores herramientas de defensa ante autoridades.',
    'Descarga el checklist de preparación para el primer contacto oficial',
    'Protección Defensiva 🛡️ Cómo responder ante el primer contacto de Servicios Sociales o inspección educativa #EstrategiaLegal #AbsentismoEscolar #FamiliasPreparadas',
    'approved',
    NOW()
  ),
  (
    'asfa-t1',
    'Quiero un título oficial ¿Se puede sin haber ido al colegio?',
    'Las opciones parecen limitadas: exámenes libres a los 18, mayores de 25, escuelas extranjeras...',
    'Hay 4 vías legales y viables para obtener título oficial sin colegio. Todas están respaldadas por jurisprudencia.',
    'Descubre las 4 vías legales de titulación antes de los 18 años',
    'Futuro Académico 🎓 Opciones reales de titulación oficial para estudiantes en educación en casa #TitulaciónOficial #FuturoAcadémico #HomeschoolingLegal',
    'approved',
    NOW()
  );

-- Then run:
-- npm run dev asfa-t1
