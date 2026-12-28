import { COMMANDS } from "../constants/commands";

export function printUsage() {
  const lines = Object.values(COMMANDS).map(
    (cmd) => `  ${cmd.usage.padEnd(36)} ${cmd.description}`,
  );
  console.log(
    `Usage:\n  bun run src/index.ts <command> [alias] [options]\n\nCommands:\n${lines.join("\n")}\n\nOptions:\n  -k, --keep-alive                     Keep the Stormshield session alive`,
  );
}

export { COMMANDS };
export type {
  CommandContext,
  CommandDefinition,
  CommandOptions,
} from "../types/command";
