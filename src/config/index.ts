import { AppMode } from "../enums/app-mode";
import type { PlaywrightDriver } from "../enums/playwright-driver";
import type { AppConfig } from "../types/config/app-config";

export default {
  Mode: process.env.MODE as AppMode,
  Playwright: {
    Driver: process.env.PLAYWRIGHT_DRIVER as PlaywrightDriver,
  },
  StormShield: {
    Timeout: process.env.STORMSHIELD_TIMEOUT ?? "5s",
    MinThreshold: process.env.STORMSHIELD_MIN_THRESHOLD ?? "",
  },
} satisfies AppConfig;
