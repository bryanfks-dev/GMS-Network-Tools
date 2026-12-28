import { COMMANDS, printUsage } from "./commands";
import { createAppContainer, TOKENS } from "./di";
import { CliCommand } from "./enums/cli-command";
import { parseCliArgs } from "./utils/cli-args";

async function main(): Promise<void> {
  const [rawCommand, ...rest] = Bun.argv.slice(2);
  if (!rawCommand || rawCommand === "-h" || rawCommand === "--help") {
    printUsage();
    return;
  }

  const command = COMMANDS[rawCommand as CliCommand];
  if (!command) {
    throw new Error(
      `Unknown command "${rawCommand}". Run "${CliCommand.HELP}" for usage.`,
    );
  }

  const { alias, options } = parseCliArgs(rest, command.options, rawCommand);
  if (command.requiresAlias && !alias) {
    throw new Error(`Missing <alias> for command "${rawCommand}".`);
  }

  const container = createAppContainer();
  await command.execute(
    {
      pingService: container.resolve(TOKENS.PING_SERVICE),
      stormshieldService: container.resolve(TOKENS.STORMSHIELD_SERVICE),
      wifiService: container.resolve(TOKENS.WIFI_SERVICE),
      youtubeService: container.resolve(TOKENS.YOUTUBE_SERVICE),
    },
    alias,
    options,
  );
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Error: ${message}`);
  process.exit(1);
});
