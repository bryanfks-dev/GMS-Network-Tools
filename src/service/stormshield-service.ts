import config from "../config";
import { StormShieldGateway } from "../gateway/storm-shield-gateway";
import { StormshieldRepository } from "../repository/stormshield-repository";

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

    await this.authenticateAndNavigate(
      stormshield.props.username,
      stormshield.props.password,
      stormshield.props.mainISP,
    );

    await this.stormShieldGateway.bringToFront();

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
