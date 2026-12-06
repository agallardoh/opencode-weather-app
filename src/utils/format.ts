import type { City } from "../types/City";
import type { ForecastDay, Unit } from "../types/Weather";
import { conditions } from "./constants";

export const symbol = (unit: Unit) => unit === "celsius" ? "°C" : "°F";
export const label = (city: City) => [city.name, city.country].filter(Boolean).join(", ");
export const formatTemperature = (v: number | null, unit: Unit) =>
  v === null ? "sin datos" : `${v.toLocaleString("es")} ${symbol(unit)}`;
export function formatDay({ date, code, low, high }: ForecastDay, unit: Unit) {
  const condition = code === null ? undefined : conditions[code];
  return `${date} | ${condition ?? "Estado desconocido"} | Mín: ${formatTemperature(low, unit)} | Máx: ${formatTemperature(high, unit)}`;
}
