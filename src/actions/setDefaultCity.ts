import { success } from "../presentation/output";
import { selectDefault } from "../storage/citiesStorage";
import type { Settings } from "../storage/settingsStorage";
import type { City } from "../types/City";
import { label } from "../utils/format";

export async function setDefaultCity(settings: Settings, city: City) {
  const next = await selectDefault(settings, city);
  success(`Ciudad default: ${label(city)}.`);
  return next;
}
