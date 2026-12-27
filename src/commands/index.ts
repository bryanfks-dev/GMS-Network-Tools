import { COMMANDS } from "../constants/commands";

export function printUsage() {
  const lines = Object.values(COMMANDS).map(
    (cmd) => `  ${cmd.usage.padEnd(24)} ${cmd.description}`,
  );
  console.log(
    `Usage:\n  bun run src/index.ts <command> [alias]\n\nCommands:\n${lines.join("\n")}`,
  );
}

export { COMMANDS };
export type { CommandContext, CommandDefinition } from "../types/command";
