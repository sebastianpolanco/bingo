import { useEffect, useRef, useState } from "react";
import { PATTERNS, letterOf } from "../bingo.js";
import { bingoTime, isValidGame, useLiveGame } from "../hooks/useLiveGame.js";
import BingoCelebration from "../components/BingoCelebration.jsx";
import { useDerivedGame } from "../hooks/useBingoGame.js";
import { useSpeech } from "../hooks/useSpeech.js";
import BallDisplay from "../components/BallDisplay.jsx";
import Board from "../components/Board.jsx";
import VoiceSettings from "../components/VoiceSettings.jsx";
import SpeechNotice from "../components/SpeechNotice.jsx";
import { ballPhrase, prepareSpeech } from "../speech.js";

/** Vista de espectador: muestra en tiempo real la partida de un anfitrión. Solo lectura. */
export default function ViewerModule({ gameId }) {
  const { status, data, error } = useLiveGame(gameId);
  const game = isValidGame(data) ? data : null;
  const { drawn, drawnSet, last } = useDerivedGame(game);
  const [voice, setVoice] = useState(false);
  const speak = useSpeech(voice);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [celebrating, setCelebrating] = useState(false);

  // Anuncio de ¡Bingo! del anfitrión: se muestra cuando cambia la hora del anuncio
  // (no al abrir la página, para no repetir un anuncio viejo).
  const lastBingo = useRef(undefined);
  const bingoAt = bingoTime(data);
  useEffect(() => {
    if (status !== "ready") return;
    if (lastBingo.current !== undefined && bingoAt && bingoAt !== lastBingo.current) {
      setCelebrating(true);
      speak("¡Bingo!");
    }
    lastBingo.current = bingoAt;
  }, [status, bingoAt, speak]);

  // Cantar en voz alta las bolas nuevas (si el espectador lo activa).
  const spokenCount = useRef(null);
  useEffect(() => {
    if (spokenCount.current !== null && drawn.length > spokenCount.current && last) speak(ballPhrase(letterOf(last), last));
    if (game) spokenCount.current = drawn.length;
  }, [drawn.length, last, speak, game]);

  if (status === "loading" || status === "off") {
    return <div className="panel viewer-msg">Conectando con la partida…</div>;
  }
  if (status === "error") {
    return (
      <div className="panel viewer-msg">
        No se pudo conectar con la partida.<br />
        <small>
          {error?.code === "permission-denied"
            ? "El servicio de partidas en vivo no está disponible todavía."
            : "Revisa tu conexión a internet y vuelve a cargar la página."}
        </small>
      </div>
    );
  }
  if (!game) {
    return <div className="panel viewer-msg">Esta partida no existe o todavía no ha empezado.<br /><small>Revisa el enlace con quien canta el bingo.</small></div>;
  }

  return (
    <div className="caller-layout viewer-layout">
      <aside className="panel caller-side">
        <BallDisplay drawn={drawn} last={last} />
        <div className="viewer-info">
          <span className="live-badge"><span className="dot" /> En vivo</span>
          <p>Se juega a: <strong>{PATTERNS[game.pattern].short}</strong></p>
          <label className="check compact">
            <input type="checkbox" checked={voice} onChange={e => {
              if (e.target.checked) prepareSpeech();
              setVoice(e.target.checked);
            }} /> 🔊 Cantar en voz alta
          </label>
          {voice && <button className="link-btn" onClick={() => setVoiceOpen(true)}>⚙ Cambiar voz</button>}
          {voiceOpen && <VoiceSettings onClose={() => setVoiceOpen(false)} />}
          <SpeechNotice />
        </div>
      </aside>

      <section className="panel board-panel">
        <div className="board-head">
          <h2>Números cantados</h2>
          <span className="pattern-tag">Se juega a: {PATTERNS[game.pattern].short}</span>
        </div>
        <div className="board-fit">
          <Board drawnSet={drawnSet} last={last} />
        </div>
      </section>

      {celebrating && <BingoCelebration onClose={() => setCelebrating(false)} />}
    </div>
  );
}
