import logo from "../gear.png";
import { randomBatchCode } from "./bingo.js";
import { useAuth } from "./hooks/useAuth.js";
import { useHashRoute } from "./hooks/useHashRoute.js";
import { useLocalStorage } from "./hooks/useLocalStorage.js";
import LiveControl from "./components/LiveControl.jsx";
import CallerModule from "./modules/CallerModule.jsx";
import CardsModule from "./modules/CardsModule.jsx";
import LoginScreen from "./modules/LoginScreen.jsx";
import ViewerModule from "./modules/ViewerModule.jsx";

const ROUTES = ["cantar", "tarjetas", "ver"];

export default function App() {
  const [route, param] = useHashRoute(ROUTES, "cantar");
  const auth = useAuth();
  const { user } = auth;
  const [batch, setBatch] = useLocalStorage("bingo-lote-v1", () => ({
    code: randomBatchCode(),
    count: 20,
    perPage: 4,
    paper: "letter",
    title: "",
    inkSaver: false,
  }));

  // Los espectadores solo pueden ver la partida. Cantar y Tarjetas exigen sesión.
  const viewing = route === "ver";
  const organizer = !viewing && Boolean(user);
  const fit = viewing || (organizer && route === "cantar");

  let content;
  if (viewing) content = <ViewerModule gameId={param} />;
  else if (user === undefined) content = <div className="panel viewer-msg">Cargando…</div>;
  else if (!user) content = <LoginScreen auth={auth} />;
  else if (route === "cantar") content = <CallerModule batchCode={batch.code} liveId={user.uid} />;
  else content = <CardsModule batch={batch} onBatchChange={setBatch} />;

  return (
    <div className={`app ${fit ? "fit" : ""}`}>
      <header className="topbar no-print">
        <div className="brand">
          <img src={logo} alt="Logo" className="brand-logo" />
          <h1 className="logo">
            <span className="b">B</span><span className="i">I</span><span className="n">N</span>
            <span className="g">G</span><span className="o">O</span>
          </h1>
        </div>

        {organizer && (
          <div className="topbar-right">
            <LiveControl user={user} onSignOut={auth.signOut} showLink={route === "cantar"} />
            <nav className="tabs">
              <a href="#/cantar" className={route === "cantar" ? "active" : ""}>🎱 Cantar</a>
              <a href="#/tarjetas" className={route === "tarjetas" ? "active" : ""}>🖨 Tarjetas</a>
            </nav>
          </div>
        )}
      </header>

      <main className="main">{content}</main>
    </div>
  );
}
