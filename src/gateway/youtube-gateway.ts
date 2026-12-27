import type { Page } from "playwright";
import type { PlaywrightDriver } from "../enums/playwright-driver";
import { PlaywrightGateway } from "./playwright-gateway";

export class YoutubeGateway extends PlaywrightGateway {
  async open({
    url,
    driver,
    headless = false,
  }: {
    url: string;
    driver: PlaywrightDriver;
    headless?: boolean;
  }): Promise<Page> {
    return await this.openPage({ url, driver, headless });
  }

  async openLivestreamTab(): Promise<void> {
    const page = this.getActivePage();
    const liveTab = page.getByRole("tab", { name: /^live$/i }).first();
    await liveTab.waitFor({ state: "visible" });
    await liveTab.click();
  }
}
