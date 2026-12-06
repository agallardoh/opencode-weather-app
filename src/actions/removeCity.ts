import { success } from "../presentation/output";
import { remove } from "../storage/citiesStorage";
import type { Settings } from "../storage/settingsStorage";
import type { City } from "../types/City";
import { label } from "../utils/format";

export async function removeCity(settings: Settings, city: City) {
  const next = await remove(settings, city);
  success(`Ciudad eliminada: ${label(city)}.`);
  return next;
}
