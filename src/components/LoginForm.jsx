import { useState } from "react";
import { authMessage } from "../hooks/useAuth.js";

/** Formulario de correo y contraseña para quienes organizan el bingo. */
export default function LoginForm({ auth }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null); // { type: "error" | "ok", text }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      await auth.signIn(email, password);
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
    <form className="login-form" onSubmit={submit}>
      <label className="field">
        Correo
        <input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} autoFocus required />
      </label>
      <label className="field">
        Contraseña
        <input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required />
      </label>

      {msg && <p className={`msg ${msg.type === "ok" ? "good" : "bad"}`}>{msg.text}</p>}

      <button className="btn primary big" type="submit" disabled={busy}>{busy ? "Entrando…" : "Iniciar sesión"}</button>
      <button className="link-btn" type="button" onClick={reset}>¿Olvidaste tu contraseña?</button>
    </form>
  );
}
