import { isCity, type City } from "../types/City";
import { request } from "./request";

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
