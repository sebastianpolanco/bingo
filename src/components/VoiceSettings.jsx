import { useEffect, useState } from "react";
import { isNaturalVoice, loadVoiceSettings, pickVoice, saveVoiceSettings, speak, supportsSpeech } from "../speech.js";
import { useVoices } from "../hooks/useSpeech.js";

/** Ventana para elegir la voz y la velocidad con que se cantan las bolas. */
export default function VoiceSettings({ onClose }) {
  const voices = useVoices();
  const [settings, setSettings] = useState(loadVoiceSettings);
  const current = pickVoice(settings.voiceURI);
  const hasNatural = voices.some(isNaturalVoice);

  useEffect(() => {
    const onKey = e => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  function update(patch) {
    const next = { ...settings, ...patch };
    setSettings(next);
    saveVoiceSettings(next);
  }

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="voiceTitle" onClick={onClose}>
      <div className="modal-box voice-box" onClick={e => e.stopPropagation()}>
        <h2 id="voiceTitle">🔊 Voz del bingo</h2>

        {!supportsSpeech() || voices.length === 0 ? (
          <p className="msg bad">Este navegador no tiene voces en español. Prueba con Microsoft Edge o Google Chrome.</p>
        ) : (
          <>
            <label className="field">
              Voz
              <select value={current?.voiceURI ?? ""} onChange={e => update({ voiceURI: e.target.value })}>
                {voices.map(v => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {isNaturalVoice(v) ? "⭐ " : ""}{v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Velocidad: <strong>{Math.round(settings.rate * 100)}%</strong></span>
              <input type="range" min="0.6" max="1.3" step="0.05" value={settings.rate}
                onChange={e => update({ rate: Number(e.target.value) })} />
            </label>

            <p className="hint">
              {hasNatural
                ? "⭐ = voz natural (suena más humana)."
                : "Para voces más naturales abre el bingo en Microsoft Edge (voces «Natural») o en Google Chrome (voces «Google»)."}
            </p>
          </>
        )}

        <div className="buttons">
          <button className="btn primary" onClick={() => speak("B... 7. I... 22. ¡Bingo!", settings)} disabled={!voices.length}>
            ▶ Probar
          </button>
          <button className="btn" onClick={onClose}>Listo</button>
        </div>
      </div>
    </div>
  );
}
