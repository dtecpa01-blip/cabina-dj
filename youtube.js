// Reproductor oficial de YouTube (sirve para enlaces de YouTube y YouTube Music).
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ready = null, player = null, onEnd = () => {}, waiters = [];

// Convierte enlaces pegados (uno por línea) en playlists o videos.
export function parseLinks(text = '') {
  const out = [];
  for (const raw of text.split(/\s+/)) {
    const s = raw.trim();
    if (!s) continue;
    const list = s.match(/[?&]list=([\w-]+)/);
    const vid = s.match(/[?&]v=([\w-]{11})/) || s.match(/youtu\.be\/([\w-]{11})/) || s.match(/^([\w-]{11})$/);
    if (list && !/^RD/.test(list[1])) out.push({ type: 'list', id: list[1] });
    else if (vid) out.push({ type: 'video', id: vid[1] });
  }
  return out;
}

// "Artista - Canción (Official Video)" → { artist, title }
export function splitTitle(title = '', author = '') {
  const t = title.replace(/\s*[([][^)\]]*(official|oficial|video|lyric|letra|audio|visualizer|hd|4k)[^)\]]*[)\]]/gi, '').trim();
  const by = author.replace(/\s*-\s*Topic$/i, '').replace(/VEVO$/i, '').trim();
  const parts = t.split(/\s+[-–—]\s+/);
  if (parts.length >= 2) return { artist: parts[0], title: parts.slice(1).join(' - ') };
  return { artist: by, title: t };
}

function wait(states, ms) {
  return new Promise(res => {
    const w = st => { if (states.includes(st) || st === 'err') done(st); };
    const done = v => { clearTimeout(t); waiters = waiters.filter(x => x !== w); res(v); };
    const t = setTimeout(() => done('timeout'), ms);
    waiters.push(w);
  });
}

export const yt = {
  load(elId) {
    if (ready) return ready;
    ready = new Promise(res => {
      window.onYouTubeIframeAPIReady = () => {
        player = new YT.Player(elId, {
          width: '100%', height: '100%',
          playerVars: { playsinline: 1, rel: 0, modestbranding: 1 },
          events: {
            onReady: () => res(true),
            onStateChange: e => { waiters.forEach(w => w(e.data)); if (e.data === 0) onEnd(); },
            onError: () => waiters.forEach(w => w('err')),
          },
        });
      };
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      s.onerror = () => res(false);
      document.head.append(s);
    });
    return ready;
  },

  async listIds(id) {
    if (!(await ready)) return [];
    const p = wait([5, -1], 8000);
    player.cuePlaylist({ listType: 'playlist', list: id });
    await p;
    for (let i = 0; i < 10; i++) {
      const ids = player.getPlaylist && player.getPlaylist();
      if (ids && ids.length) return ids;
      await sleep(300);
    }
    return [];
  },

  async cue(id) {
    if (!(await ready)) throw new Error('No se pudo cargar YouTube.');
    const p = wait([5], 7000);
    player.cueVideoById(id);
    const st = await p;
    if (st === 'err') throw new Error('Ese video de YouTube no se puede reproducir aquí.');
    const d = (player.getVideoData && player.getVideoData()) || {};
    return splitTitle(d.title, d.author);
  },

  play() { player && player.playVideo(); },
  pause() { player && player.pauseVideo && player.pauseVideo(); },
  isPlaying() { return !!player && player.getPlayerState && player.getPlayerState() === 1; },
  set onEnded(f) { onEnd = f; },
};
