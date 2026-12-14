import logo from "../logo.png";
import { randomBatchCode } from "./bingo.js";
import { useHashRoute } from "./hooks/useHashRoute.js";
import { useLocalStorage } from "./hooks/useLocalStorage.js";
import CallerModule from "./modules/CallerModule.jsx";
import CardsModule from "./modules/CardsModule.jsx";

const ROUTES = ["cantar", "tarjetas"];

export default function App() {
  const route = useHashRoute(ROUTES, "cantar");
  const [batch, setBatch] = useLocalStorage("bingo-lote-v1", () => ({
    code: randomBatchCode(),
    count: 20,
    perPage: 4,
    paper: "letter",
    title: "",
    inkSaver: false,
  }));

  return (
    <div className={`app ${route === "cantar" ? "fit" : ""}`}>
      <header className="topbar no-print">
        <div className="brand">
          <img src={logo} alt="Universidad del Cauca" className="brand-logo" />
          <h1 className="logo">
            <span className="b">B</span><span className="i">I</span><span className="n">N</span>
            <span className="g">G</span><span className="o">O</span>
          </h1>
        </div>
        <nav className="tabs">
          <a href="#/cantar" className={route === "cantar" ? "active" : ""}>🎱 Cantar</a>
          <a href="#/tarjetas" className={route === "tarjetas" ? "active" : ""}>🖨 Tarjetas</a>
        </nav>
      </header>

      <main className="main">
        {route === "cantar" ? (
          <CallerModule batchCode={batch.code} />
        ) : (
          <CardsModule batch={batch} onBatchChange={setBatch} />
        )}
      </main>
    </div>
  );
}
