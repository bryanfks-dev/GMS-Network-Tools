import { CliCommand } from "../enums/cli-command";
import type { CommandDefinition } from "../types/command";

export const openSsCommand: CommandDefinition = {
  usage: `${CliCommand.OPEN_SS} <alias> [-k|--keep-alive]`,
  description: "Open and log in to Stormshield by alias",
  requiresAlias: true,
  execute: async ({ stormshieldService }, alias, options) =>
    await stormshieldService.open(alias ?? "", {
      keepAlive: options?.keepAlive,
    }),
};
