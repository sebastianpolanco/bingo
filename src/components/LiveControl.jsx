import { useState } from "react";

export const viewerLink = uid => `${location.origin}${location.pathname}#/ver/${uid}`;

/** Barra superior del organizador: estado en vivo, enlace para espectadores y salir. */
export default function LiveControl({ user, onSignOut, showLink }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    const link = viewerLink(user.uid);
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      prompt("Copia este enlace:", link);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="live-control">
      {showLink && (
        <>
          <span className="live-badge" title={`Transmitiendo como ${user.email}`}>
            <span className="dot" /> En vivo
          </span>
          <button className="btn" onClick={copy} title="Enlace para que otros vean la partida">
            {copied ? "✓ ¡Copiado!" : "🔗 Enlace para ver"}
          </button>
        </>
      )}
      <button className="btn" onClick={onSignOut} title={`Cerrar sesión (${user.email})`}>Salir</button>
    </div>
  );
}
