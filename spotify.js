// Conexión con Spotify: inicio de sesión (PKCE, sin servidor) y control de tu app de Spotify.
const AUTH = 'https://accounts.spotify.com';
const API = 'https://api.spotify.com/v1';
const SCOPES = [
  'user-read-playback-state', 'user-modify-playback-state', 'user-read-currently-playing',
  'playlist-read-private', 'playlist-read-collaborative', 'user-top-read', 'user-library-read',
].join(' ');

const sleep = ms => new Promise(r => setTimeout(r, ms));
const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ls = {
  get(k) { try { return JSON.parse(localStorage.getItem('cabina.' + k)); } catch { return null; } },
  set(k, v) { try { v == null ? localStorage.removeItem('cabina.' + k) : localStorage.setItem('cabina.' + k, JSON.stringify(v)); } catch {} },
};

export const redirectUri = () => location.origin + location.pathname.replace(/index\.html$/, '');

let tok = ls.get('sptok');

export const sp = {
  clientId: '',
  get connected() { return !!(tok && tok.refresh); },

  async login() {
    if (!this.clientId) throw new Error('Primero pega tu Client ID de Spotify.');
    const verifier = b64url(crypto.getRandomValues(new Uint8Array(48)));
    ls.set('spver', verifier);
    const challenge = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
    const q = new URLSearchParams({
      client_id: this.clientId, response_type: 'code', redirect_uri: redirectUri(),
      code_challenge_method: 'S256', code_challenge: challenge, scope: SCOPES,
    });
    location.href = AUTH + '/authorize?' + q;
  },

  // Al volver de Spotify, la dirección trae ?code=...
  async handleRedirect() {
    const q = new URLSearchParams(location.search);
    const code = q.get('code'), err = q.get('error');
    if (!code && !err) return false;
    history.replaceState(null, '', redirectUri());
    if (err) throw new Error('Spotify no autorizó la conexión (' + err + ').');
    await this._token({ grant_type: 'authorization_code', code, redirect_uri: redirectUri(), code_verifier: ls.get('spver') });
    ls.set('spver', null);
    return true;
  },

  async _token(params) {
    const r = await fetch(AUTH + '/api/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ client_id: this.clientId, ...params }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      if (params.grant_type === 'refresh_token') this.logout();
      throw new Error('Spotify: ' + (j.error_description || j.error || 'no se pudo iniciar sesión'));
    }
    tok = { access: j.access_token, refresh: j.refresh_token || (tok && tok.refresh), exp: Date.now() + (j.expires_in - 60) * 1000 };
    ls.set('sptok', tok);
  },

  logout() { tok = null; ls.set('sptok', null); },

  async api(path, opt = {}, retry = true) {
    if (!tok) throw new Error('Spotify no está conectado.');
    if (Date.now() > tok.exp) await this._token({ grant_type: 'refresh_token', refresh_token: tok.refresh });
    const headers = { Authorization: 'Bearer ' + tok.access };
    if (opt.body) headers['Content-Type'] = 'application/json';
    const r = await fetch(path.startsWith('http') ? path : API + path, { ...opt, headers });
    if (r.status === 401 && retry) { tok.exp = 0; return this.api(path, opt, false); }
    if (r.status === 429 && retry) { await sleep((+r.headers.get('Retry-After') || 2) * 1000); return this.api(path, opt, false); }
    const txt = await r.text();
    let j = null;
    try { j = txt ? JSON.parse(txt) : null; } catch {}
    if (!r.ok) {
      const e = new Error((j && j.error && j.error.message) || 'Spotify respondió ' + r.status);
      e.status = r.status;
      e.reason = j && j.error && j.error.reason;
      throw e;
    }
    return j;
  },

  track(t) {
    if (!t || t.type !== 'track' || t.is_local || !t.uri) return null;
    return { src: 'sp', key: 'sp:' + t.id, uri: t.uri, id: t.id, title: t.name, artist: (t.artists || []).map(a => a.name).join(', ') };
  },

  async playlists() {
    const out = [];
    let url = '/me/playlists?limit=50';
    for (let i = 0; i < 4 && url; i++) {
      const j = await this.api(url);
      out.push(...(j.items || []).filter(Boolean).map(p => ({ id: p.id, name: p.name })));
      url = j.next;
    }
    return out;
  },

  async playlistTracks(id) {
    let j;
    try { j = await this.api(`/playlists/${id}/items?limit=100`); }
    catch { j = await this.api(`/playlists/${id}/tracks?limit=100`); }
    return (j.items || []).map(it => this.track(it.item || it.track)).filter(Boolean);
  },

  async top() {
    const j = await this.api('/me/top/tracks?limit=30&time_range=short_term');
    return (j.items || []).map(t => this.track(t)).filter(Boolean);
  },

  async search(q, offset = 0) {
    const j = await this.api('/search?' + new URLSearchParams({ q, type: 'track', limit: '10', offset: String(offset) }));
    return ((j.tracks && j.tracks.items) || []).map(t => this.track(t)).filter(Boolean);
  },

  async devices() { return ((await this.api('/me/player/devices')) || {}).devices || []; },

  async play(uri, device) {
    const q = device ? '?device_id=' + encodeURIComponent(device) : '';
    const body = JSON.stringify({ uris: [uri] });
    try {
      await this.api('/me/player/play' + q, { method: 'PUT', body });
    } catch (e) {
      if (e.status !== 404 || !device) throw e;
      await this.api('/me/player', { method: 'PUT', body: JSON.stringify({ device_ids: [device], play: false }) });
      await sleep(700);
      await this.api('/me/player/play' + q, { method: 'PUT', body });
    }
  },

  async pause() { try { await this.api('/me/player/pause', { method: 'PUT' }); } catch {} },
  async resume() { await this.api('/me/player/play', { method: 'PUT' }); },
  state() { return this.api('/me/player'); },
};
