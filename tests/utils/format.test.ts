import { expect, test } from "bun:test";
import { formatDay, formatTemperature, label } from "../../src/utils/format";
import { madrid } from "../fixtures/data";

test("la etiqueta omite el separador cuando falta el país", () => {
  expect(label(madrid)).toBe("Madrid, España");
  expect(label({ ...madrid, country: "" })).toBe("Madrid");
});

test("formatea temperaturas y distingue cero de un dato ausente", () => {
  expect(formatTemperature(-1.5, "celsius")).toBe("-1,5 °C");
  expect(formatTemperature(0, "fahrenheit")).toBe("0 °F");
  expect(formatTemperature(null, "celsius")).toBe("sin datos");
});

test("el pronóstico sigue siendo legible con un código desconocido", () => {
  expect(formatDay({ date: "2026-12-01", code: 999, low: null, high: 2 }, "celsius"))
    .toBe("2026-12-01 | Estado desconocido | Mín: sin datos | Máx: 2 °C");
});
