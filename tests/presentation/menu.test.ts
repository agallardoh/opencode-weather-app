import { expect, test } from "bun:test";
import { useCli } from "../fixtures/cli";

const { cli } = useCli();

test("el menú rechaza opciones inválidas, explica la lista vacía y sale con 9", () => {
  const { code, out, err } = cli("7", "1", "9", "3");
  expect(err).toBe("");
  expect(code).toBe(0);
  expect(out).toContain("Opción no válida");
  expect(out).toContain("No hay ciudades guardadas");
  expect(out).not.toContain("Nombre de la ciudad:");
});
