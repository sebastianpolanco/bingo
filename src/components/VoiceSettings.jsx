import { useEffect, useMemo, useState } from "react";
import Modal from "./Modal.jsx";
import SpeechNotice from "./SpeechNotice.jsx";
import { compareCountries, countryFlag, countryName, countryOf } from "../countries.js";
import { isNaturalVoice, loadVoiceSettings, pickVoice, saveVoiceSettings, shortVoiceName, speak, stopSpeech, supportsSpeech, VOICE_SAMPLE } from "../speech.js";
import { useVoices } from "../hooks/useSpeech.js";

/** Ventana para elegir la voz (agrupada por país) y la velocidad con que se cantan las bolas. */
export default function VoiceSettings({ onClose }) {
  const voices = useVoices();
  const [settings, setSettings] = useState(loadVoiceSettings);
  const current = pickVoice(settings.voiceURI);
  const hasNatural = voices.some(isNaturalVoice);
  useEffect(() => stopSpeech, []);

  // { país: [voces] }, con las naturales primero dentro de cada país.
  const groups = useMemo(() => {
    const map = new Map();
    for (const v of voices) {
      const c = countryOf(v.lang);
      if (!map.has(c)) map.set(c, []);
      map.get(c).push(v);
    }
    return [...map.entries()]
      .sort(([a, aVoices], [b, bVoices]) =>
        Number(bVoices.some(v => v.recorded)) - Number(aVoices.some(v => v.recorded)) || compareCountries(a, b))
      .map(([country, list]) => [
        country,
        list.sort((a, b) => Number(Boolean(b.recorded)) - Number(Boolean(a.recorded)) || isNaturalVoice(b) - isNaturalVoice(a) || shortVoiceName(a).localeCompare(shortVoiceName(b))),
      ]);
  }, [voices]);

  function update(patch) {
    const next = { ...settings, ...patch };
    setSettings(next);
    saveVoiceSettings(next);
    return next;
  }

  // Al tocar una voz se elige y se escucha de inmediato.
  function choose(v) {
    speak(VOICE_SAMPLE, update({ voiceURI: v.voiceURI }));
  }

  return (
    <Modal onClose={onClose} labelledBy="voiceTitle" className="voice-box">
      <h2 id="voiceTitle">🔊 Voz del bingo</h2>

      {!supportsSpeech() || voices.length === 0 ? (
        <p className="msg bad">Este navegador no permite reproducir la voz. Prueba con un navegador actualizado.</p>
      ) : (
        <>
          <p className="hint">
            Salomé y Jorge incluyen una voz natural para las 75 bolas y «¡Bingo!».
            Toca una voz para escucharla.
          </p>

          <div className="voice-list" role="group" aria-label="Voces">
            {groups.map(([country, list]) => {
              const flag = countryFlag(country);
              return (
                <section key={country} className="voice-group">
                  <h3>
                    {flag ? <img src={flag} alt="" className="flag" /> : <span className="flag flag-none">🌎</span>}
                    {countryName(country)}
                    <span className="voice-count">{list.length}</span>
                  </h3>
                  {list.map(v => {
                    const selected = v.voiceURI === current?.voiceURI;
                    return (
                      <button
                        key={v.voiceURI}
                        type="button"
                        aria-pressed={selected}
                        className={`voice-item ${selected ? "selected" : ""}`}
                        onClick={() => choose(v)}
                        title={v.name}
                      >
                        <span className="voice-details">
                          <span className="voice-name">{shortVoiceName(v)}</span>
                          <span className="voice-source">{v.recorded ? `${v.gender} · Audio incluido` : "Voz del dispositivo"}</span>
                        </span>
                        {isNaturalVoice(v) && <span className="voice-natural">⭐ Natural</span>}
                        {selected && <span className="voice-check">✓</span>}
                      </button>
                    );
                  })}
                </section>
              );
            })}
          </div>

          <label className="field">
            <span>Velocidad: <strong>{Math.round(settings.rate * 100)}%</strong></span>
            <input type="range" min="0.6" max="1.3" step="0.05" value={settings.rate}
              onChange={e => update({ rate: Number(e.target.value) })} />
          </label>

          {!hasNatural && (
            <p className="hint">La calidad de las voces del dispositivo depende del navegador.</p>
          )}
        </>
      )}

      <SpeechNotice />

      <div className="buttons">
        <button className="btn primary" onClick={() => speak(VOICE_SAMPLE, settings)} disabled={!voices.length}>▶ Probar</button>
        <button className="btn" onClick={onClose}>Listo</button>
      </div>
    </Modal>
  );
}
