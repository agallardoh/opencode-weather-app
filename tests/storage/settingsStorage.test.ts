import { expect, test } from "bun:test";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { useCli } from "../fixtures/cli";

const profile = useCli();

test.each(["{", JSON.stringify({ cities: [], unit: "celsius", defaultId: 1 })])(
  "los ajustes dañados producen un error sin sobrescribirse", async contents => {
    const dir = join(profile.home, ".weather-cli");
    await mkdir(dir);
    const file = join(dir, "ajustes.json");
    await writeFile(file, contents);
    const result = profile.cli("9");
    expect(result.code).toBe(1);
    expect(result.err).toContain("No se pudieron leer los ajustes");
    expect(await Bun.file(file).text()).toBe(contents);
  },
);
