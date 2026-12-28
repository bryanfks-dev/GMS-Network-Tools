import type { PingService } from "../service/ping-service";
import type { StormshieldService } from "../service/stormshield-service";
import type { WifiService } from "../service/wifi-service";
import type { YoutubeService } from "../service/youtube-service";
import type { CliOptionsSchema, ParsedCliOptions } from "../utils/cli-args";

interface CommandContext {
  readonly pingService: PingService;
  readonly stormshieldService: StormshieldService;
  readonly wifiService: WifiService;
  readonly youtubeService: YoutubeService;
}

interface CommandDefinition<
  TSchema extends CliOptionsSchema = CliOptionsSchema,
> {
  readonly usage: string;
  readonly description: string;
  readonly requiresAlias?: boolean;
  readonly options?: TSchema;
  execute(
    ctx: CommandContext,
    alias?: string,
    options?: ParsedCliOptions<TSchema>,
  ): Promise<void> | void;
}
