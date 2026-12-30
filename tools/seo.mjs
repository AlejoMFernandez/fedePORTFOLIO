/*
  Genera todo lo que leen Google, Bing y las IA a partir de index.html y js/data.js.
  Correr después de tocar cualquiera de los dos (solo necesita Node, sin instalar nada):

    node tools/seo.mjs

  - Rellena en index.html los bloques <!-- seo:... --> (título, metas, datos estructurados,
    y los trabajos y muestras en HTML, para los bots que no ejecutan JavaScript).
  - Escribe en/index.html (inglés, desde los atributos data-en), sitemap.xml y llms.txt.
  Si cambia el dominio, se cambia solo acá (y en robots.txt).
*/
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://federicoafernandez.com.ar';
const URLS = [SITE + '/', SITE + '/en'];
const MAIL = 'Federicoafernandezs@gmail.com';
const PROFILES = ['https://www.linkedin.com/in/federico-fernandez-audio']; // sumar IMDb, Instagram, etc.

const read = f => readFileSync(join(ROOT, f), 'utf8');
const write = (f, s) => writeFileSync(join(ROOT, f), s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const unesc = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;(?=[a-z]+;)/g, '&');
const ctx = { window: {} };
vm.runInNewContext(read('js/data.js'), ctx);
const P = ctx.window.FF_PROJECTS, S = ctx.window.FF_SAMPLES;

const TITLE = ['Federico Fernández Valdés · Editor de audio y diseño sonoro', 'Federico Fernández Valdés · Dialogue Editor & Sound Designer'];
const DESC = ['Federico Fernández Valdés, editor de diálogos y diseñador de sonido en Buenos Aires. Edición de diálogos, diseño sonoro y Foley para animación, cine y series.',
  'Federico Fernández Valdés, dialogue editor and sound designer in Buenos Aires. Dialogue editing, sound design and Foley for animation, film and series.'];
const JOB = ['Editor y postproductor de audio', 'Audio editor and post-production engineer'];
const SERVICES = [
  ['Edición de diálogos', 'Dialogue editing', 'Limpieza, sincronización, edición y preparación de voces para audiovisual.', 'Cleaning, sync, editing and preparation of voices for audiovisual work.'],
  ['Diseño sonoro', 'Sound design', 'Creación y edición de ambientes, efectos y recursos sonoros para cada escena.', 'Creating and editing ambiences, effects and sonic resources for every scene.'],
  ['Foley', 'Foley', 'Selección, grabación y edición de sonidos sincronizados con la acción en pantalla.', 'Selecting, recording and editing sounds synced to the action on screen.'],
  ['Postproducción de audio', 'Audio post-production', 'Edición, mezcla y preparación de audio para distintos formatos y plataformas.', 'Editing, mixing and delivery for different formats and platforms.']
];

const head = L => `<title>${esc(TITLE[L])}</title>
<meta name="description" content="${esc(DESC[L])}">
<meta name="author" content="Federico Fernández Valdés">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
<link rel="canonical" href="${URLS[L]}">
<link rel="alternate" hreflang="es" href="${URLS[0]}">
<link rel="alternate" hreflang="en" href="${URLS[1]}">
<link rel="alternate" hreflang="x-default" href="${URLS[0]}">
<meta property="og:type" content="profile">
<meta property="og:site_name" content="Federico Fernández Valdés">
<meta property="og:title" content="${esc(TITLE[L])}">
<meta property="og:description" content="${esc(DESC[L])}">
<meta property="og:url" content="${URLS[L]}">
<meta property="og:image" content="${SITE}/og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc('Federico Fernández Valdés · ' + JOB[L])}">
<meta property="og:locale" content="${L ? 'en_US' : 'es_AR'}">
<meta property="og:locale:alternate" content="${L ? 'es_AR' : 'en_US'}">
<meta name="twitter:card" content="summary_large_image">
`;

