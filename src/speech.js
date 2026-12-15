// Voz para cantar las bolas (Web Speech API del navegador).
// Cada navegador trae voces distintas; se elige la más natural en español.

const SETTINGS_KEY = "bingo-voz-v1";
const DEFAULTS = { voiceURI: null, rate: 0.9 };

export const supportsSpeech = () => typeof window !== "undefined" && "speechSynthesis" in window;

/** Las voces neuronales ("Natural"/"Online" en Edge, "Google" en Chrome) suenan casi humanas. */
export const isNaturalVoice = v => /natural|neural|online/i.test(v.name);

function score(v) {
  let s = 0;
  if (isNaturalVoice(v)) s += 100;
  else if (/google/i.test(v.name)) s += 60;
  if (/^es[-_]CO/i.test(v.lang)) s += 20;      // Colombia
  else if (/^es[-_](MX|US|419)/i.test(v.lang)) s += 15;
  else if (/^es[-_]ES/i.test(v.lang)) s += 10;
  if (!v.localService) s += 2;
  return s;
}

/** Voces en español, de la más natural a la menos. */
export function spanishVoices() {
  if (!supportsSpeech()) return [];
  return speechSynthesis
    .getVoices()
    .filter(v => /^es([-_]|$)/i.test(v.lang))
    .sort((a, b) => score(b) - score(a) || a.name.localeCompare(b.name));
}

export function loadVoiceSettings() {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(SETTINGS_KEY)) };
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveVoiceSettings(settings) {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch { /* sin almacenamiento */ }
}

/** La voz elegida por el usuario o, si no hay, la más natural disponible. */
export function pickVoice(voiceURI) {
  const voices = spanishVoices();
  return voices.find(v => v.voiceURI === voiceURI) ?? voices[0] ?? null;
}

export function speak(text, settings = loadVoiceSettings()) {
  if (!supportsSpeech()) return;
  const u = new SpeechSynthesisUtterance(text);
  const voice = pickVoice(settings.voiceURI);
  if (voice) u.voice = voice;
  u.lang = voice?.lang ?? "es-CO";
  u.rate = settings.rate;
  u.pitch = 1;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

/** Nombre corto de una voz: "Microsoft Salome Online (Natural) - Spanish (Colombia)" → "Salome". */
export function shortVoiceName(v) {
  return v.name
    .replace(/^Microsoft\s+/i, "")
    .replace(/\s+Online/i, "")
    .replace(/\s*\((Natural|Neural)\)/i, "")
    .replace(/\s+-\s+.*$/, "")
    .trim() || v.name;
}

/** Cómo se pronuncia cada letra. Escrita sola, "B" la leen "be grande" algunas voces. */
const SPOKEN_LETTER = { B: "be", I: "i", N: "ene", G: "ge", O: "o" };

/** Texto que se canta para una bola: "be... 7". La pausa ayuda a entender la letra. */
export const ballPhrase = (letter, n) => `${SPOKEN_LETTER[letter] ?? letter}... ${n}`;
