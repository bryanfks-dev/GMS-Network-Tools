import { CliCommand } from "../enums/cli-command";
import type { CommandDefinition } from "../types/command";

const KEEP_ALIVE_FLAGS = new Set(["--keep-alive", "-k"]);

export const openSsCommand: CommandDefinition = {
  usage: `${CliCommand.OPEN_SS} <alias> [-k|--keep-alive]`,
  description:
    "Open and log in to Stormshield by alias (use -k/--keep-alive to keep session open)",
  requiresAlias: true,
  execute: async ({ stormshieldService }, alias, args = []) => {
    if (!alias) {
      throw new Error("Missing <alias> for command \"open-ss\".");
    }

    const unknownFlags = args.filter((flag) => !KEEP_ALIVE_FLAGS.has(flag));
    if (unknownFlags.length > 0) {
      throw new Error(
        `Unknown option(s) for "${CliCommand.OPEN_SS}": ${unknownFlags.join(", ")}`,
      );
    }

    const keepAlive = args.some((flag) => KEEP_ALIVE_FLAGS.has(flag));
    await stormshieldService.open(alias, { keepAlive });
  },
};
