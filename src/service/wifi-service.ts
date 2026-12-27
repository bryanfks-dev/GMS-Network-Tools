import { WifiGateway } from "../gateway/wifi-gateway";
import { WifiRepository } from "../repository/wifi-repository";

export class WifiService {
  constructor(
    private readonly wifiRepository = new WifiRepository(),
    private readonly wifiGateway = new WifiGateway(),
  ) {}

  async connect(uid: string) {
    if (!uid) {
      throw new Error("Target uid is required.");
    }

    const wifi = this.resolveWifi(uid);
    const darwinOpts = this.getDarwinOpts();

    try {
      await this.wifiGateway.forget({
        ssid: wifi.props.ssid,
        darwinOpts,
      });
    } catch {
      // Ignore if the network is not currently saved.
    }

    await this.wifiGateway.connect({
      ssid: wifi.props.ssid,
      password: wifi.props.password,
      darwinOpts,
    });
  }

  async forget(uid: string) {
    if (!uid) {
      throw new Error("Target uid is required.");
    }

    const wifi = this.resolveWifi(uid);
    await this.wifiGateway.forget({
      ssid: wifi.props.ssid,
      darwinOpts: this.getDarwinOpts(),
    });
  }

  private resolveWifi(uid: string) {
    const wifi = this.wifiRepository.findByUid(uid);
    if (!wifi) {
      throw new Error(`No Wi-Fi entry found for uid "${uid}".`);
    }

    return wifi;
  }

  private getDarwinOpts() {
    const interfaceName = process.env.DARWIN_NETWORK_INTERFACE;
    return interfaceName ? { interfaceName } : undefined;
  }
}
