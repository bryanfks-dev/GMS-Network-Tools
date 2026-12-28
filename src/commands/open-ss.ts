import { defineCommand } from ".";
import { CliCommand } from "../enums/cli-command";

export const openSsCommand = defineCommand({
  usage: `${CliCommand.OPEN_SS} <alias> [-k|--keep-alive]`,
  description:
    "Open and log in to Stormshield by alias (use -k/--keep-alive to keep session open)",
  requiresAlias: true,
  options: {
    keepAlive: {
      short: "k",
      type: "boolean",
      description: "Keep session open and re-authenticate if logged out",
    },
  },
  execute: async ({ stormshieldService }, alias, options) => {
    if (!alias) {
      throw new Error(`Missing <alias> for command "${CliCommand.OPEN_SS}".`);
    }

    await stormshieldService.open(alias, options);
  },
});
