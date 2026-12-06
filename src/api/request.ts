export async function request(endpoint: string, params: Record<string, string>): Promise<unknown> {
  const url = new URL(endpoint);
  url.search = new URLSearchParams(params).toString();
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) throw new Error();
    return await res.json();
  } catch {
    throw new Error("No se pudo consultar Open-Meteo. Revisa la conexión e inténtalo de nuevo.");
  }
}
