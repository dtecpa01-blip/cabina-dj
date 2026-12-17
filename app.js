import { STYLES, PERSONAS, REGIONS, line, parse } from './dj.js';
import { sp, redirectUri } from './spotify.js';
import { yt, parseLinks } from './youtube.js';
import { speakCloud, stopCloud, unlockAudio, cloudVoices, AZURE_DEFAULT } from './tts.js';

const $ = s => document.querySelector(s);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const store = {
  get(k, d) { try { const v = localStorage.getItem('cabina.' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('cabina.' + k, JSON.stringify(v)); } catch {} },
};

const DEFAULTS = { dj: 'Nova', name: '', persona: 'energetico', region: 'neutro', voice: '', rate: 1, pitch: 1, freq: 1, clientId: '', device: '', tts: 'system', elKey: '', elVoice: '', elModel: 'eleven_multilingual_v2', azKey: '', azRegion: '', azVoice: '', style: 'concentracion', styles: {} };
let cfg = { ...DEFAULTS, ...store.get('cfg', {}) };
sp.clientId = cfg.clientId;

const S = { on: false, style: cfg.style, custom: '', queue: [], cur: null, prev: null, busy: false, count: 0, playing: false, poll: null, wake: null };

// ---------- Voz ----------
let voices = [];
function loadVoices() {
  if (!('speechSynthesis' in window)) return;
  voices = speechSynthesis.getVoices().filter(v => /^es/i.test(v.lang));
  renderVoices();
}
function voice() {
  if (cfg.voice) { const v = voices.find(x => x.voiceURI === cfg.voice); if (v) return v; }
  for (const l of REGIONS[cfg.region].lang) { const v = voices.find(x => x.lang.replace('_', '-') === l); if (v) return v; }
  return voices[0] || null;
}
function speakOne(text) {
  return new Promise(res => {
    const u = new SpeechSynthesisUtterance(text);
    const v = voice();
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'es-ES';
    u.rate = +cfg.rate; u.pitch = +cfg.pitch;
    const t = setTimeout(res, 3000 + text.length * 110 / cfg.rate);
    u.onend = u.onerror = () => { clearTimeout(t); res(); };
    speechSynthesis.speak(u);
  });
}
async function say(text) {
  caption(text);
  if (!text) return;
  document.body.classList.add('talking');
  $('#airtxt').textContent = cfg.dj + ' hablando';
  stopCloud();
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  let done = false;
  if (cfg.tts !== 'system') {
    try { await speakCloud(text, cfg); done = true; }
    catch (e) { status((e && e.message ? e.message : 'La voz en la nube falló') + ' Uso la voz del celular mientras tanto.'); }
  }
  if (!done && 'speechSynthesis' in window) {
    for (const part of text.split(/(?<=[.!?…])\s+/)) if (part.trim()) await speakOne(part);
  }
  document.body.classList.remove('talking');
  $('#airtxt').textContent = S.on ? 'En el aire' : 'Fuera del aire';
}
const lineFor = (kind, ctx = {}) => line(kind, { style: styleName(), ...ctx }, cfg);

// ---------- Interfaz ----------
function caption(t, you) { const c = $('#caption'); c.textContent = t; c.classList.toggle('you', !!you); }
function status(msg) { const s = $('#status'); s.textContent = msg || ''; s.classList.toggle('show', !!msg); }
function styleName() { return S.style === 'custom' ? S.custom : (STYLES.find(s => s.id === S.style) || STYLES[0]).say; }

function renderChips() {
  $('#chips').innerHTML = STYLES.map(s => `<button class="chip" data-style="${s.id}" aria-pressed="${S.style === s.id}">${esc(s.label)}</button>`).join('');
}
function renderNow() {
  const c = S.cur;
  const tag = $('#srctag');
  tag.className = 'tag' + (c ? ' ' + c.src : '');
  tag.textContent = c ? (c.src === 'sp' ? 'Spotify' : 'YouTube') : 'Sin música';
  $('#ttl').textContent = c ? (c.title || 'Preparando…') : 'Nada sonando';
  $('#art').textContent = c ? (c.artist || '') : 'Elige un estilo y enciende la cabina';
  $('#ytbox').classList.toggle('show', !!c && c.src === 'yt');
}
function renderNext() {
  const q = S.queue.slice(0, 4);
  $('#next').innerHTML = q.length
    ? q.map(i => `<li><span class="tag ${i.src}">${i.src === 'sp' ? 'Spotify' : 'YouTube'}</span><span>${i.title ? esc(i.title) + ' <small>· ' + esc(i.artist) + '</small>' : '<small>Canción de YouTube</small>'}</span></li>`).join('')
    : '<li><small>La cola está vacía.</small></li>';
}
function renderPlay() {
  $('#icpause').toggleAttribute('hidden', !S.playing);
  $('#icplay').toggleAttribute('hidden', S.playing);
  $('#play').setAttribute('aria-label', S.playing ? 'Pausar' : 'Reproducir');
}

// ---------- Armar la cola ----------
function styleCfg(id) {
  const s = STYLES.find(x => x.id === id);
  return { pl: [], yt: '', genres: s ? s.genres.join(', ') : '', fav: true, ...(cfg.styles[id] || {}) };
}
let topCache = null;
async function buildQueue() {
  const pools = [], errors = [];
  const tryAdd = async (fn) => { try { const r = await fn(); if (r && r.length) pools.push(shuffle(r)); } catch (e) { errors.push(e.message); } };
  if (S.style === 'custom') {
    if (sp.connected) { await tryAdd(() => sp.search(S.custom)); await tryAdd(() => sp.search(S.custom, 10)); }
  } else {
    const sc = styleCfg(S.style);
    if (sp.connected) {
      for (const id of sc.pl) await tryAdd(() => sp.playlistTracks(id));
      if (sc.fav) await tryAdd(async () => { topCache = topCache || await sp.top(); return shuffle(topCache).slice(0, 6); });
      if (!sc.pl.length) {
        for (const g of sc.genres.split(',').map(x => x.trim()).filter(Boolean).slice(0, 4)) {
          const q = g.includes(':') ? g : `genre:"${g}"`;
          await tryAdd(() => sp.search(q, Math.floor(Math.random() * 4) * 10));
        }
      }
    }
    const links = parseLinks(sc.yt);
    if (links.length) {
      await yt.load('ytplayer');
      for (const l of links) {
        if (l.type === 'video') pools.push([{ src: 'yt', key: 'yt:' + l.id, id: l.id }]);
        else await tryAdd(async () => (await yt.listIds(l.id)).map(id => ({ src: 'yt', key: 'yt:' + id, id })));
      }
    }
  }
  // Mezcla: va tomando una canción de cada fuente por turnos
  const out = [], seen = new Set();
  while (out.length < 40 && pools.some(p => p.length)) {
    for (const p of pools) {
      const it = p.shift();
      if (it && !seen.has(it.key)) { seen.add(it.key); out.push(it); }
    }
  }
  if (!out.length && errors.length) status('No pude traer música: ' + errors[0]);
  return out;
}

// ---------- Reproducción ----------
function stopPoll() { clearInterval(S.poll); S.poll = null; }
async function stopCurrent() {
  stopPoll();
  if (!S.cur) return;
  if (S.cur.src === 'sp') await sp.pause(); else yt.pause();
  S.playing = false; renderPlay();
}
function ended(item) {
  if (S.cur !== item || item.done) return;
  item.done = true;
  stopPoll();
  advance('auto');
}
function watchSpotify(item) {
  stopPoll();
  let seen = false, busy = false;
  S.poll = setInterval(async () => {
    if (busy) return;
    busy = true;
    try {
      const s = await sp.state();
      const id = s && s.item && s.item.id;
      if (id !== item.id) { if (seen) ended(item); return; }
      if (s.is_playing) seen = true;
      if (S.playing !== s.is_playing) { S.playing = s.is_playing; renderPlay(); }
      const rem = s.item.duration_ms - s.progress_ms;
      if (s.is_playing && rem < 2600) {
        stopPoll();
        setTimeout(async () => { await sp.pause(); ended(item); }, Math.max(0, rem - 400));
      }
    } catch {} finally { busy = false; }
  }, 2000);
}
yt.onEnded = () => { if (S.cur && S.cur.src === 'yt') ended(S.cur); };

async function advance(kind = 'auto') {
  if (S.busy) return;
  S.busy = true;
  try {
    if (!S.queue.length) S.queue = await buildQueue();
    if (!S.queue.length) { S.cur = null; renderNow(); renderNext(); await say(lineFor('nomusic')); return; }
    const item = S.queue.shift();
    S.prev = S.cur; S.cur = item;
    renderNow(); renderNext();
    if (item.src === 'yt') {
      try { Object.assign(item, await yt.cue(item.id)); }
      catch (e) { status(e.message); S.busy = false; return advance('skip'); }
      renderNow();
    }
    S.count++;
    const freq = +cfg.freq;
    const talk = kind !== 'auto' || (freq > 0 && S.count % freq === 0);
    if (talk) {
      let t = '';
      if (kind === 'auto' && S.prev && S.prev.title && Math.random() < 0.3) t = lineFor('banter', { prev: S.prev.title }) + ' ';
      t += lineFor('intro', { title: item.title, artist: item.artist });
      await say(t);
    }
    if (S.cur !== item) return;
    if (item.src === 'sp') {
      try { await sp.play(item.uri, cfg.device); }
      catch (e) {
        if (e.status === 404 || e.reason === 'NO_ACTIVE_DEVICE') { await say(lineFor('nodevice')); S.queue.unshift(item); return; }
        if (e.status === 403) { status('Spotify no dejó reproducir (' + e.message + '). Revisa que tu cuenta sea Premium.'); return; }
        throw e;
      }
      watchSpotify(item);
    } else {
      yt.play();
      setTimeout(() => { if (S.cur === item && !yt.isPlaying()) status('Si YouTube no arrancó solo, toca el video para reproducirlo.'); }, 2500);
    }
    S.playing = true; renderPlay(); status('');
  } catch (e) {
    status(e.message);
  } finally {
    S.busy = false;
  }
}

async function power() {
  S.on = true;
  document.body.classList.add('on');
  $('#airtxt').textContent = 'En el aire';
  $('#power').hidden = true;
  $('#ctrl').hidden = false;
  try { S.wake = await navigator.wakeLock.request('screen'); S.wake.onrelease = () => { S.wake = null; }; } catch {}
  if (!sp.connected && !Object.values(cfg.styles).some(s => s.yt)) status('Aún no hay música conectada: abre la configuración para conectar Spotify o pegar enlaces de YouTube.');
  const talking = say(lineFor('start'));
  S.queue = await buildQueue();
  renderNext();
  await talking;
  await advance('start');
}

async function setStyle(id, custom = '') {
  S.style = id; S.custom = custom;
  if (id !== 'custom') { cfg.style = id; store.set('cfg', cfg); }
  renderChips();
  if (!S.on) return power();
  await stopCurrent();
  S.cur = null;
  const talking = say(lineFor('change'));
  S.queue = await buildQueue();
  renderNext();
  await talking;
  S.busy = false;
  await advance('style');
}

async function togglePlay() {
  if (!S.cur) return advance('start');
  if (S.playing) { await stopCurrent(); return; }
  try {
    if (S.cur.src === 'sp') { await sp.resume(); watchSpotify(S.cur); } else yt.play();
    S.playing = true; renderPlay();
  } catch (e) { status(e.message); }
}

async function handle(text) {
  if (!text.trim()) return;
  caption('Tú: ' + text, true);
  const a = parse(text);
  if (a.act === 'style') return setStyle(a.id);
  if (a.act === 'custom') return setStyle('custom', a.q);
  if (a.act === 'skip') { await stopCurrent(); return advance('skip'); }
  if (a.act === 'pause') { await stopCurrent(); return say(lineFor('pause')); }
  if (a.act === 'resume') return togglePlay();
  if (a.act === 'what') return say(S.cur && S.cur.title ? `Está sonando ${S.cur.title}, de ${S.cur.artist}.` : 'Ahora mismo no suena nada.');
  if (a.act === 'less' || a.act === 'more' || a.act === 'quiet') {
    cfg.freq = a.act === 'quiet' ? 0 : a.act === 'more' ? 1 : Math.min(3, (+cfg.freq || 1) + 1);
    store.set('cfg', cfg);
    return say(lineFor(a.act));
  }
  return say(lineFor('unknown'));
}

// ---------- Micrófono ----------
const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
if (!Rec) $('#mic').hidden = true;
$('#mic').onclick = () => {
  const r = new Rec();
  r.lang = (voice() && voice().lang) || 'es-ES';
  r.interimResults = false;
  r.maxAlternatives = 1;
  const btn = $('#mic');
  btn.classList.add('listening');
  caption('Te escucho…', true);
  r.onresult = e => handle(e.results[0][0].transcript);
  r.onerror = e => status(e.error === 'not-allowed' ? 'Permite el micrófono en el navegador para hablarle al DJ.' : 'No te escuché bien, intenta de nuevo.');
  r.onend = () => btn.classList.remove('listening');
  try { r.start(); } catch { btn.classList.remove('listening'); }
};

// ---------- Configuración ----------
function renderVoices() {
  const sel = $('#f-voice');
  if (!sel) return;
  sel.innerHTML = '<option value="">Automática (según tu forma de hablar)</option>' +
    voices.map(v => `<option value="${esc(v.voiceURI)}">${esc(v.name)} · ${esc(v.lang)}</option>`).join('');
  sel.value = cfg.voice;
}
let playlists = store.get('pls', []);
function renderStyleCfg() {
  $('#stylecfg').innerHTML = STYLES.map(s => {
    const c = styleCfg(s.id);
    const pls = playlists.length
      ? `<div class="pls">${playlists.map(p => `<label class="check"><input type="checkbox" data-pl="${esc(p.id)}" ${c.pl.includes(p.id) ? 'checked' : ''}>${esc(p.name)}</label>`).join('')}</div>`
      : `<p>${sp.connected ? 'Pulsa «Cargar mis playlists» (arriba) para elegirlas aquí.' : 'Conecta Spotify para elegir tus playlists.'}</p>`;
    return `<details data-sid="${s.id}"><summary>${esc(s.label)}</summary>
      <label>Playlists de Spotify</label>${pls}
      <label class="check"><input type="checkbox" data-k="fav" ${c.fav ? 'checked' : ''}>Mezclar con tus favoritas de Spotify</label>
      <label for="g-${s.id}">Géneros para buscar en Spotify (si no eliges playlists)</label>
      <input type="text" id="g-${s.id}" data-k="genres" value="${esc(c.genres)}">
      <label for="y-${s.id}">Enlaces de YouTube / YouTube Music</label>
      <textarea id="y-${s.id}" data-k="yt" placeholder="https://music.youtube.com/playlist?list=...">${esc(c.yt)}</textarea>
    </details>`;
  }).join('');
}
function fillSettings() {
  $('#f-dj').value = cfg.dj; $('#f-name').value = cfg.name;
  $('#f-persona').innerHTML = Object.entries(PERSONAS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
  $('#f-region').innerHTML = Object.entries(REGIONS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('');
  $('#f-persona').value = cfg.persona; $('#f-region').value = cfg.region;
  $('#f-rate').value = cfg.rate; $('#f-pitch').value = cfg.pitch; $('#f-freq').value = String(cfg.freq);
  $('#f-client').value = cfg.clientId;
  $('#f-tts').value = cfg.tts; $('#f-elkey').value = cfg.elKey; $('#f-elmodel').value = cfg.elModel;
  $('#f-elid').value = cfg.elVoice; $('#f-azkey').value = cfg.azKey; $('#f-azregion').value = cfg.azRegion;
  $('#f-azid').value = cfg.azVoice;
  showTts();
  $('#redir').textContent = redirectUri();
  $('#sp-off').hidden = sp.connected; $('#sp-on').hidden = !sp.connected;
  renderVoices(); renderStyleCfg();
  if (sp.connected) loadDevices();
}
function readSettings() {
  Object.assign(cfg, {
    dj: $('#f-dj').value.trim() || 'Nova', name: $('#f-name').value.trim(),
    persona: $('#f-persona').value, region: $('#f-region').value, voice: $('#f-voice').value,
    rate: +$('#f-rate').value, pitch: +$('#f-pitch').value, freq: +$('#f-freq').value,
    clientId: $('#f-client').value.trim(), device: $('#f-device').value || cfg.device,
    tts: $('#f-tts').value, elKey: $('#f-elkey').value.trim(), elModel: $('#f-elmodel').value,
    elVoice: $('#f-elid').value.trim(), azKey: $('#f-azkey').value.trim(), azRegion: $('#f-azregion').value.trim(),
    azVoice: $('#f-azid').value.trim(),
  });
  for (const d of document.querySelectorAll('#stylecfg details')) {
    const id = d.dataset.sid, prev = styleCfg(id);
    cfg.styles[id] = {
      pl: playlists.length ? [...d.querySelectorAll('[data-pl]:checked')].map(x => x.dataset.pl) : prev.pl,
      fav: d.querySelector('[data-k=fav]').checked,
      genres: d.querySelector('[data-k=genres]').value,
      yt: d.querySelector('[data-k=yt]').value.trim(),
    };
  }
  sp.clientId = cfg.clientId;
  store.set('cfg', cfg);
  $('#djname').textContent = cfg.dj;
}
async function loadDevices() {
  const sel = $('#f-device');
  try {
    const ds = await sp.devices();
    sel.innerHTML = '<option value="">El que esté activo</option>' + ds.map(d => `<option value="${esc(d.id)}">${esc(d.name)} (${esc(d.type)})</option>`).join('');
    const phone = ds.find(d => d.type === 'Smartphone');
    sel.value = ds.some(d => d.id === cfg.device) ? cfg.device : (phone ? phone.id : '');
  } catch (e) { sel.innerHTML = '<option value="">No se pudo leer: ' + esc(e.message) + '</option>'; }
}

function showTts() {
  const t = $('#f-tts').value;
  $('#tts-el').hidden = t !== 'elevenlabs';
  $('#tts-az').hidden = t !== 'azure';
  $('#tts-sys').hidden = t !== 'system';
  $('#f-azid').placeholder = 'Recomendada: ' + (AZURE_DEFAULT[$('#f-region').value] || AZURE_DEFAULT.neutro);
}
async function loadCloudVoices(btn, selId, inputId) {
  readSettings();
  btn.textContent = 'Cargando…';
  try {
    const vs = await cloudVoices(cfg);
    const sel = $(selId);
    sel.innerHTML = '<option value="">Elige una voz…</option>' + vs.map(v => `<option value="${esc(v.id)}">${esc(v.name)}</option>`).join('');
    sel.hidden = false;
    sel.value = $(inputId).value;
    sel.onchange = () => { if (sel.value) $(inputId).value = sel.value; };
    btn.textContent = vs.length + ' voces';
  } catch (e) { btn.textContent = 'Reintentar'; status(e.message); }
}
$('#f-tts').onchange = showTts;
$('#f-region').onchange = showTts;
$('#loadel').onclick = e => loadCloudVoices(e.target, '#f-elsel', '#f-elid');
$('#loadaz').onclick = e => loadCloudVoices(e.target, '#f-azsel', '#f-azid');
$('#openset').onclick = () => { fillSettings(); $('#set').showModal(); };
$('#saveset').onclick = () => { readSettings(); $('#set').close(); S.queue = []; if (S.on) status('Guardado. Los cambios de música se notan desde la próxima canción.'); };
$('#testvoice').onclick = () => { unlockAudio(); readSettings(); status(''); say(lineFor('start')); };
$('#copyredir').onclick = async e => { try { await navigator.clipboard.writeText(redirectUri()); e.target.textContent = 'Copiado'; } catch {} };
$('#spconnect').onclick = async () => { readSettings(); try { await sp.login(); } catch (e) { status(e.message); $('#set').close(); } };
$('#spout').onclick = () => { sp.logout(); fillSettings(); };
$('#refreshdev').onclick = loadDevices;
$('#loadpls').onclick = async e => {
  e.target.textContent = 'Cargando…';
  try { readSettings(); playlists = await sp.playlists(); store.set('pls', playlists); renderStyleCfg(); e.target.textContent = playlists.length + ' playlists cargadas'; }
  catch (err) { e.target.textContent = 'Reintentar'; status(err.message); }
};

// ---------- Controles ----------
$('#power').onclick = () => { unlockAudio(); if ('speechSynthesis' in window) speechSynthesis.speak(new SpeechSynthesisUtterance('')); yt.load('ytplayer'); power(); };
$('#play').onclick = togglePlay;
$('#skip').onclick = async () => { await stopCurrent(); advance('skip'); };
$('#chips').onclick = e => { const b = e.target.closest('[data-style]'); if (b) setStyle(b.dataset.style); };
$('#ask').onsubmit = e => { e.preventDefault(); const v = $('#askin').value; $('#askin').value = ''; handle(v); };
document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState === 'visible' && S.on && !S.wake) { try { S.wake = await navigator.wakeLock.request('screen'); S.wake.onrelease = () => { S.wake = null; }; } catch {} }
});

// ---------- Inicio ----------
$('#djname').textContent = cfg.dj;
renderChips(); renderPlay();
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
(async () => {
  try {
    if (await sp.handleRedirect()) { status('¡Spotify conectado! Elige en qué dispositivo suena y tus playlists.'); fillSettings(); $('#set').showModal(); }
  } catch (e) { status(e.message); }
  if (!store.get('cfg', null)) { fillSettings(); $('#set').showModal(); }
})();
