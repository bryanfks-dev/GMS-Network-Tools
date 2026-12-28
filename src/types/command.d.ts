import type { PingService } from "../service/ping-service";
import type { StormshieldService } from "../service/stormshield-service";
import type { WifiService } from "../service/wifi-service";
import type { YoutubeService } from "../service/youtube-service";

interface CommandContext {
  pingService: PingService;
  stormshieldService: StormshieldService;
  wifiService: WifiService;
  youtubeService: YoutubeService;
}

interface CommandOptions {
  readonly keepAlive?: boolean;
}

interface CommandDefinition {
  usage: string;
  description: string;
  requiresAlias?: boolean;
  execute: (
    ctx: CommandContext,
    alias?: string,
    options?: CommandOptions,
  ) => Promise<void> | void;
}
