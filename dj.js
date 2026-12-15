// Personalidad y frases del DJ.
// Marcadores: {dj} nombre del DJ, {n} ", tu nombre" (o nada), {title}, {artist},
// {style}, {hora}, {franja} (días/tardes/noches), {prev}, {hola}, {wow}, {cool}.

export const STYLES = [
  { id: 'intenso', label: 'Intenso', say: 'intenso', genres: ['rock', 'hard rock', 'edm'] },
  { id: 'concentracion', label: 'Enfoque', say: 'concentración', genres: ['lo-fi', 'ambient', 'chillhop'] },
  { id: 'relax', label: 'Relax', say: 'relax', genres: ['acoustic', 'chill', 'bossa nova'] },
  { id: 'fiesta', label: 'Fiesta', say: 'fiesta', genres: ['reggaeton', 'dance pop', 'latin'] },
  { id: 'motivacion', label: 'Motivación', say: 'motivación', genres: ['pop', 'hip hop', 'funk'] },
  { id: 'nostalgia', label: 'Nostalgia', say: 'nostalgia', genres: ['year:2000-2009 pop', 'year:1990-1999 rock', 'year:1980-1989'] },
];

export const PERSONAS = {
  energetico: 'Energético',
  relajado: 'Relajado',
  divertido: 'Divertido',
  elegante: 'Elegante',
};

export const REGIONS = {
  neutro: { label: 'Neutro', lang: ['es-US', 'es-MX', 'es-419', 'es-ES'] },
  mx: { label: 'México', lang: ['es-MX', 'es-US', 'es-419'] },
  co: { label: 'Colombia', lang: ['es-CO', 'es-US', 'es-419', 'es-MX'] },
  ar: { label: 'Argentina', lang: ['es-AR', 'es-419', 'es-US'] },
  es: { label: 'España', lang: ['es-ES'] },
};

const SLANG = {
  neutro: { hola: ['¡Hola', '¡Qué tal'], wow: ['¡Qué bien!', '¡Increíble!'], cool: ['Qué buena', 'Genial'] },
  mx: { hola: ['¡Qué onda', '¡Quiubo'], wow: ['¡Órale!', '¡Qué chido!'], cool: ['Bien chida', 'Qué chido'] },
  co: { hola: ['¡Quiubo', '¡Qué más'], wow: ['¡Uy, qué nota!', '¡Qué chimba!'], cool: ['Qué bacano', 'Una berraquera'] },
  ar: { hola: ['¡Hola, hola', '¡Buenas'], wow: ['¡Uh, tremendo!', '¡Qué lindo!'], cool: ['Re copada', 'Una masa'] },
  es: { hola: ['¡Hola, hola', '¡Muy buenas'], wow: ['¡Qué pasada!', '¡Brutal!'], cool: ['Qué pasada', 'Mola mucho'] },
};

