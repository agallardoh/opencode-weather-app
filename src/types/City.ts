export type City = { id: number; name: string; country: string; latitude: number; longitude: number };

export function isCity(value: unknown): value is City {
  if (!value || typeof value !== "object") return false;
  const c = value as Partial<City>;
  return Number.isInteger(c.id) && typeof c.name === "string" && typeof c.country === "string"
    && Number.isFinite(c.latitude) && Number.isFinite(c.longitude);
}
