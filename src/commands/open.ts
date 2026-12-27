import { CliCommand } from "../enums/cli-command";
import type { CommandDefinition } from "../types/command";

export const openCommand: CommandDefinition = {
  usage: `${CliCommand.OPEN} <alias>`,
  description: "Open Stormshield and YouTube in separate browser windows",
  requiresAlias: true,
  execute: async ({ stormshieldService, youtubeService }, alias) => {
    await Promise.all([
      await stormshieldService.open(alias!),
      await youtubeService.open(alias!),
    ]);
  },
};
