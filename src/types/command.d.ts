import type { StormshieldService } from "../service/stormshield-service";
import type { WifiService } from "../service/wifi-service";
import type { YoutubeService } from "../service/youtube-service";

export interface CommandContext {
  stormshieldService: StormshieldService;
  wifiService: WifiService;
  youtubeService: YoutubeService;
}

export interface CommandDefinition {
  usage: string;
  description: string;
  requiresAlias?: boolean;
  execute: (ctx: CommandContext, alias?: string) => Promise<void> | void;
}
