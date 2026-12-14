import { useCallback, useEffect, useState } from "react";
import { speak, spanishVoices, supportsSpeech } from "../speech.js";

/** Devuelve una función para hablar (no hace nada si la voz está apagada). */
export function useSpeech(enabled) {
  // Algunos navegadores cargan las voces tarde: se piden una vez para que estén listas.
  useVoices();
  return useCallback(text => { if (enabled) speak(text); }, [enabled]);
}

/** Lista de voces en español; se actualiza cuando el navegador termina de cargarlas. */
export function useVoices() {
  const [voices, setVoices] = useState(spanishVoices);

  useEffect(() => {
    if (!supportsSpeech()) return;
    const update = () => setVoices(spanishVoices());
    update();
    speechSynthesis.addEventListener("voiceschanged", update);
    return () => speechSynthesis.removeEventListener("voiceschanged", update);
  }, []);

  return voices;
}
