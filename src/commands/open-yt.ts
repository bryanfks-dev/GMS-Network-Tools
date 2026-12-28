import { CliCommand } from "../enums/cli-command";
import type { CommandDefinition } from "../types/command";

export const openYtCommand: CommandDefinition = {
  usage: `${CliCommand.OPEN_YT} <alias>`,
  description: "Open YouTube livestream tab by alias",
  requiresAlias: true,
  execute: async ({ youtubeService }, alias) => {
    await youtubeService.open(alias ?? "");
  },
};
