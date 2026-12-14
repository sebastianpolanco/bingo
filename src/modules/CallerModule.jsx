import { useEffect, useRef, useState } from "react";
import { PATTERNS, TOTAL_BALLS, colorOf, label, letterOf } from "../bingo.js";
import { useBingoGame } from "../hooks/useBingoGame.js";
import { useSpeech } from "../hooks/useSpeech.js";
import Board from "../components/Board.jsx";
import VerifyPanel from "../components/VerifyPanel.jsx";

/** Módulo 1: el bombo. Saca las bolas y muestra los números que van saliendo. */
export default function CallerModule({ batchCode }) {
  const { drawn, drawnSet, last, finished, pattern, actions } = useBingoGame();
  const [auto, setAuto] = useState(false);
  const [speed, setSpeed] = useState(5);
  const [voice, setVoice] = useState(true);
  const speak = useSpeech(voice);

  // Cantar cada bola nueva (no la que ya estaba al abrir la página).
  const spokenCount = useRef(drawn.length);
  useEffect(() => {
    if (drawn.length > spokenCount.current && last) speak(`${letterOf(last)}, ${last}`);
    spokenCount.current = drawn.length;
  }, [drawn.length, last, speak]);

  // Modo automático.
  useEffect(() => {
    if (!auto || finished) return;
    const t = setInterval(actions.draw, speed * 1000);
    return () => clearInterval(t);
  }, [auto, finished, speed, actions]);
  useEffect(() => { if (finished) setAuto(false); }, [finished]);

  // Barra espaciadora = sacar bola.
  useEffect(() => {
    const onKey = e => {
      if (e.code === "Space" && e.target === document.body) { e.preventDefault(); actions.draw(); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [actions]);

  function toggleAuto() {
    if (!auto) actions.draw(); // la primera bola sale al instante
    setAuto(a => !a);
  }

  function newGame() {
    if (drawn.length && !confirm("¿Empezar una nueva partida? Se borrarán las bolas cantadas.")) return;
    setAuto(false);
    actions.newGame();
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.();
  }

  const recent = drawn.slice(-7, -1).reverse();

  return (
    <div className="caller-layout">
      <aside className="panel caller-side">
        <div className="ball-wrap">
          {last ? (
            // La key cambia con cada bola y así se repite la animación.
            <div key={last} className="ball pop" style={{ "--ball-color": colorOf(last) }}>
              <span className="ball-letter">{letterOf(last)}</span>
              <span className="ball-num">{last}</span>
            </div>
          ) : (
            <div className="ball empty">—</div>
          )}
        </div>
        <p className="ball-count">Bola {drawn.length} de {TOTAL_BALLS}</p>

        <div className="recent" aria-label="Bolas anteriores">
          {recent.map(n => (
            <div key={n} className="mini-ball" style={{ "--ball-color": colorOf(n) }}>{label(n)}</div>
          ))}
        </div>

        <button className="btn primary big" onClick={actions.draw} disabled={finished}>Sacar bola</button>
        <div className="buttons">
          <button className={`btn ${auto ? "active" : ""}`} onClick={toggleAuto} disabled={finished}>
            {auto ? "⏸ Pausar" : "▶ Automático"}
          </button>
          <button className="btn" onClick={actions.undo} disabled={!drawn.length || auto} title="Devuelve la última bola al bombo">
            ↶ Deshacer
          </button>
        </div>

        <div className="settings-row">
          <label className="speed" title="Tiempo entre bolas en modo automático">
            <span>Cada <strong>{speed} s</strong></span>
            <input type="range" min="2" max="15" value={speed} onChange={e => setSpeed(Number(e.target.value))} />
          </label>
          <label className="check compact" title="Cantar los números en voz alta">
            <input type="checkbox" checked={voice} onChange={e => setVoice(e.target.checked)} /> 🔊 Voz
          </label>
        </div>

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
          <span className="pattern-tag">Se juega a: {PATTERNS[pattern].short}</span>
        </div>
        {/* El tablero se ajusta al espacio disponible (ancho y alto) */}
        <div className="board-fit">
          <Board drawnSet={drawnSet} last={last} />
        </div>
      </section>

      <VerifyPanel key={batchCode} drawnSet={drawnSet} pattern={pattern} defaultCode={batchCode} />
    </div>
  );
}
