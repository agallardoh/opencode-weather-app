import { temperature, weeklyForecast } from "../api/weather";
import { message } from "../presentation/output";
import type { City } from "../types/City";
import type { Unit } from "../types/Weather";
import { color } from "../utils/colors";
import { formatDay, formatTemperature, label } from "../utils/format";

export async function getWeather(cities: City[], unit: Unit) {
  for (const city of cities) {
    try { console.log(`${label(city)}: ${color("temperature", formatTemperature(await temperature(city, unit), unit))}`); }
    catch (e) { console.log(`${label(city)}: ${color("error", message(e))}`); }
  }
}

export async function getForecast(city: City, unit: Unit) {
  const days = await weeklyForecast(city, unit);
  console.log(`Pronóstico de 7 días: ${label(city)}`);
  for (const day of days) console.log(formatDay(day, unit));
}
