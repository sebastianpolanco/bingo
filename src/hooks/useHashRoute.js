import { useEffect, useState } from "react";

/** Ruta mínima por hash: #/cantar o #/tarjetas. */
export function useHashRoute(routes, fallback) {
  const read = () => {
    const r = window.location.hash.replace(/^#\/?/, "");
    return routes.includes(r) ? r : fallback;
  };
  const [route, setRoute] = useState(read);

  useEffect(() => {
    const onChange = () => setRoute(read());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  });

  return route;
}
