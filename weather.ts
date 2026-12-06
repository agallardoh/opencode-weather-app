export type City = { id: number; name: string; country: string; latitude: number; longitude: number };
export type Unit = "celsius" | "fahrenheit";
export const symbol = (unit: Unit) => unit === "celsius" ? "°C" : "°F";
export const label = (city: City) => [city.name, city.country].filter(Boolean).join(", ");

const conditions: Record<number, string> = {
  0: "Despejado", 1: "Mayormente despejado", 2: "Parcialmente nublado", 3: "Cubierto",
  45: "Niebla", 48: "Niebla con escarcha",
  51: "Llovizna ligera", 53: "Llovizna moderada", 55: "Llovizna intensa",
  56: "Llovizna helada ligera", 57: "Llovizna helada intensa",
  61: "Lluvia ligera", 63: "Lluvia moderada", 65: "Lluvia intensa",
  66: "Lluvia helada ligera", 67: "Lluvia helada intensa",
  71: "Nevada ligera", 73: "Nevada moderada", 75: "Nevada intensa", 77: "Nieve granulada",
  80: "Chubascos ligeros", 81: "Chubascos moderados", 82: "Chubascos fuertes",
  85: "Chubascos de nieve ligeros", 86: "Chubascos de nieve fuertes",
  95: "Tormenta", 96: "Tormenta con granizo ligero", 99: "Tormenta con granizo fuerte",
};

export function isCity(value: unknown): value is City {
  if (!value || typeof value !== "object") return false;
  const c = value as Partial<City>;
  return Number.isInteger(c.id) && typeof c.name === "string" && typeof c.country === "string"
    && Number.isFinite(c.latitude) && Number.isFinite(c.longitude);
}

async function request(endpoint: string, params: Record<string, string>) {
  const url = new URL(endpoint);
  url.search = new URLSearchParams(params).toString();
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) throw new Error();
    return await res.json();
  } catch {
    throw new Error("No se pudo consultar Open-Meteo. Revisa la conexión e inténtalo de nuevo.");
  }
}

export async function searchCity(name: string): Promise<City | undefined> {
  const data = await request("https://geocoding-api.open-meteo.com/v1/search", {
    name, count: "1", language: "es", format: "json",
  });
  const results = data && typeof data === "object" && "results" in data ? data.results : undefined;
  const result = Array.isArray(results) ? results[0] : undefined;
  if (!result) return;
  const city = { id: result.id, name: result.name, country: result.country ?? "",
    latitude: result.latitude, longitude: result.longitude };
  if (!isCity(city)) throw new Error("La respuesta no contiene coordenadas válidas.");
  return city;
}

export async function temperature(city: City, unit: Unit): Promise<string> {
  const data = await request("https://api.open-meteo.com/v1/forecast", {
    latitude: String(city.latitude), longitude: String(city.longitude),
    current: "temperature_2m", temperature_unit: unit,
  });
  const current = data && typeof data === "object" && "current" in data ? data.current : undefined;
  const value = current && typeof current === "object" && "temperature_2m" in current ? current.temperature_2m : undefined;
  if (typeof value !== "number" || !Number.isFinite(value)) throw new Error("Temperatura no disponible.");
  return `${value.toLocaleString("es")} ${symbol(unit)}`;
}

export async function weeklyForecast(city: City, unit: Unit): Promise<string[]> {
  const data = await request("https://api.open-meteo.com/v1/forecast", {
    latitude: String(city.latitude), longitude: String(city.longitude),
    daily: "weather_code,temperature_2m_min,temperature_2m_max",
    forecast_days: "7", timezone: "auto", temperature_unit: unit,
  });
  const daily = data && typeof data === "object" && "daily" in data ? data.daily : undefined;
  const unavailable = "Pronóstico de 7 días no disponible.";
  if (!daily || typeof daily !== "object") throw new Error(unavailable);
  const fields = daily as Record<string, unknown>;
  const column = (key: string): unknown[] => {
    const values = fields[key];
    if (!Array.isArray(values) || values.length !== 7) throw new Error(unavailable);
    return values;
  };
  const dates = column("time"), codes = column("weather_code");
  const lows = column("temperature_2m_min"), highs = column("temperature_2m_max");
  const format = (v: unknown) => typeof v === "number" && Number.isFinite(v)
    ? `${v.toLocaleString("es")} ${symbol(unit)}` : "sin datos";
  return dates.map((date, i) => {
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(unavailable);
    const code = codes[i];
    const condition = typeof code === "number" ? conditions[code] : undefined;
    return `${date} | ${condition ?? "Estado desconocido"} | Mín: ${format(lows[i])} | Máx: ${format(highs[i])}`;
  });
}
