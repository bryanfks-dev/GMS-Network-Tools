import config from "../config";
import {
  ALERT_COOLDOWN_MS,
  DEFAULT_MONITOR_INTERVAL_MS,
  formatBps,
  parseBandwidthToBps,
  parseDurationToMs,
} from "../constants/stormshield";
import { AppMode } from "../enums/app-mode";
import { AlertGateway } from "../gateway/alert-gateway";
import { StormShieldGateway } from "../gateway/storm-shield-gateway";
import { StormshieldRepository } from "../repository/stormshield-repository";

export class StormshieldService {
  constructor(
    private readonly stormshieldRepository = new StormshieldRepository(),
    private readonly stormShieldGateway = new StormShieldGateway(),
    private readonly alertGateway = new AlertGateway(),
  ) {}

  async open(
    uid: string,
    opts?: { windowLayout?: WindowLayout; keepAlive?: boolean },
  ): Promise<void> {
    const stormshield = this.resolveStormshield(uid);

    await this.stormShieldGateway.open({
      url: stormshield.props.ip,
      driver: config.Playwright.Driver,
      windowLayout: opts?.windowLayout,
    });

    await this.authenticateAndNavigate(
      stormshield.props.username,
      stormshield.props.password,
      stormshield.props.mainISP,
    );

    await this.stormShieldGateway.bringToFront();

    this.startUploadThresholdMonitor(
      stormshield.props.$name,
      stormshield.props.mainISP,
    );

    if (!opts?.keepAlive) {
      return;
    }

    this.stormShieldGateway.startKeepAlive({
      onSessionExpired: async () => {
        await this.authenticateAndNavigate(
          stormshield.props.username,
          stormshield.props.password,
          stormshield.props.mainISP,
        );
      },
    });
  }

  private startUploadThresholdMonitor(
    siteName: string,
    mainISP?: string,
  ): void {
    if (!mainISP) {
      return;
    }

    const thresholdBps = parseBandwidthToBps(config.StormShield.MinThreshold);
    if (thresholdBps === null) {
      return;
    }

    const intervalMs = parseDurationToMs(
      config.StormShield.Timeout,
      DEFAULT_MONITOR_INTERVAL_MS,
    );
    const isAlertMode = config.Mode?.toLowerCase() !== AppMode.WATCH;
    let isBelowThreshold = false;
    let lastAlertAt = 0;

    this.stormShieldGateway.startUploadMonitor({
      interfaceName: mainISP,
      intervalMs,
      onSample: async ({ uploadBps }) => {
        if (uploadBps <= thresholdBps) {
          const now = Date.now();
          const shouldAlert =
            !isBelowThreshold || now - lastAlertAt >= ALERT_COOLDOWN_MS;
          isBelowThreshold = true;

          if (!shouldAlert) {
            return;
          }

          lastAlertAt = now;
          const message = `${siteName} (${mainISP}) upload speed ${formatBps(uploadBps)} is at or below minimum threshold ${formatBps(thresholdBps)}.`;
          if (isAlertMode) {
            await this.alertGateway.notify({
              title: "Stormshield Upload Alert",
              message,
            });
            return;
          }

          console.warn(`[WATCH] ${message}`);
          return;
        }

        if (isBelowThreshold) {
          isBelowThreshold = false;
          console.log(
            `[INFO] ${siteName} (${mainISP}) upload speed recovered to ${formatBps(uploadBps)} (above ${formatBps(thresholdBps)}).`,
          );
        }
      },
    });
  }

  private async authenticateAndNavigate(
    username: string,
    password: string,
    mainISP?: string,
  ): Promise<void> {
    await this.stormShieldGateway.waitForLoginPage();
    await this.stormShieldGateway.login({ username, password });

    await this.stormShieldGateway.waitForHomePage();
    await this.stormShieldGateway.goToInterfacePage();

    if (mainISP) {
      await this.stormShieldGateway.scrollToInterface(mainISP);
    }
  }

  private resolveStormshield(uid: string) {
    if (!uid) {
      throw new Error("Target uid is required.");
    }

    const stormshield = this.stormshieldRepository.findByUid(uid);
    if (!stormshield) {
      throw new Error(`No Stormshield entry found for uid "${uid}".`);
    }

    return stormshield;
  }

  list() {
    return this.stormshieldRepository.findAll().map((item) => ({
      uid: item.props.uid.trim(),
      name: item.props.$name,
      ip: item.props.ip,
    }));
  }

  async close(): Promise<void> {
    await this.stormShieldGateway.close();
  }
}
