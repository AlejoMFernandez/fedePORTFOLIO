/*
  TRABAJOS DE FEDE — editá acá.
  Cada texto va como [español, inglés].
  audio: ruta a un audio de muestra (mp3) o null.
  link: [texto visible, url] o null.
  media: material que se ve al abrir la fila (archivos en media/trabajos/).
    { v: 'nombre' }  → video nombre.mp4 con portada nombre.jpg
    { i: 'archivo.webp' } → foto
    ar: relación de aspecto ('9/16', '16/9'…), l: rótulo [es, en], mute: 1 si el clip no tiene audio útil.
*/
window.FF_PROJECTS = [
  {
    code: 'DIA', title: ['Underdogs United', 'Underdogs United'],
    studio: ['Mundoloco CGI', 'Mundoloco CGI'],
    via: ['Con Discovery · 1 temporada', 'With Discovery · 1 season'],
    role: ['Grabación y edición de diálogos', 'Dialogue recording & editing'],
    desc: [
      'Grabación y edición de diálogos para la serie animada, y parte del diseño sonoro.',
      'Dialogue recording and editing for the animated series, plus some sound design.'
    ],
    lang: 'ES/EN', audio: null,
    link: ['mundolococgi.com', 'https://mundolococgi.com/portfolio/underdogs-united/'],
    media: [
      { v: 'underdogs', ar: '9/16', l: ['Cabina · toma', 'Booth · take'] },
      { i: 'f_underdogs.webp', ar: '9/16', l: ['Cabina', 'Recording booth'] }
    ]
  },
  {
    code: 'FOL', title: ['The Warriors Within 2', 'The Warriors Within 2'],
    studio: ["Tauro's Sound", "Tauro's Sound"],
    via: ['Largometraje · China', 'Feature film · China'],
    role: ['Sesión de spotting para Foley', 'Foley spotting session'],
    desc: [
      'Marcado de cues de Foley sobre el capítulo, con colaboración presencial en las sesiones de grabación para ajustar cues.',
      'Spotting Foley cues against the episode, collaborating on site during recording sessions to refine cues.'
    ],
    lang: '—', audio: null,
    link: ['IMDb', 'https://www.imdb.com/title/tt29406775/'],
    media: [
      { v: 'warriors', ar: '16/9', l: ['Spotting · Foley', 'Spotting · Foley'], mute: 1 }
    ]
  },
  {
    code: 'DIA', title: ['Mafalda', 'Mafalda'],
    studio: ['Mundoloco CGI', 'Mundoloco CGI'],
    via: ['Producción para Netflix', 'Production for Netflix'],
    role: ['Asistencia de sonido en set', 'On-set sound assistant'],
    desc: [
      'Asistencia a Juan José Campanella en set: feedback de audio para la selección de tomas y retomas, y logging detallado para la posproducción.',
      'Assisted Juan José Campanella on set, providing audio feedback for take selection and retakes, while maintaining detailed logging for post-production.'
    ],
    lang: 'ES', audio: null,
    link: ['netflix.com', 'https://www.netflix.com/ar-en/'],
    media: [
      { i: 'f_campanella.webp', ar: '2053/1792', l: ['Con J. J. Campanella', 'With J. J. Campanella'] },
      { v: 'mafalda', ar: '16/9', l: ['Sala de grabación', 'Recording stage'], mute: 1 }
    ]
  },
  {
    code: 'DIA', title: ['Mini Beat Power Rockers', 'Mini Beat Power Rockers'],
    studio: ['Mundoloco CGI', 'Mundoloco CGI'],
    via: ['Con Discovery · 2 temporadas · obra de teatro', 'With Discovery · 2 seasons · stage show'],
    role: ['Diálogos y diseño sonoro · serie y obra', 'Dialogue & sound design · series and stage show'],
    desc: [
      'Serie animada: grabación y edición de diálogos, y parte del diseño sonoro. Obra de teatro: grabación y edición de diálogos para la preproducción, control de sonido en las pruebas de sala y ajustes de audio posteriores.',
      'Animated series: dialogue recording and editing, plus some sound design. Stage show: dialogue recording and editing for pre-production, sound checks during venue tests and later audio fixes.'
    ],
    lang: 'ES/EN', audio: null,
    link: ['mundolococgi.com', 'https://mundolococgi.com/portfolio/minibeat/'],
    media: [
      { i: 'f_minibeat.webp', ar: '16/9', l: ['Teatro Ópera Orbis Seguros · prueba de sonido y pantalla', 'Teatro Ópera Orbis Seguros · sound & screen check'] },
      { i: 'f_minibeat_equipo.webp', ar: '4/3', l: ['Con el equipo', 'With the team'] }
    ]
  },
  {
    code: 'LIVE', title: ['Sonido en vivo', 'Live sound'],
    studio: ['DixSound', 'DixSound'],
    via: ['Shows, teatro y producciones en vivo', 'Shows, theatre and live productions'],
    role: ['Preproducción, armado y FOH', 'Pre-production, setup & FOH'],
    desc: [
      'Preproducción, armado completo y operación de FOH en shows, teatro y producciones en vivo.',
      'Pre-production, full setup and FOH operation for shows, theatre and live productions.'
    ],
    lang: '—', audio: null, link: null,
    media: [
      { v: 'vivo3', ar: '16/9', l: ['Galpón Céfiro · FOH', 'Galpón Céfiro · FOH'] },
      { v: 'vivo2', ar: '9/16', l: ['Céfiro · show', 'Céfiro · show'] },
      { i: 'f_sanmartin.webp', ar: '16/9', l: ['Teatro San Martín', 'Teatro San Martín'] },
      { v: 'murga', ar: '16/9', l: ['Escenario · prueba', 'Stage · soundcheck'] },
      { v: 'podcast', ar: '9/16', l: ['Podcast en vivo', 'Live podcast'] }
    ]
  },
  {
    code: 'STU', title: ['DixSound', 'DixSound'],
    studio: ['Proyecto propio', 'Own project'],
    via: ['Estudio independiente · Buenos Aires', 'Independent studio · Buenos Aires'],
    role: ['Post, diseño sonoro y Foley', 'Post, sound design & Foley'],
    desc: [
      'Estudio independiente de postproducción de audio: diseño sonoro, edición de diálogos, Foley y producción de audio para contenido audiovisual.',
      'Independent audio post-production studio: sound design, dialogue editing, Foley and audio production for audiovisual content.'
    ],
    lang: 'ES/EN', audio: null, link: null
  }
];

/*
  MUESTRAS ANTES / DESPUÉS — editá acá.
  Cada muestra necesita dos audios del MISMO fragmento, alineados (original y limpio),
  y sus espectrogramas en img/spec/ (se generan con el script del README).
  floor: piso de ruido medido en dBFS [original, limpio].
*/
window.FF_SAMPLES = [
  {
    id: '01', title: ['Muestra 01', 'Sample 01'],
    tag: ['Diálogo · limpieza de ruido', 'Dialogue · noise cleanup'],
    a: 'audio/muestra-01-original.mp3', b: 'audio/muestra-01-limpio.mp3',
    specA: 'img/spec/muestra-01-original.webp', specB: 'img/spec/muestra-01-limpio.webp',
    floor: [-34.5, -63.0], dur: 30
  },
  {
    id: '02', title: ['Muestra 02', 'Sample 02'],
    tag: ['Diálogo · limpieza de ruido', 'Dialogue · noise cleanup'],
    a: 'audio/muestra-02-original.mp3', b: 'audio/muestra-02-limpio.mp3',
    specA: 'img/spec/muestra-02-original.webp', specB: 'img/spec/muestra-02-limpio.webp',
    floor: [-37.9, -64.4], dur: 30
  }
];
