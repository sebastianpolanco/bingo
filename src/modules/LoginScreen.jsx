import LoginForm from "../components/LoginForm.jsx";

/** Pantalla de acceso: Cantar y Tarjetas son solo para quienes organizan el bingo. */
export default function LoginScreen({ auth }) {
  return (
    <div className="login-screen">
      <section className="panel login-panel">
        <h2>Acceso para organizadores</h2>
        <p className="hint">Inicia sesión para cantar el bingo y generar tarjetas.</p>
        <LoginForm auth={auth} />
      </section>
      <p className="login-viewer-note">
        ¿Vienes a <strong>ver una partida</strong>? Pide el enlace a quien canta el bingo.
      </p>
    </div>
  );
}
