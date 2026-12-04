export type City = { id: number; name: string; country: string; latitude: number; longitude: number };
export type Unit = "celsius" | "fahrenheit";
export const symbol = (unit: Unit) => unit === "celsius" ? "°C" : "°F";
export const label = (city: City) => [city.name, city.country].filter(Boolean).join(", ");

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
