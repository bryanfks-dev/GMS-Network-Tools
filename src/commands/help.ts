import { CliCommand } from "../enums/cli-command";
import { printUsage } from "./index";
import type { CommandDefinition } from "../types/command";

export const helpCommand: CommandDefinition = {
  usage: CliCommand.HELP,
  description: "Show this help message",
  execute: () => printUsage(),
};
