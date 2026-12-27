import config from "../config";
import { StormShieldGateway } from "../gateway/storm-shield-gateway";
import { StormshieldRepository } from "../repository/stormshield-repository";

export class StormshieldService {
  constructor(
    private readonly stormshieldRepository = new StormshieldRepository(),
    private readonly stormShieldGateway = new StormShieldGateway(),
  ) {}

  async open(uid: string, opts?: { windowLayout?: WindowLayout }) {
    const stormshield = this.resolveStormshield(uid);

    await this.stormShieldGateway.open({
      url: stormshield.props.ip,
      driver: config.Playwright.Driver,
      windowLayout: opts?.windowLayout,
    });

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

    await this.stormShieldGateway.bringToFront();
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

  async close() {
    await this.stormShieldGateway.close();
  }
}
