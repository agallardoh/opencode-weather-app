import { openInput } from "./presentation/input";
import { runMenu } from "./presentation/menu";
import { fatal } from "./presentation/output";
import { load } from "./storage/settingsStorage";

async function main() {
  const settings = await load();
  const input = openInput();
  try { await runMenu(settings, input.ask); }
  finally { input.close(); }
}

main().catch(e => { fatal(e); process.exitCode = 1; });