const P = {
  energetico: {
    start: [
      '{hola}{n}! Soy {dj} y hoy venimos con todo: sesión {style}. ¡Vamos!',
      '¡Se encienden las luces! {dj} en la cabina, modo {style} activado{n}.',
      'Son las {hora} y esto es {dj} en vivo. ¡Arrancamos con {style}!',
      '{hola}{n}! Qué bueno tenerte aquí. {dj} al mando y esto se llama {style}.',
    ],
    intro: [
      '¡Aquí va {title}, de {artist}! ¡A darle!',
      'Ahora suena {artist} con {title}. ¡Esto pega fuerte!',
      '{wow} Que no pare: {title}, de {artist}.',
      'Atención{n}: {artist}, {title}. ¡Dale volumen!',
      '¡Mantén el ritmo! Viene {title}, de {artist}.',
      'Siguiente disparo: {title}. ¡Con ustedes, {artist}!',
    ],
    anon: ['¡Seguimos sin frenar! Aquí va la que sigue.', '{wow} Que no pare la música.', '¡Otra más, a darle!'],
    change: [
      '{wow} Cambio de planes: ¡pasamos a modo {style}!',
      '¡Pedido recibido{n}! Ahora todo es {style}.',
      '¡Giro total! Nos vamos a {style}.',
    ],
    banter: [
      'Son las {hora}. ¡Hoy puedes con todo{n}!',
      '¿Sigues ahí{n}? ¡Pues esto sigue también!',
      'Eso fue {prev}. ¡{cool}!',
      '¡La energía no baja! Vamos por más.',
    ],
  },
  relajado: {
    start: [
      '{hola}{n}. Soy {dj}. Respira, ponte a gusto, que empezamos en modo {style}.',
      'Son las {hora}. Aquí {dj}, contigo, con algo de {style} para acompañarte.',
      'Sin prisa{n}. Arrancamos una sesión {style}, a tu ritmo.',
    ],
    intro: [
      'Ahora, {title}, de {artist}. Disfrútala.',
      'Te dejo con {artist}. Esta se llama {title}.',
      'Sin prisa: {title}, de {artist}.',
      'Algo bonito para este momento: {title}.',
      '{artist}, con {title}. Déjate llevar.',
    ],
    anon: ['Seguimos, con calma.', 'Aquí va la siguiente. Disfrútala.', 'Otra para acompañarte.'],
    change: [
      'Claro{n}. Cambiamos el ambiente a {style}.',
      'Hecho. Nos movemos suave hacia {style}.',
      'Va. Ahora, un poco de {style}.',
    ],
    banter: [
      'Son las {hora}. Acuérdate de tomar agua{n}.',
      'Eso fue {prev}. {cool}.',
      'Vamos bien{n}. Un paso a la vez.',
      'Si puedes, estira un poco la espalda. Aquí te espero.',
    ],
  },
  divertido: {
    start: [
      '{hola}{n}! Habla {dj}, el único DJ que no necesita café. Bueno, un poquito. Hoy toca {style}.',
      'Atención, atención: {dj} tomó la cabina y nadie pudo impedirlo. ¡Modo {style}!',
      'Son las {hora} y yo aquí, hablándole a un celular. Así es la fama. ¡Sesión {style}!',
    ],
    intro: [
      'Esta es {title}, de {artist}. Si no la cantas, al menos muévete un poquito.',
      'Siguiente en la lista: {artist}. Yo no elegí… bueno, sí elegí. {title}.',
      '{title}, de {artist}. Prometo no cantar encima.',
      'Ojo{n}, que viene {title}. {artist} no se anda con rodeos.',
      'Pon cara de concentración, que viene {title}, de {artist}.',
    ],
    anon: ['Otra canción. Yo tampoco sé cuál es, pero confío.', 'Siguiente tema. ¡Sorpresa!', 'Ahí va otra, sin spoilers.'],
    change: [
      '¿{style}? Me encanta cuando cambias de opinión{n}.',
      'Cambio de estilo: modo {style}. Mis audífonos ya se adaptaron.',
      'Pedido aceptado. Si alguien pregunta, {style} fue idea mía.',
    ],
    banter: [
      'Son las {hora}. Dato inútil: no tengo reloj, pero sé la hora.',
      'Eso fue {prev}. Aplausos imaginarios, por favor.',
      'Sigo aquí. No me voy a ningún lado; literalmente, no puedo.',
      '{wow} Esta cabina está que arde. Bueno, la batería de tu celular también.',
    ],
  },
  elegante: {
    start: [
      'Buenas {franja}{n}. Soy {dj}, y he preparado una selección {style} para ti.',
      'Te doy la bienvenida a esta sesión {style}. Soy {dj}.',
      'Son las {hora}. Comienza nuestra sesión {style}, con {dj} en la cabina.',
    ],
    intro: [
      'A continuación, {title}, interpretada por {artist}.',
      'Una pieza de {artist}: {title}.',
      'Escucha con atención: {title}, de {artist}.',
      'Seguimos con {artist} y {title}. Una elección exquisita.',
      'Para este momento, {title}. Firma {artist}.',
    ],
    anon: ['Continuamos con la siguiente pieza.', 'Una nueva selección para ti.', 'Seguimos.'],
    change: [
      'Por supuesto. Cambiamos a una selección {style}.',
      'Excelente elección{n}. Pasamos a {style}.',
      'Con gusto. Ahora, {style}.',
    ],
    banter: [
      'Son las {hora}. Que el resto del día sea tan bueno como esta música.',
      'Acabamos de escuchar {prev}. Un placer.',
      'Gracias por la compañía{n}.',
    ],
  },
};

// Frases fijas (no dependen de la personalidad)
const FIXED = {
  nomusic: 'No encontré música para este estilo. Abre la configuración y elige playlists o enlaces de YouTube.',
  nodevice: 'No encuentro tu Spotify. Abre la app de Spotify en el celular, pon cualquier canción un segundo y vuelve.',
  unknown: 'No te entendí. Prueba con "más intenso", "algo tranquilo" o "pon algo de" y un artista.',
  pause: 'Pausa. Aquí te espero.',
  less: 'Entendido, hablaré menos.',
  more: '¡Perfecto! Hablaré más seguido.',
  quiet: 'Me quedo callado, solo música. Dime "habla más" cuando me extrañes.',
};

