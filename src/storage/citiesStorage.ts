import type { City } from "../types/City";
import { save, type Settings } from "./settingsStorage";

export function insert(settings: Settings, city: City) {
  return save({ ...settings, cities: [...settings.cities, city], defaultId: settings.defaultId ?? city.id });
}

export function remove(settings: Settings, city: City) {
  const cities = settings.cities.filter(c => c.id !== city.id);
  return save({ ...settings, cities, defaultId: settings.defaultId === city.id ? cities[0]?.id ?? null : settings.defaultId });
}

export function selectDefault(settings: Settings, city: City) {
  return save({ ...settings, defaultId: city.id });
}
