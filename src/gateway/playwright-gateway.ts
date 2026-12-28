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
  private static readonly sharedBrowsers = new Map<string, Promise<Browser>>();

  protected browser: Browser | null = null;
  protected context: BrowserContext | null = null;
  protected page: Page | null = null;

  protected async openPage({
    url,
    driver,
    headless = false,
    ignoreHTTPSErrors = false,
    windowLayout,
  }: {
    url: string;
    driver: PlaywrightDriver;
    headless?: boolean;
    ignoreHTTPSErrors?: boolean;
    windowLayout?: WindowLayout;
  }): Promise<Page> {
    if (!url) {
      throw new Error("URL is required to open page.");
    }

    await this.close();

    this.browser = await this.acquireBrowser(driver, headless);
    this.context = await this.browser.newContext({
      ignoreHTTPSErrors,
      viewport: null,
    });
    this.page = await this.context.newPage();

    if (windowLayout) {
      await this.applyWindowLayout(driver, windowLayout);
    }

    await this.page.goto(url);

    return this.page;
  }

  async bringToFront(): Promise<void> {
    await this.getActivePage().bringToFront();
  }

  async close(): Promise<void> {
    const browser = this.browser;
    try {
      await this.page?.close();
      await this.context?.close();
      if (browser && browser.contexts().length === 0) {
        await browser.close();
      }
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

  private async applyWindowLayout(
    driver: PlaywrightDriver,
    layout: WindowLayout,
  ): Promise<void> {
    const page = this.getActivePage();
    if (!this.context) {
      return;
    }

    const avail = await page.evaluate<ScreenBounds>(
      "({ width: screen.availWidth, height: screen.availHeight, left: screen.availLeft ?? 0, top: screen.availTop ?? 0 })",
    );
    const left = Math.round(avail.left + avail.width * layout.xRatio);
    const top = Math.round(avail.top);
    const width = Math.round(avail.width * layout.widthRatio);
    const height = Math.round(avail.height * (layout.heightRatio ?? 1));

    if (driver !== PlaywrightDriver.CHROME) {
      await page.setViewportSize({ width, height });
      return;
    }

    const cdp = await this.context.newCDPSession(page);
    const { windowId } = await cdp.send("Browser.getWindowForTarget");
    await cdp.send("Browser.setWindowBounds", {
      windowId,
      bounds: { left, top, width, height, windowState: "normal" },
    });
  }

  private async acquireBrowser(
    driver: PlaywrightDriver,
    headless = false,
  ): Promise<Browser> {
    const key = `${driver}:${headless}`;
    const existing = PlaywrightGateway.sharedBrowsers.get(key);
    if (existing) {
      const browser = await existing;
      if (browser.isConnected()) {
        return browser;
      }
      PlaywrightGateway.sharedBrowsers.delete(key);
    }

    const browserPromise = this.openBrowser(driver, headless).then(
      (browser) => {
        browser.on("disconnected", () => {
          if (PlaywrightGateway.sharedBrowsers.get(key) === browserPromise) {
            PlaywrightGateway.sharedBrowsers.delete(key);
          }
        });
        return browser;
      },
      (error) => {
        if (PlaywrightGateway.sharedBrowsers.get(key) === browserPromise) {
          PlaywrightGateway.sharedBrowsers.delete(key);
        }
        throw error;
      },
    );

    PlaywrightGateway.sharedBrowsers.set(key, browserPromise);
    return await browserPromise;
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
