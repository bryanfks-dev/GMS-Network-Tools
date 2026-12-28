import { CliCommand } from "../enums/cli-command";
import type { CommandDefinition } from "../types/command";

export const openCommand: CommandDefinition = {
  usage: `${CliCommand.OPEN} <alias> [-k|--keep-alive]`,
  description:
    "Open Stormshield, YouTube, and a hidden ping window by alias",
  requiresAlias: true,
  execute: async (
    { pingService, stormshieldService, youtubeService },
    alias,
    options,
  ) => {
    await Promise.all([
      stormshieldService.open(alias!, {
        windowLayout: { xRatio: 0, widthRatio: 0.7, heightRatio: 1 },
        keepAlive: options?.keepAlive,
      }),
      youtubeService.open(alias!, {
        windowLayout: { xRatio: 0.7, widthRatio: 0.3, heightRatio: 1 },
      }),
      pingService.open(alias!, { focus: false }),
    ]);
  },
};
