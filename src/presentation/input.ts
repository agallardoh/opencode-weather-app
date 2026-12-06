import { createInterface } from "node:readline";
import type { City } from "../types/City";

export const eof = Symbol();
export type Ask = (prompt: string) => Promise<string>;
export function openInput() {
  const rl = createInterface({ input: process.stdin, output: process.stdout, crlfDelay: Infinity });
  const lines = rl[Symbol.asyncIterator]();
  const ask: Ask = async prompt => {
    process.stdout.write(prompt);
    const line = await lines.next();
    if (line.done) throw eof;
    return line.value.trim();
  };
  return { ask, close: () => rl.close() };
}

export async function pickCity(ask: Ask, cities: City[]) {
  const input = await ask("Selecciona una ciudad (0 para volver): ");
  if (input === "0") return;
  const city = /^\d+$/.test(input) && cities[Number(input) - 1];
  if (!city) throw new Error("Selección no válida.");
  return city;
}
