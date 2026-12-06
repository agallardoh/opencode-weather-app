import { color } from "../utils/colors";

export const message = (e: unknown) => e instanceof Error ? e.message : String(e);
export const success = (text: string) => console.log(color("success", text));
export const error = (e: unknown) => console.log(color("error", message(e)));
export const fatal = (e: unknown) => console.error(color("error", message(e), process.stderr));
