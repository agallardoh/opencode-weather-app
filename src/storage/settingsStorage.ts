import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { isCity, type City } from "../types/City";
import type { Unit } from "../types/Weather";

export type Settings = { cities: City[]; defaultId: number | null; unit: Unit };
const file = join(homedir(), ".weather-cli", "ajustes.json");

export async function load(): Promise<Settings> {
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

export async function save(next: Settings) {
  const temp = `${file}.${process.pid}.tmp`;
  try {
    await mkdir(dirname(file), { recursive: true });
    await writeFile(temp, JSON.stringify(next, null, 2));
    await rename(temp, file);
  } catch { throw new Error(`No se pudieron guardar los ajustes en ${file}.`); }
  return next;
}
