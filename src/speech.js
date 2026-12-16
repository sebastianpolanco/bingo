import catalog from "./voice-catalog.json" with { type: "json" };

const SETTINGS_KEY = "bingo-voz-v2";
const LEGACY_SETTINGS_KEY = "bingo-voz-v1";
const DEFAULTS = { voiceURI: null, rate: 1 };
const SPOKEN_LETTER = { B: "be", I: "i", N: "ene", G: "ge", O: "o" };
export const VOICE_SAMPLE = catalog.sample;
export const RECORDED_VOICES = catalog.voices.map(v => ({
  ...v, voiceURI: `bingo:${v.id}`, recorded: true, localService: true,
}));

export const supportsBrowserSpeech = () => typeof window !== "undefined" && "speechSynthesis" in window;
export const supportsAudio = () => typeof Audio !== "undefined";
export const supportsSpeech = () => supportsAudio() || supportsBrowserSpeech();
export const isNaturalVoice = v => Boolean(v.recorded) || /natural|neural|online/i.test(v.name);

function score(v) {
  let s = isNaturalVoice(v) ? 100 : /google/i.test(v.name) ? 60 : 0;
  if (/^es[-_]CO/i.test(v.lang)) s += 30;
  else if (/^es[-_](MX|US|419)/i.test(v.lang)) s += 25;
  else if (/^es[-_](?!ES\b|GQ\b)/i.test(v.lang)) s += 20;
  if (!v.localService) s += 2;
  return s;
}

/** Las voces instaladas siguen disponibles como alternativa a los audios incluidos. */
export function spanishVoices() {
  if (!supportsBrowserSpeech()) return [];
  return window.speechSynthesis.getVoices()
    .filter(v => /^es([-_]|$)/i.test(v.lang))
    .sort((a, b) => score(b) - score(a) || a.name.localeCompare(b.name));
}

export function availableVoices() {
  return [...(supportsAudio() ? RECORDED_VOICES : []), ...spanishVoices()];
}

function normalizeSettings(settings) {
  const rate = Number(settings?.rate);
  return {
    voiceURI: typeof settings?.voiceURI === "string" ? settings.voiceURI : null,
    rate: Number.isFinite(rate) && rate >= 0.6 && rate <= 1.3 ? rate : DEFAULTS.rate,
  };
}

export function loadVoiceSettings() {
  try {
    const saved = localStorage.getItem(SETTINGS_KEY);
    if (saved !== null) return normalizeSettings(JSON.parse(saved));
    // Al actualizar, adopta Salomé y conserva la velocidad de la versión anterior.
    const legacy = normalizeSettings(JSON.parse(localStorage.getItem(LEGACY_SETTINGS_KEY)));
    return { ...legacy, voiceURI: null };
  }
  catch { return { ...DEFAULTS }; }
}

export function saveVoiceSettings(settings) {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(normalizeSettings(settings))); }
  catch { /* sin almacenamiento */ }
}

/** Conserva la elección actual; por defecto usa la voz colombiana incluida. */
export function pickVoice(voiceURI) {
  const voices = availableVoices();
  return voices.find(v => v.voiceURI === voiceURI) ?? voices[0] ?? null;
}

export const ballPhrase = (letter, n) => `${SPOKEN_LETTER[letter] ?? letter}... ${n}`;

/** Solo se reproduce un archivo si coinciden tanto la letra como el número. */
export function recordedClip(text) {
  if (text === VOICE_SAMPLE) return "sample";
  if (text === "¡Bingo!") return "bingo";
  const match = /^(be|i|ene|ge|o)\.\.\. (\d+)$/.exec(text);
  if (!match) return null;
  const n = Number(match[2]);
  const letter = ["be", "i", "ene", "ge", "o"][Math.floor((n - 1) / 15)];
  return n >= 1 && n <= 75 && match[1] === letter ? String(n) : null;
}

const IDLE = { speaking: false, message: "", blocked: false };
let status = IDLE;
const listeners = new Set();
export const getSpeechStatus = () => status;
export const subscribeSpeech = listener => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
function setStatus(next) {
  status = { ...IDLE, ...next };
  listeners.forEach(listener => listener());
}

let audio;
let requestId = 0;
let lastRequest;
let primed = false;
function getAudio() {
  if (!audio) {
    audio = new Audio();
    audio.preload = "auto";
    audio.preservesPitch = true;
  }
  return audio;
}

// 10 ms de silencio PCM: permite habilitar el mismo reproductor al tocar un control en iOS.
const SILENCE = "data:audio/wav;base64,UklGRnQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YVAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==";