const jsonld = L => {
  const id = SITE + '/#federico';
  const g = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebSite', '@id': SITE + '/#website', url: SITE + '/', name: 'Federico Fernández Valdés', inLanguage: ['es-AR', 'en'], publisher: { '@id': id } },
    { '@type': 'ProfilePage', '@id': URLS[L] + '#page', url: URLS[L], name: TITLE[L], description: DESC[L], inLanguage: L ? 'en' : 'es-AR', isPartOf: { '@id': SITE + '/#website' }, mainEntity: { '@id': id } },
    { '@type': 'Person', '@id': id, name: 'Federico Fernández Valdés', alternateName: ['Federico Fernández', 'Federico A. Fernández', 'Fede Fernández', 'DixSound'],
      jobTitle: JOB[L], description: DESC[L], url: SITE + '/', image: SITE + '/img/hero-oscuro-1254.webp', email: 'mailto:' + MAIL, telephone: '+54 9 11 3033-5957',
      address: { '@type': 'PostalAddress', addressLocality: 'Buenos Aires', addressCountry: 'AR' },
      knowsLanguage: ['es', 'en'], knowsAbout: SERVICES.map(s => s[L]).concat(L ? ['Foley spotting', 'Live sound'] : ['Foley spotting', 'Sonido en vivo']),
      makesOffer: SERVICES.map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s[L], description: s[2 + L], provider: { '@id': id } } })),
      sameAs: PROFILES },
    { '@type': 'ItemList', '@id': URLS[L] + '#trabajos', name: L ? 'Selected work' : 'Trabajos', itemListElement: P.filter(p => p.link).map((p, i) => ({
      '@type': 'ListItem', position: i + 1, item: { '@type': 'CreativeWork', name: p.title[L], url: p.link[1], description: `${p.role[L]} · ${p.studio[L]}. ${p.desc[L]}`, contributor: { '@id': id } } })) },
    { '@type': 'VideoObject', name: L ? 'Monitor — sound redesign by Federico Fernández Valdés' : 'Monitor — rediseño sonoro de Federico Fernández Valdés',
      description: L ? 'Sound redesign over Monitor, an animated horror short by Michael Berardini.' : 'Rediseño sonoro sobre Monitor, cortometraje animado de terror de Michael Berardini.',
      thumbnailUrl: SITE + '/img/monitor-poster.webp', contentUrl: SITE + '/video/monitor-redesign.mp4', uploadDate: '2026-12-17T12:00:00-03:00', duration: 'PT2M47S', contributor: { '@id': id } }
  ] };
  return `<script type="application/ld+json">\n${JSON.stringify(g, null, 1).replace(/</g, '\\u003c')}\n</script>\n`;
};

const trabajos = L => '\n' + P.map(p => `      <article class="cue"><h3>${esc(p.title[L])}</h3><p>${esc(p.role[L])} · ${esc(p.studio[L])} · ${esc(p.via[L])}</p><p>${esc(p.desc[L])}</p>${p.link ? `<p><a href="${esc(p.link[1])}">${esc(p.link[0])}</a></p>` : ''}</article>`).join('\n') + '\n    ';
const muestras = L => '\n' + S.map(s => `      <article class="ab"><h3>${esc(s.title[L])}</h3><p>${esc(s.tag[L])}. ${L ? 'Noise floor' : 'Piso de ruido'}: ${s.floor[0]} dBFS → ${s.floor[1]} dBFS.</p><p><a href="${s.a}">${L ? 'Original audio' : 'Audio original'}</a> · <a href="${s.b}">${L ? 'Cleaned audio' : 'Audio limpio'}</a></p></article>`).join('\n') + '\n    ';
const lang = L => L
  ? '<a href="../" hreflang="es" lang="es">ES</a><a href="#top" hreflang="en" lang="en" aria-current="page">EN</a>'
  : '<a href="#top" hreflang="es" lang="es" aria-current="page">ES</a><a href="en" hreflang="en" lang="en">EN</a>';

function fill(html, name, body) {
  const re = new RegExp(`(<!-- seo:${name} -->)[\\s\\S]*?(<!-- /seo:${name} -->)`);
  if (!re.test(html)) throw new Error('Falta el bloque seo:' + name + ' en index.html');
  return html.replace(re, (_, a, b) => a + (['head', 'jsonld'].includes(name) ? '\n' : '') + body + b);
}
const fillAll = (h, L) => [['head', head], ['jsonld', jsonld], ['lang', lang], ['muestras', muestras], ['trabajos', trabajos]].reduce((x, [n, f]) => fill(x, n, f(L)), h);

// español
const es = fillAll(read('index.html'), 0);
write('index.html', es);

