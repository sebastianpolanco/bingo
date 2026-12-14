import { useEffect, useState } from "react";

/**
 * Ruta mínima por hash: #/cantar, #/tarjetas o #/ver/<id>.
 * Devuelve [ruta, parámetro].
 */
export function useHashRoute(routes, fallback) {
  const read = () => {
    const [route, param = null] = window.location.hash.replace(/^#\/?/, "").split("/");
    return routes.includes(route) ? [route, param] : [fallback, null];
  };
  const [state, setState] = useState(read);

  useEffect(() => {
    const onChange = () => setState(read());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  });

  return state;
}
