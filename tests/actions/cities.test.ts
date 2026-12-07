import { expect, test } from "bun:test";
import { join } from "node:path";
import { useCli } from "../fixtures/cli";
import { lima, madrid } from "../fixtures/data";

const profile = useCli();
const { cli } = profile;

test("agrega, lista, consulta y elimina ciudades; conserva los cambios entre sesiones", async () => {
  const file = Bun.file(join(profile.home, ".weather-cli/ajustes.json"));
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
  expect(await Bun.file(join(profile.home, ".weather-cli/ajustes.json")).json())
    .toEqual({ cities: [lima], defaultId: lima.id, unit: "celsius" });
});
