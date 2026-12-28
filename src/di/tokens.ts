import type { AlertGateway } from "../gateway/alert-gateway";
import type { PingGateway } from "../gateway/ping-gateway";
import type { StormShieldGateway } from "../gateway/storm-shield-gateway";
import type { WifiGateway } from "../gateway/wifi-gateway";
import type { YoutubeGateway } from "../gateway/youtube-gateway";
import type { PingRepository } from "../repository/ping-repository";
import type { StormshieldRepository } from "../repository/stormshield-repository";
import type { WifiRepository } from "../repository/wifi-repository";
import type { YoutubeRepository } from "../repository/youtube-repository";
import type { PingService } from "../service/ping-service";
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
  PING_REPOSITORY: new Token<PingRepository>("PingRepository"),
  WIFI_REPOSITORY: new Token<WifiRepository>("WifiRepository"),
  STORMSHIELD_REPOSITORY: new Token<StormshieldRepository>(
    "StormshieldRepository",
  ),
  YOUTUBE_REPOSITORY: new Token<YoutubeRepository>("YoutubeRepository"),
  ALERT_GATEWAY: new Token<AlertGateway>("AlertGateway"),
  PING_GATEWAY: new Token<PingGateway>("PingGateway"),
  WIFI_GATEWAY: new Token<WifiGateway>("WifiGateway"),
  STORMSHIELD_GATEWAY: new Token<StormShieldGateway>("StormShieldGateway"),
  YOUTUBE_GATEWAY: new Token<YoutubeGateway>("YoutubeGateway"),
  PING_SERVICE: new Token<PingService>("PingService"),
  WIFI_SERVICE: new Token<WifiService>("WifiService"),
  STORMSHIELD_SERVICE: new Token<StormshieldService>("StormshieldService"),
  YOUTUBE_SERVICE: new Token<YoutubeService>("YoutubeService"),
} as const;
