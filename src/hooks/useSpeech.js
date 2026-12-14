import { useCallback } from "react";

export function useSpeech(enabled) {
  return useCallback(
    text => {
      if (!enabled || !("speechSynthesis" in window)) return;
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "es-ES";
      u.rate = 0.95;
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    },
    [enabled]
  );
}
