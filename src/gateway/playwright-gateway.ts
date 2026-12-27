import { $ } from "bun";
import {
  chromium,
  firefox,
  webkit,
  type Browser,
  type BrowserContext,
  type BrowserType,
  type Page,
} from "playwright";
import { PlaywrightDriver } from "../enums/playwright-driver";

const BROWSER_TYPES: Record<PlaywrightDriver, BrowserType> = {
  [PlaywrightDriver.CHROME]: chromium,
  [PlaywrightDriver.FIREFOX]: firefox,
  [PlaywrightDriver.WEBKIT]: webkit,
};

export abstract class PlaywrightGateway {
  protected browser: Browser | null = null;
  protected context: BrowserContext | null = null;
  protected page: Page | null = null;

  protected async openPage({
    url,
    driver,
    headless = false,
    ignoreHTTPSErrors = false,
  }: {
    url: string;
    driver: PlaywrightDriver;
    headless?: boolean;
    ignoreHTTPSErrors?: boolean;
  }): Promise<Page> {
    if (!url) {
      throw new Error("URL is required to open page.");
    }

    await this.close();

    this.browser = await this.openBrowser(driver, headless);
    this.context = await this.browser.newContext({ ignoreHTTPSErrors });
    this.page = await this.context.newPage();
    await this.page.goto(url);

    return this.page;
  }

  async close(): Promise<void> {
    try {
      await this.page?.close();
      await this.context?.close();
      await this.browser?.close();
    } finally {
      this.page = null;
      this.context = null;
      this.browser = null;
    }
  }

  protected getActivePage(): Page {
    if (!this.page) {
      throw new Error("No active page. Call open() first.");
    }

    return this.page;
  }

  private async openBrowser(
    driver: PlaywrightDriver,
    headless = false,
  ): Promise<Browser> {
    const browserType = BROWSER_TYPES[driver];
    if (!browserType) {
      throw new Error(`Unsupported Playwright driver: ${driver}`);
    }

    try {
      return await browserType.launch({ headless });
    } catch (error) {
      if (!this.isMissingExecutableError(error)) {
        throw error;
      }

      const browserName = browserType.name();
      console.log(
        `Playwright ${browserName} executable not found. Installing...`,
      );
      await $`bunx playwright install ${browserName}`;
      return await browserType.launch({ headless });
    }
  }

  private isMissingExecutableError(error: unknown): boolean {
    const message = error instanceof Error ? error.message : String(error);
    return message.includes("Executable doesn't exist");
  }
}
