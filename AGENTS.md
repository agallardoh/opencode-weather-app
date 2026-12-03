# Weather CLI

- On a fresh checkout, run `bun install --frozen-lockfile`. The README's `bun init` is the original scaffolding step.
- Run `bun run index.ts` to smoke-test the CLI. It currently prints `Hello via Bun!`; the Spanish menu, Open-Meteo lookup flow, and standalone binary in `README.md` are design targets.
- Run `bun run typecheck` for the project's only configured check. It calls `bun check` and emits no build artifacts.