/** Debe llamarse desde el clic de sacar bola, automático o activar la voz. */
export function prepareSpeech() {
  if (!supportsAudio() || primed || status.speaking) return;
  const player = getAudio();
  const token = requestId;
  player.src = SILENCE;
  try {
    Promise.resolve(player.play()).then(() => {
      if (requestId === token) primed = true;
    }).catch(() => {});
  } catch { /* se mostrará la indicación al intentar cantar */ }
}

/** Cancela también reproducciones o errores pendientes de una bola anterior. */
export function stopSpeech() {
  requestId++;
  lastRequest = null;
  if (audio) {
    audio.onended = null;
    audio.onerror = null;
    audio.pause();
  }
  if (supportsBrowserSpeech()) window.speechSynthesis.cancel();
  setStatus(IDLE);
}

function playbackError(error, token) {
  if (requestId !== token) return;
  const blocked = error?.name === "NotAllowedError" || error?.error === "not-allowed";
  setStatus({
    blocked,
    message: blocked
      ? "Activa el audio para escuchar los números en este dispositivo."
      : "No se pudo reproducir la voz. Revisa el sonido y prueba de nuevo.",
  });
}

function speakBrowser(text, settings, token, message = "") {
  const voices = spanishVoices();
  const voice = voices.find(v => v.voiceURI === settings.voiceURI) ?? voices[0];
  if (!voice) {
    setStatus({ message: "No se pudo cargar el audio y no hay otra voz en español disponible. Revisa tu conexión e inténtalo de nuevo." });
    return;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.rate = settings.rate;
  utterance.pitch = 1;
  utterance.onend = () => { if (requestId === token) setStatus({ message }); };
  utterance.onerror = error => playbackError(error, token);
  setStatus({ speaking: true, message });
  try { window.speechSynthesis.speak(utterance); }
  catch (error) { playbackError(error, token); }
}

export function speak(text, options = loadVoiceSettings()) {
  stopSpeech();
  const token = requestId;
  const settings = normalizeSettings(options);
  lastRequest = { text, settings };
  const voice = pickVoice(settings.voiceURI);
  const clip = recordedClip(text);
  if (!voice?.recorded || !clip) {
    speakBrowser(text, settings, token);
    return;
  }

  const player = getAudio();
  const base = import.meta.env?.BASE_URL ?? "/";
  player.src = `${base}audio/bingo/${voice.id}/${clip}.mp3`;
  player.playbackRate = settings.rate;
  let failed = false;
  let attempt = 0;
  const release = () => {
    player.onended = null;
    player.onerror = null;
  };
  // Cada intento tiene su número: el rechazo de un intento anterior (por ejemplo
  // el AbortError que provoca load() al reintentar) no cuenta como otra falla.
  const start = () => {
    const mine = ++attempt;
    try {
      Promise.resolve(player.play()).then(() => {
        if (requestId === token) primed = true;
      }).catch(error => { if (mine === attempt) onError(error); });
    } catch (error) { onError(error); }
  };
  const onError = error => {
    if (requestId !== token || failed) return;
    if (error?.name === "NotAllowedError") {
      failed = true;
      release();
      player.pause();
      playbackError(error, token);
      return;
    }
    // Un corte de red o una interrupción pasajera: se reintenta una vez antes de
    // cambiar a la voz del dispositivo.
    if (attempt < 2) {
      console.warn("Audio de la voz: reintentando", clip, error);
      player.load?.();
      start();
      return;
    }
    console.warn("Audio de la voz: no se pudo reproducir", player.src, error);
    failed = true;
    release();
    player.pause();
    speakBrowser(text, settings, token, "No se pudo cargar la voz incluida. Se está usando una voz del dispositivo.");
  };
  player.onended = () => {
    if (requestId !== token) return;
    release(); // un error tardío de este clip ya no debe disparar la voz alternativa
    setStatus(IDLE);
  };
  player.onerror = onError;
  setStatus({ speaking: true });
  start();
}

/** Reintenta desde un gesto del usuario cuando el navegador bloqueó el audio. */
export function retrySpeech() {
  if (lastRequest) speak(lastRequest.text, lastRequest.settings);
}

export function shortVoiceName(v) {
  return v.name.replace(/^Microsoft\s+/i, "").replace(/\s+Online/i, "")
    .replace(/\s*\((Natural|Neural)\)/i, "").replace(/\s+-\s+.*$/, "").trim() || v.name;
}
