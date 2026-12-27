import type { StormShieldGateway } from "../gateway/storm-shield-gateway";
import type { WifiGateway } from "../gateway/wifi-gateway";
import type { YoutubeGateway } from "../gateway/youtube-gateway";
import type { StormshieldRepository } from "../repository/stormshield-repository";
import type { WifiRepository } from "../repository/wifi-repository";
import type { YoutubeRepository } from "../repository/youtube-repository";
import type { StormshieldService } from "../service/stormshield-service";
import type { WifiService } from "../service/wifi-service";
import type { YoutubeService } from "../service/youtube-service";

export class Token<T> {
  readonly id: symbol;

  constructor(public readonly name: string) {
    this.id = Symbol(name);
  }
}

export const TOKENS = {
  WIFI_REPOSITORY: new Token<WifiRepository>("WifiRepository"),
  STORMSHIELD_REPOSITORY: new Token<StormshieldRepository>(
    "StormshieldRepository",
  ),
  YOUTUBE_REPOSITORY: new Token<YoutubeRepository>("YoutubeRepository"),
  WIFI_GATEWAY: new Token<WifiGateway>("WifiGateway"),
  STORMSHIELD_GATEWAY: new Token<StormShieldGateway>("StormShieldGateway"),
  YOUTUBE_GATEWAY: new Token<YoutubeGateway>("YoutubeGateway"),
  WIFI_SERVICE: new Token<WifiService>("WifiService"),
  STORMSHIELD_SERVICE: new Token<StormshieldService>("StormshieldService"),
  YOUTUBE_SERVICE: new Token<YoutubeService>("YoutubeService"),
} as const;
