import { afterEach, beforeEach, expect, test } from "bun:test";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { lima, madrid } from "./fixtures/data";

let home: string;
beforeEach(async () => { home = await mkdtemp(join(tmpdir(), "weather-test-")); });
afterEach(async () => { await rm(home, { recursive: true, force: true }); });

function cli(...lines: string[]) {
  const result = Bun.spawnSync({
    cmd: [process.execPath, "--preload", join(import.meta.dir, "fixtures/cli-preload.ts"), join(import.meta.dir, "../src/index.ts")],
    env: { ...process.env, HOME: home, USERPROFILE: home, WEATHER_TEST_HOME: home, NO_COLOR: "1" },
    stdin: Buffer.from(lines.join("\n") + "\n"), timeout: 5000,
  });
  return { code: result.exitCode, out: result.stdout.toString(), err: result.stderr.toString() };
}

test("el menú rechaza opciones inválidas, explica la lista vacía y sale con 9", () => {
  const { code, out, err } = cli("7", "1", "9", "3");
  expect(err).toBe("");
  expect(code).toBe(0);
  expect(out).toContain("Opción no válida");
  expect(out).toContain("No hay ciudades guardadas");
  expect(out).not.toContain("Nombre de la ciudad:");
});

test("agrega, lista, consulta y elimina ciudades; conserva los cambios entre sesiones", async () => {
  const file = Bun.file(join(home, ".weather-cli/ajustes.json"));
  const first = cli("3", "Madrid", "s", "3", "Lima", "s", "9");
  expect(first.code).toBe(0);
  expect(await file.json()).toEqual({ cities: [madrid, lima], defaultId: madrid.id, unit: "celsius" });
  const second = cli("5", "2", "8", "2", "1", "2", "6", "1", "9");
  expect(second.code).toBe(0);
  expect(second.out).toContain("1. Madrid, España (default)");
  expect(second.out.match(/Lima, Perú: 21 °F/g)).toHaveLength(2);
  expect(second.out.match(/Madrid, España: 21 °F/g)).toHaveLength(1);
  expect(second.out).toContain("2026-12-01 | Despejado | Mín: 0 °F | Máx: 10 °F");
  expect(await file.json()).toEqual({ cities: [madrid, lima], defaultId: lima.id, unit: "fahrenheit" });
  expect(cli("4", "2", "9").code).toBe(0);
  expect(await file.json()).toEqual({ cities: [madrid], defaultId: madrid.id, unit: "fahrenheit" });
  expect(cli("4", "1", "9").code).toBe(0);
  expect(await file.json()).toEqual({ cities: [], defaultId: null, unit: "fahrenheit" });
});

test("cancelar, repetir una ciudad o seleccionar un índice inválido conserva los ajustes", async () => {
  const { code, out } = cli("3", "Madrid", "n", "3", "Lima", "s", "3", "Lima", "4", "3", "4", "0", "9");
  expect(code).toBe(0);
  expect(out).toContain("ya está guardada");
  expect(out).toContain("Selección no válida");
  expect(await Bun.file(join(home, ".weather-cli/ajustes.json")).json())
    .toEqual({ cities: [lima], defaultId: lima.id, unit: "celsius" });
});

test.each(["{", JSON.stringify({ cities: [], unit: "celsius", defaultId: 1 })])(
  "los ajustes dañados producen un error sin sobrescribirse", async contents => {
    const dir = join(home, ".weather-cli");
    await mkdir(dir);
    const file = join(dir, "ajustes.json");
    await writeFile(file, contents);
    const result = cli("9");
    expect(result.code).toBe(1);
    expect(result.err).toContain("No se pudieron leer los ajustes");
    expect(await Bun.file(file).text()).toBe(contents);
  },
);
