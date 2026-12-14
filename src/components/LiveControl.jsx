import { useEffect, useState } from "react";
import { authMessage } from "../hooks/useAuth.js";

export const viewerLink = uid => `${location.origin}${location.pathname}#/ver/${uid}`;

/** Botones de la barra superior para transmitir la partida en vivo. */
export default function LiveControl({ auth }) {
  const { user, signOut } = auth;
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  if (user === undefined) return null; // todavía se está comprobando la sesión

  if (!user) {
    return (
      <div className="live-control">
        <button className="btn live-btn" onClick={() => setOpen(true)} title="Inicia sesión para que otros vean la partida en vivo">
          📡 Transmitir en vivo
        </button>
        {open && <LoginModal auth={auth} onClose={() => setOpen(false)} />}
      </div>
    );
  }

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
      <span className="live-badge" title={`Transmitiendo como ${user.email}`}>
        <span className="dot" /> En vivo
      </span>
      <button className="btn" onClick={copy} title="Enlace para que otros vean la partida">
        {copied ? "✓ ¡Copiado!" : "🔗 Enlace para ver"}
      </button>
      <button className="btn" onClick={signOut} title={`Cerrar sesión (${user.email})`}>Salir</button>
    </div>
  );
}

function LoginModal({ auth, onClose }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null); // { type: "error" | "ok", text }

  useEffect(() => {
    const onKey = e => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      await auth.signIn(email, password);
      onClose();
    } catch (err) {
      setMsg({ type: "error", text: authMessage(err) });
      setBusy(false);
    }
  }

  async function reset() {
    if (!email.trim()) return setMsg({ type: "error", text: "Escribe tu correo para enviarte el enlace." });
    try {
      await auth.resetPassword(email);
      setMsg({ type: "ok", text: "Si el correo tiene una cuenta, te llegará un enlace para cambiar la contraseña." });
    } catch (err) {
      setMsg({ type: "error", text: authMessage(err) });
    }
  }

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="loginTitle" onClick={onClose}>
      <form className="modal-box login-box" onClick={e => e.stopPropagation()} onSubmit={submit}>
        <h2 id="loginTitle">📡 Transmitir en vivo</h2>
        <p className="hint">Inicia sesión con la cuenta de quien canta el bingo. Los demás verán la partida en tiempo real con el enlace que te daremos.</p>

        <label className="field">
          Correo
          <input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} autoFocus required />
        </label>
        <label className="field">
          Contraseña
          <input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required />
        </label>

        {msg && <p className={`msg ${msg.type === "ok" ? "good" : "bad"}`}>{msg.text}</p>}

        <div className="buttons">
          <button className="btn primary" type="submit" disabled={busy}>{busy ? "Entrando…" : "Iniciar sesión"}</button>
          <button className="btn" type="button" onClick={onClose}>Cancelar</button>
        </div>
        <button className="link-btn" type="button" onClick={reset}>¿Olvidaste tu contraseña?</button>
      </form>
    </div>
  );
}
