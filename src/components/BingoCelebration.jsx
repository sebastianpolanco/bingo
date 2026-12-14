import { useEffect } from "react";
import { createPortal } from "react-dom";

const CONFETTI = ["🎉", "🎊", "⭐", "🎉", "🎊", "✨", "🎉", "⭐", "🎊", "✨", "🎉", "🎊"];

/** Anuncio grande de "¡BINGO!" sobre toda la pantalla. Se cierra solo o con un clic. */
export default function BingoCelebration({ onClose, duration = 3500 }) {
  useEffect(() => {
    const t = setTimeout(onClose, duration);
    const onKey = e => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => { clearTimeout(t); document.removeEventListener("keydown", onKey); };
  }, [onClose, duration]);

  return createPortal(
    <div className="celebration" onClick={onClose} role="alert">
      {CONFETTI.map((c, i) => (
        <span key={i} className="confetti" style={{ "--x": `${(i * 8.3) % 100}%`, "--d": `${(i % 5) * 0.25}s` }}>{c}</span>
      ))}
      <div className="celebration-text">
        <span className="b">B</span><span className="i">I</span><span className="n">N</span>
        <span className="g">G</span><span className="o">O</span><span className="bang">!</span>
      </div>
    </div>,
    document.body
  );
}
