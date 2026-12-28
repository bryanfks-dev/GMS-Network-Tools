import { CliCommand } from "../enums/cli-command";
import type { CommandDefinition } from "../types/command";

export const connectCommand: CommandDefinition = {
  usage: `${CliCommand.CONNECT_WIFI} <alias>`,
  description: "Forget any saved profile and connect to Wi-Fi by alias",
  requiresAlias: true,
  execute: ({ wifiService }, alias) => wifiService.connect(alias ?? ""),
};
