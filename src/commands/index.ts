import { COMMANDS } from "../constants/commands";
import type { CommandDefinition } from "../types/command";
import type { CliOptionsSchema } from "../utils/cli-args";

export function defineCommand<
  TSchema extends CliOptionsSchema = Record<never, never>,
>(definition: CommandDefinition<TSchema>): CommandDefinition<TSchema> {
  return definition;
}

export function printUsage(): void {
  const lines = Object.values(COMMANDS).map(
    (cmd) => `  ${cmd.usage.padEnd(36)} ${cmd.description}`,
  );
  console.log(
    `Usage:\n  bun run src/index.ts <command> [alias]\n\nCommands:\n${lines.join("\n")}`,
  );
}

export { COMMANDS };
export type { CommandContext, CommandDefinition } from "../types/command";
