// Voces naturales en la nube. La clave se guarda solo en el navegador de tu celular.
const cache = new Map();
let audio = null;

const xml = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);

// Voces de Azure recomendadas según la forma de hablar
export const AZURE_DEFAULT = {
  neutro: 'es-US-AlonsoNeural', mx: 'es-MX-JorgeNeural', co: 'es-CO-GonzaloNeural',
  ar: 'es-AR-TomasNeural', es: 'es-ES-AlvaroNeural',
};

// ElevenLabs: estabilidad baja = más expresivo
const EL_STYLE = {
  energetico: { stability: 0.3, style: 0.55 }, divertido: { stability: 0.3, style: 0.6 },
  relajado: { stability: 0.6, style: 0.2 }, elegante: { stability: 0.55, style: 0.3 },
};

async function elevenlabs(text, c) {
  if (!c.elKey || !c.elVoice) throw new Error('Falta la clave o la voz de ElevenLabs.');
  const st = EL_STYLE[c.persona] || EL_STYLE.energetico;
  const model = c.elModel || 'eleven_multilingual_v2';
  const settings = model === 'eleven_v3'
    ? { stability: st.stability < 0.5 ? 0 : 0.5 }
    : { stability: st.stability, similarity_boost: 0.8, style: st.style, use_speaker_boost: true, speed: Math.min(1.2, Math.max(0.7, +c.rate || 1)) };
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(c.elVoice)}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': c.elKey, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
    body: JSON.stringify({ text, model_id: model, language_code: model === 'eleven_multilingual_v2' ? undefined : 'es', voice_settings: settings }),
  });
  if (!r.ok) {
    let m = 'ElevenLabs respondió ' + r.status;
    try { const j = await r.json(); m = 'ElevenLabs: ' + ((j.detail && (j.detail.message || j.detail)) || m); } catch {}
    throw new Error(typeof m === 'string' ? m : 'ElevenLabs: error');
  }
  return r.blob();
}

async function azure(text, c) {
  if (!c.azKey || !c.azRegion) throw new Error('Falta la clave o la región de Azure.');
  const name = c.azVoice || AZURE_DEFAULT[c.region] || AZURE_DEFAULT.neutro;
  const lang = name.split('-').slice(0, 2).join('-');
  const rate = Math.round(((+c.rate || 1) - 1) * 100);
  const pitch = Math.round(((+c.pitch || 1) - 1) * 50);
  const ssml = `<speak version="1.0" xml:lang="${lang}"><voice name="${xml(name)}"><prosody rate="${rate >= 0 ? '+' : ''}${rate}%" pitch="${pitch >= 0 ? '+' : ''}${pitch}%">${xml(text)}</prosody></voice></speak>`;
  const r = await fetch(`https://${encodeURIComponent(c.azRegion.trim())}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: 'POST',
    headers: { 'Ocp-Apim-Subscription-Key': c.azKey, 'Content-Type': 'application/ssml+xml', 'X-Microsoft-OutputFormat': 'audio-24khz-96kbitrate-mono-mp3' },
    body: ssml,
  });
  if (!r.ok) throw new Error(r.status === 401 ? 'Azure: la clave o la región no son correctas.' : 'Azure respondió ' + r.status);
  return r.blob();
}

export async function cloudVoices(c) {
  if (c.tts === 'elevenlabs') {
    const r = await fetch('https://api.elevenlabs.io/v1/voices', { headers: { 'xi-api-key': c.elKey } });
    if (!r.ok) throw new Error('No pude leer tus voces de ElevenLabs (' + r.status + '). Puedes pegar el ID de la voz a mano.');
    const j = await r.json();
    return (j.voices || []).map(v => ({ id: v.voice_id, name: v.name + (v.labels && v.labels.accent ? ' · ' + v.labels.accent : '') }));
  }
  if (c.tts === 'azure') {
    const r = await fetch(`https://${encodeURIComponent(c.azRegion.trim())}.tts.speech.microsoft.com/cognitiveservices/voices/list`, { headers: { 'Ocp-Apim-Subscription-Key': c.azKey } });
    if (!r.ok) throw new Error('No pude leer las voces de Azure (' + r.status + '). Revisa la clave y la región.');
    return (await r.json()).filter(v => /^es-/.test(v.Locale)).map(v => ({ id: v.ShortName, name: `${v.LocalName} · ${v.LocaleName || v.Locale}` }));
  }
  return [];
}

// Crea el audio (con caché) y lo reproduce. Devuelve una promesa que termina al acabar de hablar.
export async function speakCloud(text, c) {
  const key = [c.tts, c.elVoice, c.elModel, c.azVoice, c.region, c.persona, c.rate, c.pitch, text].join('|');
  let url = cache.get(key);
  if (!url) {
    const blob = await (c.tts === 'elevenlabs' ? elevenlabs(text, c) : azure(text, c));
    url = URL.createObjectURL(blob);
    cache.set(key, url);
    if (cache.size > 40) { const [k, u] = cache.entries().next().value; URL.revokeObjectURL(u); cache.delete(k); }
  }
  audio = audio || new Audio();
  audio.src = url;
  await new Promise((res, rej) => {
    const t = setTimeout(res, 60000);
    audio.onended = () => { clearTimeout(t); res(); };
    audio.onerror = () => { clearTimeout(t); rej(new Error('No se pudo reproducir la voz.')); };
    audio.play().catch(e => { clearTimeout(t); rej(e); });
  });
}

export function stopCloud() { if (audio) { audio.pause(); audio.onended && audio.onended(); } }

// Llamar dentro de un toque del usuario para que el celular permita el audio después.
export function unlockAudio() {
  audio = audio || new Audio();
  audio.src = 'data:audio/mp3;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4Ljc2LjEwMAAAAAAAAAAAAAAA//tQxAADB8AhSmxhIIEVCSiJrDCQBTcu3UrAIwUdkRgQbFAZC1CQEwTJ9mjRvBA4UOLD8nKVOWfh+UlK3z/177OXrfOdKl7pyn3Xf//WreyTRUoAWgBgkOAGbZHBgG1OF6zM82DWbZaUmMBptgQhGjsyYqc9ae9XFz280948NMBWInljyzsNRFLPWdnZGWrddDsjK1unuSrVN9jJsK8KuQtQCtMBjCEtImISdNKJOopIpBFpNSMbIHCSRpRR5iakjTiyzLhchUUBwCgyKiweBv/7UsQbg8isVNoMPMjAAAA0gAAABEVFGmgqK////9bP/6XCykxBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq';
  audio.play().then(() => audio.pause()).catch(() => {});
}