const last = {};
const pick = (arr, key) => {
  if (arr.length < 2) return arr[0];
  let i;
  do i = Math.floor(Math.random() * arr.length); while (i === last[key]);
  last[key] = i;
  return arr[i];
};

export function cleanTitle(t = '') {
  return t
    .replace(/\s*[([](official|oficial|video|lyric|letra|audio|visualizer|hd|4k|remaster|feat\.?|ft\.?|with|con)[^)\]]*[)\]]/gi, '')
    .replace(/\s+-\s+(remaster|remastered|live|en vivo|radio edit|single version|\d{4}).*$/i, '')
    .trim();
}

export function line(kind, ctx, cfg) {
  if (FIXED[kind]) return FIXED[kind];
  const bank = P[cfg.persona] || P.energetico;
  const slang = SLANG[cfg.region] || SLANG.neutro;
  let tpl = pick(bank[kind] || bank.anon, cfg.persona + kind);
  if (kind === 'intro' && !(ctx.title && ctx.artist)) tpl = pick(bank.anon, cfg.persona + 'anon');
  if (tpl.includes('{prev}') && !ctx.prev) tpl = pick(bank.anon, cfg.persona + 'anon');
  const d = new Date();
  const h = d.getHours();
  const vars = {
    dj: cfg.dj || 'Nova',
    n: cfg.name ? ', ' + cfg.name : '',
    title: cleanTitle(ctx.title || ''),
    artist: ctx.artist || '',
    style: ctx.style || '',
    prev: ctx.prev || '',
    hora: d.toLocaleTimeString('es', { hour: 'numeric', minute: '2-digit' }),
    franja: h < 12 ? 'días' : h < 20 ? 'tardes' : 'noches',
    hola: pick(slang.hola, 'hola'),
    wow: pick(slang.wow, 'wow'),
    cool: pick(slang.cool, 'cool'),
  };
  return tpl.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
}

// Entiende lo que pides, por voz o escrito.
export function parse(text) {
  const t = text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
  const has = (...w) => w.some(x => t.includes(x));
  if (has('siguiente', 'salta', 'otra cancion', 'cambia la cancion', 'next')) return { act: 'skip' };
  if (has('habla menos', 'callate', 'menos charla')) return { act: 'less' };
  if (has('no hables', 'solo musica', 'silencio')) return { act: 'quiet' };
  if (has('habla mas', 'mas charla')) return { act: 'more' };
  if (has('que suena', 'quien canta', 'que cancion', 'como se llama')) return { act: 'what' };
  if (/^(pausa|para|deten|stop)/.test(t) || has('pon pausa')) return { act: 'pause' };
  if (/^(sigue|continua|play|reanuda|dale play)/.test(t)) return { act: 'resume' };
  const m = t.match(/(?:pon(?:me)?|quiero(?: escuchar)?|toca|reproduce|algo de|musica de)\s+(?:algo de |musica de |canciones de |un poco de )?(.+)/);
  const styleMap = [
    ['intenso', ['intens', 'energia', 'duro', 'potente', 'rock', 'fuerte', 'cardio', 'entren']],
    ['concentracion', ['concentr', 'trabaj', 'estudi', 'enfoc', 'foco']],
    ['relax', ['relaj', 'tranquil', 'calma', 'chill', 'suave', 'dormir', 'descans']],
    ['fiesta', ['fiesta', 'bailar', 'perreo', 'party', 'rumba', 'parranda']],
    ['motivacion', ['motiv', 'animo', 'arriba', 'positiv', 'feliz', 'alegre']],
    ['nostalgia', ['nostalg', 'viejit', 'recuerdo', 'clasic', 'antigu', 'de antes']],
  ];
  // "pon algo de Bad Bunny" → búsqueda libre, salvo que sea un estilo conocido
  for (const [id, keys] of styleMap) {
    if (keys.some(k => t.includes(k)) && (!m || keys.some(k => m[1].includes(k)) && m[1].split(' ').length <= 3)) return { act: 'style', id };
  }
  if (m && m[1].length > 1) return { act: 'custom', q: text.trim().split(/\s+/).slice(-m[1].split(/\s+/).length).join(' ') };
  return { act: 'unknown' };
}
