const colors = { menu: 36, temperature: 33, success: 32, error: 31 } as const;
export function color(role: keyof typeof colors, text: string, stream = process.stdout as NodeJS.WriteStream) {
  return stream.isTTY && !process.env.NO_COLOR && process.env.TERM !== "dumb"
    ? `\x1b[${colors[role]}m${text}\x1b[0m` : text;
}
