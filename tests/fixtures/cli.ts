import { afterEach, beforeEach } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

export function useCli() {
  let home: string;
  beforeEach(async () => { home = await mkdtemp(join(tmpdir(), "weather-test-")); });
  afterEach(async () => { await rm(home, { recursive: true, force: true }); });

  function cli(...lines: string[]) {
    const result = Bun.spawnSync({
      cmd: [process.execPath, "--preload", join(import.meta.dir, "cli-preload.ts"), join(import.meta.dir, "../../src/index.ts")],
      env: { ...process.env, HOME: home, USERPROFILE: home, WEATHER_TEST_HOME: home, NO_COLOR: "1" },
      stdin: Buffer.from(lines.join("\n") + "\n"), timeout: 5000,
    });
    return { code: result.exitCode, out: result.stdout.toString(), err: result.stderr.toString() };
  }

  return { cli, get home() { return home; } };
}
