import { useEffect, useRef, useState } from "react";
import { PATTERNS, letterOf } from "../bingo.js";
import { useBingoGame } from "../hooks/useBingoGame.js";
import { announceBingo } from "../hooks/useLiveGame.js";
import { useSpeech, useSpeechStatus } from "../hooks/useSpeech.js";
import BallDisplay from "../components/BallDisplay.jsx";
import Board from "../components/Board.jsx";
import VerifyPanel from "../components/VerifyPanel.jsx";
import VoiceSettings from "../components/VoiceSettings.jsx";
import SpeechNotice from "../components/SpeechNotice.jsx";
import { ballPhrase, prepareSpeech, speak as speakNow, stopSpeech } from "../speech.js";
import BingoCelebration from "../components/BingoCelebration.jsx";

/**
 * Módulo 1: el bombo. Saca las bolas y muestra los números que van saliendo.
 * Con liveId (anfitrión con sesión iniciada) la partida se transmite en vivo.
 */
export default function CallerModule({ batchCode, liveId }) {
  const { drawn, drawnSet, last, finished, pattern, actions, live, syncing, syncError } = useBingoGame(liveId);
  const [auto, setAuto] = useState(false);
  const [speed, setSpeed] = useState(5);
  const [voice, setVoice] = useState(true);
  const speak = useSpeech(voice);
  const { speaking, blocked } = useSpeechStatus();
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [celebrating, setCelebrating] = useState(false);

  // Cantar cada bola nueva (no la que ya estaba al abrir la página).
  const spokenCount = useRef(drawn.length);
  const lastDrawAt = useRef(Date.now());
  useEffect(() => {
    if (drawn.length > spokenCount.current && last) {
      lastDrawAt.current = Date.now();
      speak(ballPhrase(letterOf(last), last));
    }
    spokenCount.current = drawn.length;
  }, [drawn.length, last, speak]);

  // Respeta el intervalo y espera a que termine la voz para no cortar el número.
  useEffect(() => {
    if (!auto || finished || speaking || blocked || voiceOpen) return;
    const delay = Math.max(0, speed * 1000 - (Date.now() - lastDrawAt.current));
    const t = setTimeout(actions.draw, delay);
    return () => clearTimeout(t);
  }, [auto, finished, speed, actions, speaking, blocked, voiceOpen, drawn.length]);
  useEffect(() => { if (finished) setAuto(false); }, [finished]);

  // Barra espaciadora = sacar bola.
  useEffect(() => {
    const onKey = e => {
      if (e.code === "Space" && e.target === document.body) {
        e.preventDefault();
        if (voice) prepareSpeech();
        actions.draw();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [actions, voice]);

  function drawBall() {
    if (voice) prepareSpeech();
    actions.draw();
  }

  function toggleAuto() {
    if (!auto) drawBall(); // la primera bola sale al instante
    setAuto(a => !a);
  }

  function newGame() {
    if (drawn.length && !confirm("¿Empezar una nueva partida? Se borrarán las bolas cantadas.")) return;
    setAuto(false);
    stopSpeech();
    actions.newGame();
  }

  // Botón ¡Bingo!: lo dice en voz alta (aunque la voz esté apagada), lo muestra en grande y pausa el automático.
  function shoutBingo() {
    setAuto(false);
    speakNow("¡Bingo!");
    setCelebrating(true);
    // Los espectadores lo ven al mismo tiempo.
    if (liveId) announceBingo(liveId).catch(() => {});
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.();
  }

  return (
    <div className="caller-layout">
      <aside className="panel caller-side">
        <BallDisplay drawn={drawn} last={last} />

        <button className="btn primary big" onClick={drawBall} disabled={finished || syncing}>Sacar bola</button>
        <div className="buttons">
          <button className={`btn ${auto ? "active" : ""}`} onClick={toggleAuto} disabled={finished}>
            {auto ? "⏸ Pausar" : "▶ Automático"}
          </button>
          <button className="btn" onClick={() => { stopSpeech(); actions.undo(); }} disabled={!drawn.length || auto} title="Devuelve la última bola al bombo">
            ↶ Deshacer
          </button>
        </div>

        <div className="settings-row">
          <label className="speed" title="Tiempo entre bolas en modo automático">
            <span>Cada <strong>{speed} s</strong></span>
            <input type="range" min="2" max="15" value={speed} onChange={e => setSpeed(Number(e.target.value))} />
          </label>
          <label className="check compact" title="Cantar los números en voz alta">
            <input type="checkbox" checked={voice} onChange={e => {
              if (e.target.checked) prepareSpeech();
              setVoice(e.target.checked);
            }} /> 🔊 Voz
          </label>
          <button className="btn icon-sm" onClick={() => setVoiceOpen(true)} title="Elegir voz y velocidad" aria-label="Elegir voz">⚙</button>
          {voiceOpen && <VoiceSettings onClose={() => setVoiceOpen(false)} />}
        </div>
        <SpeechNotice />

        <label className="field compact">
          Se juega a
          <select value={pattern} onChange={e => actions.setPattern(e.target.value)}>
            {Object.entries(PATTERNS).map(([key, p]) => <option key={key} value={key}>{p.name}</option>)}
          </select>
        </label>

        <div className="buttons">
          <button className="btn danger" onClick={newGame}>Nueva partida</button>
          <button className="btn icon" onClick={toggleFullscreen} title="Pantalla completa" aria-label="Pantalla completa">⛶</button>
        </div>
      </aside>

      <section className="panel board-panel">
        <div className="board-head">
          <h2>Números cantados</h2>
          <div className="board-tags">
            <button className="btn bingo-btn" onClick={shoutBingo} title="Anunciar ¡Bingo! en voz alta y en pantalla">🎉 ¡Bingo!</button>
            {live && (syncError ? (
              <span className="sync-tag error" title={syncError.message}>⚠ Sin conexión con Firebase</span>
            ) : (
              <span className="sync-tag">{syncing ? "Conectando…" : "📡 Transmitiendo"}</span>
            ))}
            <span className="pattern-tag">Se juega a: {PATTERNS[pattern].short}</span>
          </div>
        </div>
        {/* El tablero se ajusta al espacio disponible (ancho y alto) */}
        <div className="board-fit">
          <Board drawnSet={drawnSet} last={last} />
        </div>
      </section>

      <VerifyPanel key={batchCode} drawnSet={drawnSet} pattern={pattern} defaultCode={batchCode} />
      {celebrating && <BingoCelebration onClose={() => setCelebrating(false)} />}
    </div>
  );
}
