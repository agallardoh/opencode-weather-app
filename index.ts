import { createInterface } from "node:readline";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { isCity, label, searchCity, symbol, temperature, weeklyForecast, type City, type Unit } from "./weather";

type Settings = { cities: City[]; defaultId: number | null; unit: Unit };
const file = join(homedir(), ".weather-cli", "ajustes.json");
const message = (e: unknown) => e instanceof Error ? e.message : String(e);
const colors = { menu: 36, temperature: 33, success: 32, error: 31 } as const;
function color(role: keyof typeof colors, text: string, stream = process.stdout as NodeJS.WriteStream) {
  return stream.isTTY && !process.env.NO_COLOR && process.env.TERM !== "dumb"
    ? `\x1b[${colors[role]}m${text}\x1b[0m`
    : text;
}

async function load(): Promise<Settings> {
  try {
    const data = JSON.parse(await readFile(file, "utf8"));
    if (Array.isArray(data?.cities) && data.cities.every(isCity)
      && ["celsius", "fahrenheit"].includes(data.unit)
      && (data.cities.length ? data.cities.some((c: City) => c.id === data.defaultId) : data.defaultId === null)) return data;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return { cities: [], defaultId: null, unit: "celsius" };
  }
  throw new Error(`No se pudieron leer los ajustes: ${file}`);
}

const empty = "No hay ciudades guardadas. Selecciona 3 para agregar la primera.";
const eof = Symbol();

async function main() {
  let settings = await load();
  async function save(next: Settings) {
    const temp = `${file}.${process.pid}.tmp`;
    try {
      await mkdir(dirname(file), { recursive: true });
      await writeFile(temp, JSON.stringify(next, null, 2));
      await rename(temp, file);
    } catch { throw new Error(`No se pudieron guardar los ajustes en ${file}.`); }
    settings = next;
  }
  const rl = createInterface({ input: process.stdin, output: process.stdout, crlfDelay: Infinity });
  const lines = rl[Symbol.asyncIterator]();
  async function ask(prompt: string) {
    process.stdout.write(prompt);
    const line = await lines.next();
    if (line.done) throw eof;
    return line.value.trim();
  }
  async function pick() {
    settings.cities.forEach((c, i) => console.log(color("menu", `  ${i + 1}. ${label(c)}${c.id === settings.defaultId ? " (default)" : ""}`)));
    const input = await ask("Selecciona una ciudad (0 para volver): ");
    if (input === "0") return;
    const city = /^\d+$/.test(input) && settings.cities[Number(input) - 1];
    if (!city) throw new Error("Selección no válida.");
    return city;
  }
  try {
    while (true) {
      const { cities, defaultId, unit } = settings;
      console.log(color("menu", `
════════════════════════════════════════
         WEATHER CLI
════════════════════════════════════════
  1. Clima de ciudad default
  2. Clima de todas las ciudades (${cities.length})
  3. Buscar y agregar ciudad
  4. Eliminar ciudad
  5. Establecer ciudad default
  6. Pronóstico de 7 días
  8. Ajustes (${symbol(unit)})
  9. Salir
════════════════════════════════════════`));
      try {
        const option = await ask("  Selecciona una opción: ");
        if (option === "9") return;
        if (["1", "2", "4", "5", "6"].includes(option) && !cities.length) {
          console.log(empty);
          continue;
        }
        switch (option) {
          case "1":
          case "2":
            for (const c of option === "1" ? cities.filter(c => c.id === defaultId) : cities) {
              try { console.log(`${label(c)}: ${color("temperature", await temperature(c, unit))}`); }
              catch (e) { console.log(`${label(c)}: ${color("error", message(e))}`); }
            }
            break;
          case "3": {
            const name = await ask("Nombre de la ciudad: ");
            if (!name) throw new Error("Ingresa el nombre de una ciudad.");
            const city = await searchCity(name);
            if (!city) throw new Error("No se encontró la ciudad.");
            if (cities.some(c => c.id === city.id)) throw new Error(`${label(city)} ya está guardada.`);
            if (["s", "sí", "si"].includes((await ask(`¿Guardar ${label(city)}? [s/N]: `)).toLowerCase())) {
              await save({ ...settings, cities: [...cities, city], defaultId: defaultId ?? city.id });
              console.log(color("success", defaultId === null ? "Ciudad guardada como default." : "Ciudad guardada."));
            }
            break;
          }
          case "4":
          case "5": {
            const city = await pick();
            if (!city) break;
            if (option === "5") {
              await save({ ...settings, defaultId: city.id });
              console.log(color("success", `Ciudad default: ${label(city)}.`));
            } else {
              const remaining = cities.filter(c => c.id !== city.id);
              await save({ ...settings, cities: remaining,
                defaultId: defaultId === city.id ? remaining[0]?.id ?? null : defaultId });
              console.log(color("success", `Ciudad eliminada: ${label(city)}.`));
            }
            break;
          }
          case "6": {
            const city = await pick();
            if (!city) break;
            const days = await weeklyForecast(city, unit);
            console.log(`Pronóstico de 7 días: ${label(city)}`);
            for (const day of days) console.log(day);
            break;
          }
          case "8": {
            const choice = await ask("Unidad: 1. Celsius (°C)  2. Fahrenheit (°F)  0. Volver: ");
            if (choice === "0") break;
            if (choice !== "1" && choice !== "2") throw new Error("Selección no válida.");
            await save({ ...settings, unit: choice === "1" ? "celsius" : "fahrenheit" });
            break;
          }
          default: console.log(color("error", "Opción no válida."));
        }
      } catch (e) {
        if (e === eof) return;
        console.log(color("error", message(e)));
      }
    }
  } finally { rl.close(); }
}

main().catch(e => { console.error(color("error", message(e), process.stderr)); process.exitCode = 1; });
