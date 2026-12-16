import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { availableVoices, getSpeechStatus, speak, stopSpeech, subscribeSpeech, supportsBrowserSpeech } from "../speech.js";

/** Devuelve una función para hablar (no hace nada si la voz está apagada). */
export function useSpeech(enabled) {
  // Algunos navegadores cargan las voces tarde: se piden una vez para que estén listas.
  useVoices();
  useEffect(() => {
    if (!enabled) stopSpeech();
    return stopSpeech;
  }, [enabled]);
  return useCallback(text => { if (enabled) speak(text); }, [enabled]);
}

export function useSpeechStatus() {
  return useSyncExternalStore(subscribeSpeech, getSpeechStatus, getSpeechStatus);
}

/** Incluye los audios del bingo aunque el navegador no tenga voces instaladas. */
export function useVoices() {
  const [voices, setVoices] = useState(availableVoices);

  useEffect(() => {
    if (!supportsBrowserSpeech()) return;
    const update = () => setVoices(availableVoices());
    update();
    window.speechSynthesis.addEventListener("voiceschanged", update);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", update);
  }, []);

  return voices;
}