// inglés
let en = es.replace('<html lang="es"', '<html lang="en"');
en = en.replace(/<(\w+)((?:\s[^<>]*?)?)\sdata-en="([^"]*)"([^<>]*)>([\s\S]*?)<\/\1>/g, (_, t, a, v, b) => `<${t}${a}${b}>${unesc(v)}</${t}>`);
en = en.replace(/<[^<>]*\sdata-en-label="[^<>]*>/g, t => { const v = t.match(/data-en-label="([^"]*)"/)[1]; return t.replace(/aria-label="[^"]*"/, `aria-label="${v}"`).replace(/\sdata-(en|es)-label="[^"]*"/g, ''); });
en = en.replace(/<[^<>]*\sdata-en-alt="[^<>]*>/g, t => { const v = t.match(/data-en-alt="([^"]*)"/)[1]; return t.replace(/\salt="[^"]*"/, ` alt="${v}"`).replace(/\sdata-en-alt="[^"]*"/, ''); });
en = fillAll(en, 1);
en = en.replace('cv/federico-fernandez-cv.pdf', 'cv/federico-fernandez-cv-en.pdf');
en = en.replace(/\b(href|src|poster)="(?=(img|css|js|media|video|audio|cv)\/|favicon|apple-touch|site\.webmanifest)/g, '$1="../');
if (/data-en[="-]/.test(en)) throw new Error('Quedó texto sin traducir en en/index.html');
mkdirSync(join(ROOT, 'en'), { recursive: true });
write('en/index.html', en);

// sitemap
const today = new Date().toISOString().slice(0, 10);
const alt = `    <xhtml:link rel="alternate" hreflang="es" href="${URLS[0]}"/>\n    <xhtml:link rel="alternate" hreflang="en" href="${URLS[1]}"/>\n    <xhtml:link rel="alternate" hreflang="x-default" href="${URLS[0]}"/>\n`;
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${URLS.map(u => `  <url>\n    <loc>${u}</loc>\n    <lastmod>${today}</lastmod>\n${alt}  </url>`).join('\n')}\n</urlset>\n`);

// llms.txt
write('llms.txt', `# Federico Fernández Valdés

> Editor y postproductor de audio en Buenos Aires, Argentina. Edición de diálogos, diseño sonoro y Foley para animación, cine y series, en español e inglés.

También figura como Federico Fernández o Federico A. Fernández, y con su estudio independiente, DixSound. Trabajó en producciones para Netflix y Discovery a través de Mundoloco CGI (no como proveedor directo de esas plataformas) y en Foley con Tauro's Sound.

- Sitio en español: ${URLS[0]}
- Site in English: ${URLS[1]}
- Mail: ${MAIL}
- WhatsApp: +54 9 11 3033-5957
- LinkedIn: ${PROFILES[0]}
- CV en español: ${SITE}/cv/federico-fernandez-cv.pdf
- Resume in English: ${SITE}/cv/federico-fernandez-cv-en.pdf

## Servicios

${SERVICES.map(s => `- **${s[0]}** (${s[1]}): ${s[2]}`).join('\n')}

## Trabajos

${P.map(p => `- **${p.title[0]}** · ${p.studio[0]} · ${p.via[0]}: ${p.role[0]}. ${p.desc[0]}${p.link ? ' ' + p.link[1] : ''}`).join('\n')}

## Muestras para escuchar

${S.map(s => `- ${s.title[0]} (${s.tag[0]}): [original](${SITE}/${s.a}), [limpio](${SITE}/${s.b}). El piso de ruido baja de ${s.floor[0]} a ${s.floor[1]} dBFS.`).join('\n')}
- Rediseño sonoro del corto animado *Monitor*, de Michael Berardini: ${SITE}/video/monitor-redesign.mp4

## Perfil

- Formación: producción musical en EMBA (3 años) y EMC (1 año).
- Idiomas: español nativo, inglés profesional.
- Trabajó en soporte técnico audiovisual en Accenture (octubre de 2025 a octubre de 2026).
- Disponibilidad inmediata para trabajo presencial, híbrido o remoto. También toma proyectos de audio de forma independiente.
`);
console.log('Listo: index.html, en/index.html, sitemap.xml y llms.txt');
