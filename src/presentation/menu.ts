import { addCity } from "../actions/addCity";
import { getWeather, getForecast } from "../actions/getWeather";
import { listCities } from "../actions/listCities";
import { removeCity } from "../actions/removeCity";
import { setDefaultCity } from "../actions/setDefaultCity";
import { save, type Settings } from "../storage/settingsStorage";
import type { MenuOption } from "../types/MenuOption";
import { color } from "../utils/colors";
import { symbol } from "../utils/format";
import { eof, pickCity, type Ask } from "./input";
import { error } from "./output";

export async function runMenu(settings: Settings, ask: Ask) {
  while (true) {
    const { cities, defaultId, unit } = settings;
    const options: Record<MenuOption, string> = {
      "1": "Clima de ciudad default",
      "2": `Clima de todas las ciudades (${cities.length})`,
      "3": "Buscar y agregar ciudad",
      "4": "Eliminar ciudad",
      "5": "Establecer ciudad default",
      "6": "Pronóstico de 7 días",
      "8": `Ajustes (${symbol(unit)})`,
      "9": "Salir",
    };
    console.log(color("menu", `
════════════════════════════════════════
         WEATHER CLI
════════════════════════════════════════
${Object.entries(options).map(([key, text]) => `  ${key}. ${text}`).join("\n")}
════════════════════════════════════════`));
    try {
      const option = await ask("  Selecciona una opción: ");
      if (["1", "2", "4", "5", "6"].includes(option) && !cities.length) {
        console.log("No hay ciudades guardadas. Selecciona 3 para agregar la primera.");
        continue;
      }
      switch (option) {
        case "1":
        case "2":
          await getWeather(option === "1" ? cities.filter(c => c.id === defaultId) : cities, unit);
          break;
        case "3": settings = await addCity(settings, ask); break;
        case "4":
        case "5":
        case "6": {
          listCities(settings);
          const city = await pickCity(ask, cities);
          if (!city) break;
          if (option === "4") settings = await removeCity(settings, city);
          else if (option === "5") settings = await setDefaultCity(settings, city);
          else await getForecast(city, unit);
          break;
        }
        case "8": {
          const choice = await ask("Unidad: 1. Celsius (°C)  2. Fahrenheit (°F)  0. Volver: ");
          if (choice === "0") break;
          if (choice !== "1" && choice !== "2") throw new Error("Selección no válida.");
          settings = await save({ ...settings, unit: choice === "1" ? "celsius" : "fahrenheit" });
          break;
        }
        case "9": return;
        default: error("Opción no válida.");
      }
    } catch (e) {
      if (e === eof) return;
      error(e);
    }
  }
}
