import logo from "../gear.png";
import { randomBatchCode } from "./bingo.js";
import { useAuth } from "./hooks/useAuth.js";
import { useHashRoute } from "./hooks/useHashRoute.js";
import { useLocalStorage } from "./hooks/useLocalStorage.js";
import LiveControl from "./components/LiveControl.jsx";
import CallerModule from "./modules/CallerModule.jsx";
import CardsModule from "./modules/CardsModule.jsx";
import ViewerModule from "./modules/ViewerModule.jsx";

const ROUTES = ["cantar", "tarjetas", "ver"];

export default function App() {
  const [route, param] = useHashRoute(ROUTES, "cantar");
  const auth = useAuth();
  const [batch, setBatch] = useLocalStorage("bingo-lote-v1", () => ({
    code: randomBatchCode(),
    count: 20,
    perPage: 4,
    paper: "letter",
    title: "",
    inkSaver: false,
  }));

  const viewing = route === "ver";
  const fit = route === "cantar" || viewing;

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

        {/* Los espectadores solo ven la partida; no navegan por los módulos del anfitrión */}
        {!viewing && (
          <div className="topbar-right">
            {route === "cantar" && <LiveControl auth={auth} />}
            <nav className="tabs">
              <a href="#/cantar" className={route === "cantar" ? "active" : ""}>🎱 Cantar</a>
              <a href="#/tarjetas" className={route === "tarjetas" ? "active" : ""}>🖨 Tarjetas</a>
            </nav>
          </div>
        )}
      </header>

      <main className="main">
        {viewing ? (
          <ViewerModule gameId={param} />
        ) : route === "cantar" ? (
          <CallerModule batchCode={batch.code} liveId={auth.user?.uid ?? null} />
        ) : (
          <CardsModule batch={batch} onBatchChange={setBatch} />
        )}
      </main>
    </div>
  );
}
