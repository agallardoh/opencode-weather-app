import type { Settings } from "../storage/settingsStorage";
import { color } from "../utils/colors";
import { label } from "../utils/format";

export function listCities({ cities, defaultId }: Settings) {
  cities.forEach((c, i) => console.log(color("menu", `  ${i + 1}. ${label(c)}${c.id === defaultId ? " (default)" : ""}`)));
}
