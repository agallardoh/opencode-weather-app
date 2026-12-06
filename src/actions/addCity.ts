import { searchCity } from "../api/geocoding";
import type { Ask } from "../presentation/input";
import { success } from "../presentation/output";
import { insert } from "../storage/citiesStorage";
import type { Settings } from "../storage/settingsStorage";
import { label } from "../utils/format";

export async function addCity(settings: Settings, ask: Ask) {
  const name = await ask("Nombre de la ciudad: ");
  if (!name) throw new Error("Ingresa el nombre de una ciudad.");
  const city = await searchCity(name);
  if (!city) throw new Error("No se encontró la ciudad.");
  if (settings.cities.some(c => c.id === city.id)) throw new Error(`${label(city)} ya está guardada.`);
  if (!["s", "sí", "si"].includes((await ask(`¿Guardar ${label(city)}? [s/N]: `)).toLowerCase())) return settings;
  const next = await insert(settings, city);
  success(settings.defaultId === null ? "Ciudad guardada como default." : "Ciudad guardada.");
  return next;
}
