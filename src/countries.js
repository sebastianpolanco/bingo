// Países de habla hispana para agrupar las voces. Banderas: paquete flag-icons (MIT).
// Solo se incluyen estas banderas en la app (import.meta.glob con la lista exacta).
const FLAG_FILES = import.meta.glob(
  "/node_modules/flag-icons/flags/4x3/{ar,bo,cl,co,cr,cu,do,ec,es,gq,gt,hn,mx,ni,pa,pe,pr,py,sv,us,uy,ve}.svg",
  { eager: true, query: "?url", import: "default" }
);
const flagUrl = code => FLAG_FILES[`/node_modules/flag-icons/flags/4x3/${code}.svg`] ?? null;

export const COUNTRIES = {
  CO: "Colombia", MX: "México", AR: "Argentina", BO: "Bolivia", CL: "Chile", CR: "Costa Rica",
  CU: "Cuba", DO: "República Dominicana", EC: "Ecuador", ES: "España", GQ: "Guinea Ecuatorial",
  GT: "Guatemala", HN: "Honduras", NI: "Nicaragua", PA: "Panamá", PE: "Perú", PR: "Puerto Rico",
  PY: "Paraguay", SV: "El Salvador", US: "Estados Unidos", UY: "Uruguay", VE: "Venezuela",
  "419": "Latinoamérica",
};

/** País de una voz a partir de su idioma ("es-CO" → "CO"). */
export function countryOf(lang) {
  const region = String(lang).split(/[-_]/)[1]?.toUpperCase() ?? "";
  return COUNTRIES[region] ? region : "OTHER";
}

export const countryName = code => COUNTRIES[code] ?? "Otros";
export const countryFlag = code => (code === "OTHER" || code === "419" ? null : flagUrl(code.toLowerCase()));

/** Orden de los grupos: Colombia primero, luego alfabético; "Otros" al final. */
export function compareCountries(a, b) {
  const rank = c => (c === "CO" ? 0 : c === "OTHER" ? 2 : 1);
  return rank(a) - rank(b) || countryName(a).localeCompare(countryName(b), "es");
}
