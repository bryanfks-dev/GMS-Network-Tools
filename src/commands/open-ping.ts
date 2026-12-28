import { CliCommand } from "../enums/cli-command";
import type { CommandDefinition } from "../types/command";

export const openPingCommand: CommandDefinition = {
  usage: `${CliCommand.OPEN_PING} <alias>`,
  description: "Open ping window by alias",
  requiresAlias: true,
  execute: async ({ pingService }, alias) => {
    await pingService.open(alias ?? "");
  },
};
