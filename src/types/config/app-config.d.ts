import type { AppMode } from "../../enums/app-mode";
import type { PlaywrightConfig } from "./playwright-config";

interface AppConfig {
  Mode: AppMode;
  Playwright: PlaywrightConfig;
  StormShield: StormshieldConfig;
}
