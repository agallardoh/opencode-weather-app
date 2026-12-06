import type { City } from "../types/City";
import type { Unit, ForecastDay } from "../types/Weather";
import { request } from "./request";

export async function temperature(city: City, unit: Unit): Promise<number> {
  const data = await request("https://api.open-meteo.com/v1/forecast", {
    latitude: String(city.latitude), longitude: String(city.longitude),
    current: "temperature_2m", temperature_unit: unit,
  });
  const current = data && typeof data === "object" && "current" in data ? data.current : undefined;
  const value = current && typeof current === "object" && "temperature_2m" in current ? current.temperature_2m : undefined;
  if (typeof value !== "number" || !Number.isFinite(value)) throw new Error("Temperatura no disponible.");
  return value;
}

export async function weeklyForecast(city: City, unit: Unit): Promise<ForecastDay[]> {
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
  const number = (v: unknown) => typeof v === "number" && Number.isFinite(v) ? v : null;
  return dates.map((date, i) => {
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(unavailable);
    return { date, code: number(codes[i]), low: number(lows[i]), high: number(highs[i]) };
  });
}
