import { CliCommand } from "../enums/cli-command";
import type { CommandDefinition } from "../types/command";

export const listCommand: CommandDefinition = {
  usage: CliCommand.LIST,
  description: "List available targets from resources",
  execute: ({ stormshieldService }) => {
    console.table(stormshieldService.list());
  },
};
