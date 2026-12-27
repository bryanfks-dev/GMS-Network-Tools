import { $ } from "bun";

export class WifiGateway {
  async forget({
    ssid,
    darwinOpts,
  }: {
    ssid: string;
    darwinOpts?: DarwinWifiOptions;
  }) {
    if (!ssid) {
      throw new Error("SSID is required to forget a network.");
    }

    switch (process.platform) {
      case "darwin":
        if (!darwinOpts?.interfaceName) {
          throw new Error("DARWIN network interface is required for macOS.");
        }
        return await $`networksetup -removepreferredwirelessnetwork ${darwinOpts.interfaceName} ${ssid}`;
      case "win32":
        return await $`netsh wlan delete profile name="${ssid}"`;
      case "linux":
        return await $`nmcli connection delete id "${ssid}"`;
      default:
        throw new Error(`Unsupported platform: ${process.platform}`);
    }
  }

  async connect({
    ssid,
    password,
    darwinOpts,
  }: {
    ssid: string;
    password: string;
    darwinOpts?: DarwinWifiOptions;
  }) {
    if (!ssid) {
      throw new Error("SSID is required to connect to a network.");
    }
    if (!password) {
      throw new Error("Password is required to connect to a network.");
    }

    switch (process.platform) {
      case "darwin":
        if (!darwinOpts?.interfaceName) {
          throw new Error("DARWIN network interface is required for macOS.");
        }
        return await $`networksetup -setairportnetwork ${darwinOpts.interfaceName} ${ssid} ${password}`;
      case "win32":
        return await $`netsh wlan connect name="${ssid}"`;
      case "linux":
        return await $`nmcli device wifi connect "${ssid}" password "${password}"`;
      default:
        throw new Error(`Unsupported platform: ${process.platform}`);
    }
  }
}
