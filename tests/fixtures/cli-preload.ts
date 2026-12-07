import { homedir } from "node:os";
import { daily, lima, madrid } from "./data";

// Este módulo solo se precarga en el subproceso de la prueba.
if (homedir() !== process.env.WEATHER_TEST_HOME) throw new Error("La CLI requiere un perfil temporal");
globalThis.fetch = Object.assign(async (input: Parameters<typeof fetch>[0]) => {
  const url = new URL(input instanceof Request ? input.url : input);
  if (url.hostname === "geocoding-api.open-meteo.com")
    return Response.json({ results: [madrid, lima].filter(c => c.name === url.searchParams.get("name")) });
  if (url.hostname === "api.open-meteo.com")
    return Response.json(url.searchParams.has("daily") ? { daily } : { current: { temperature_2m: 21 } });
  throw new Error(`URL inesperada: ${url}`);
}, { preconnect: fetch.preconnect });
