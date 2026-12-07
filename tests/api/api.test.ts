import { afterEach, expect, mock, spyOn, test } from "bun:test";
import { searchCity } from "../../src/api/geocoding";
import { temperature, weeklyForecast } from "../../src/api/weather";
import { daily, madrid } from "../fixtures/data";

afterEach(() => mock.restore());

test("la búsqueda codifica el nombre y devuelve la primera ciudad", async () => {
  const fetch = spyOn(globalThis, "fetch").mockResolvedValue(Response.json({ results: [madrid] }));
  expect(await searchCity("León & alrededores")).toEqual(madrid);
  const url = new URL(String(fetch.mock.calls[0]![0]));
  expect(url.hostname).toBe("geocoding-api.open-meteo.com");
  expect(Object.fromEntries(url.searchParams)).toEqual({
    name: "León & alrededores", count: "1", language: "es", format: "json",
  });
});

test("distingue una búsqueda sin resultados de una ciudad sin coordenadas", async () => {
  spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(Response.json({}))
    .mockResolvedValueOnce(Response.json({ results: [{ ...madrid, latitude: null }] }));
  expect(await searchCity("Ausente")).toBeUndefined();
  await expect(searchCity("Madrid")).rejects.toThrow("coordenadas válidas");
});

test("consulta la temperatura con las coordenadas y la unidad indicadas", async () => {
  const fetch = spyOn(globalThis, "fetch").mockResolvedValue(Response.json({ current: { temperature_2m: 0 } }));
  expect(await temperature(madrid, "fahrenheit")).toBe(0);
  expect(Object.fromEntries(new URL(String(fetch.mock.calls[0]![0])).searchParams)).toEqual({
    latitude: "40.42", longitude: "-3.7", current: "temperature_2m", temperature_unit: "fahrenheit",
  });
});

test("informa errores de red, HTTP, JSON y temperatura ausente", async () => {
  spyOn(globalThis, "fetch")
    .mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(new Response("{"))
    .mockResolvedValueOnce(Response.json({ current: { temperature_2m: null } }));
  for (let i = 0; i < 3; i++)
    await expect(temperature(madrid, "celsius")).rejects.toThrow("No se pudo consultar Open-Meteo");
  await expect(temperature(madrid, "celsius")).rejects.toThrow("Temperatura no disponible");
});

test("convierte el pronóstico de siete días en fechas con sus valores", async () => {
  spyOn(globalThis, "fetch").mockResolvedValue(Response.json({ daily }));
  const days = await weeklyForecast(madrid, "celsius");
  expect(days).toHaveLength(7);
  expect(days[4]).toEqual({ date: "2026-12-05", code: 45, low: 4, high: 14 });
  expect(days[6]).toEqual({ date: "2026-12-07", code: null, low: null, high: null });
});

test.each([{}, { daily: { ...daily, weather_code: [] } }, { daily: { ...daily, time: Array(7).fill("ayer") } }])(
  "rechaza un pronóstico incompleto o mal formado: %j", async data => {
    spyOn(globalThis, "fetch").mockResolvedValue(Response.json(data));
    await expect(weeklyForecast(madrid, "celsius")).rejects.toThrow("Pronóstico de 7 días no disponible");
  },
);
