import { helpCommand } from "../commands/help";
import { listCommand } from "../commands/list";
import { openCommand } from "../commands/open";
import { openSsCommand } from "../commands/open-ss";
import { openYtCommand } from "../commands/open-yt";
import { connectCommand } from "../commands/connect";
import { CliCommand } from "../enums/cli-command";
import type { CommandDefinition } from "../types/command";

export const COMMANDS: Record<CliCommand, CommandDefinition> = {
  [CliCommand.OPEN]: openCommand,
  [CliCommand.OPEN_SS]: openSsCommand,
  [CliCommand.OPEN_YT]: openYtCommand,
  [CliCommand.CONNECT_WIFI]: connectCommand,
  [CliCommand.LIST]: listCommand,
  [CliCommand.HELP]: helpCommand,
};
