import config from "../config";
import { StormShieldGateway } from "../gateway/storm-shield-gateway";
import type Stormshield from "../models/stormshield";
import { StormshieldRepository } from "../repository/stormshield-repository";

const SESSION_CHECK_INTERVAL_MS = 30_000;

export class StormshieldService {
  constructor(
    private readonly stormshieldRepository = new StormshieldRepository(),
    private readonly stormShieldGateway = new StormShieldGateway(),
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

    await this.authenticateAndNavigate(stormshield);
    await this.stormShieldGateway.bringToFront();

    if (!opts?.keepAlive) {
      return;
    }

    await this.maintainSession(stormshield);
  }

  private async authenticateAndNavigate(
    stormshield: Stormshield,
  ): Promise<void> {
    await this.stormShieldGateway.waitForLoginPage();
    await this.stormShieldGateway.login({
      username: stormshield.props.username,
      password: stormshield.props.password,
    });

    await this.stormShieldGateway.waitForHomePage();
    await this.stormShieldGateway.goToInterfacePage();

    if (stormshield.props.mainISP) {
      await this.stormShieldGateway.scrollToInterface(
        stormshield.props.mainISP,
      );
    }
  }

  private async maintainSession(stormshield: Stormshield): Promise<void> {
    while (!this.stormShieldGateway.isClosed()) {
      await Promise.race([
        this.stormShieldGateway.waitForClose(),
        Bun.sleep(SESSION_CHECK_INTERVAL_MS),
      ]);

      if (this.stormShieldGateway.isClosed()) {
        break;
      }

      const needsLogin = await this.stormShieldGateway.isLoginPageVisible();
      if (!needsLogin) {
        continue;
      }

      await this.authenticateAndNavigate(stormshield);
    }
  }

  private resolveStormshield(uid: string): Stormshield {
    if (!uid) {
      throw new Error("Target uid is required.");
    }

    const stormshield = this.stormshieldRepository.findByUid(uid);
    if (!stormshield) {
      throw new Error(`No Stormshield entry found for uid "${uid}".`);
    }

    return stormshield;
  }

  list(): Array<{ uid: string; name: string; ip: string }> {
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
