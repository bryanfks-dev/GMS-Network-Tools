import { AlertGateway } from "../gateway/alert-gateway";
import { PingGateway } from "../gateway/ping-gateway";
import { StormShieldGateway } from "../gateway/storm-shield-gateway";
import { WifiGateway } from "../gateway/wifi-gateway";
import { YoutubeGateway } from "../gateway/youtube-gateway";
import { PingRepository } from "../repository/ping-repository";
import { StormshieldRepository } from "../repository/stormshield-repository";
import { WifiRepository } from "../repository/wifi-repository";
import { YoutubeRepository } from "../repository/youtube-repository";
import { PingService } from "../service/ping-service";
import { StormshieldService } from "../service/stormshield-service";
import { WifiService } from "../service/wifi-service";
import { YoutubeService } from "../service/youtube-service";
import { Container } from "./container";
import { TOKENS } from "./tokens";

export function createAppContainer(): Container {
  const container = new Container();

  container
    .register(TOKENS.PING_REPOSITORY, () => new PingRepository())
    .register(TOKENS.WIFI_REPOSITORY, () => new WifiRepository())
    .register(TOKENS.STORMSHIELD_REPOSITORY, () => new StormshieldRepository())
    .register(TOKENS.YOUTUBE_REPOSITORY, () => new YoutubeRepository())
    .register(TOKENS.ALERT_GATEWAY, () => new AlertGateway())
    .register(TOKENS.PING_GATEWAY, () => new PingGateway())
    .register(TOKENS.WIFI_GATEWAY, () => new WifiGateway())
    .register(TOKENS.STORMSHIELD_GATEWAY, () => new StormShieldGateway())
    .register(TOKENS.YOUTUBE_GATEWAY, () => new YoutubeGateway())
    .register(
      TOKENS.PING_SERVICE,
      (c) =>
        new PingService(
          c.resolve(TOKENS.PING_REPOSITORY),
          c.resolve(TOKENS.PING_GATEWAY),
        ),
    )
    .register(
      TOKENS.WIFI_SERVICE,
      (c) =>
        new WifiService(
          c.resolve(TOKENS.WIFI_REPOSITORY),
          c.resolve(TOKENS.WIFI_GATEWAY),
        ),
    )
    .register(
      TOKENS.STORMSHIELD_SERVICE,
      (c) =>
        new StormshieldService(
          c.resolve(TOKENS.STORMSHIELD_REPOSITORY),
          c.resolve(TOKENS.STORMSHIELD_GATEWAY),
          c.resolve(TOKENS.ALERT_GATEWAY),
        ),
    )
    .register(
      TOKENS.YOUTUBE_SERVICE,
      (c) =>
        new YoutubeService(
          c.resolve(TOKENS.YOUTUBE_REPOSITORY),
          c.resolve(TOKENS.YOUTUBE_GATEWAY),
        ),
    );

  return container;
}

export { Lifecycle } from "../enums/lifecycle";
export { Container } from "./container";
export { type Token, TOKENS } from "./tokens";
