import type { Page } from "playwright";
import type { PlaywrightDriver } from "../enums/playwright-driver";
import { PlaywrightGateway } from "./playwright-gateway";

export class StormShieldGateway extends PlaywrightGateway {
  async open({
    url,
    driver,
    headless = false,
    windowLayout,
  }: {
    url: string;
    driver: PlaywrightDriver;
    headless?: boolean;
    windowLayout?: WindowLayout;
  }): Promise<Page> {
    return await this.openPage({
      url,
      driver,
      headless,
      ignoreHTTPSErrors: true,
      windowLayout,
    });
  }

  async waitForLoginPage(): Promise<void> {
    const page = this.getActivePage();
    await page.locator('input[type="password"]').first().waitFor({
      state: "visible",
    });
    await page
      .locator(
        'input[name="username"], input[name="login"], input[id*="user" i], input[id*="login" i], input[type="text"]',
      )
      .first()
      .waitFor({ state: "visible" });
  }

  async waitForHomePage(): Promise<void> {
    const page = this.getActivePage();
    await page
      .getByText("Configuration", { exact: true })
      .or(page.getByText("Interfaces", { exact: true }))
      .first()
      .waitFor({ state: "visible" });
  }

  async login({
    username,
    password,
  }: {
    username: string;
    password: string;
  }): Promise<void> {
    const page = this.getActivePage();
    if (!username || !password) {
      throw new Error("Username and password are required to log in.");
    }

    const usernameInput = page
      .locator(
        'input[name="username"], input[name="login"], input[id*="user" i], input[id*="login" i], input[type="text"]',
      )
      .first();
    const passwordInput = page.locator('input[type="password"]').first();

    await usernameInput.fill(username);
    await passwordInput.fill(password);

    const submitButton = page.locator('span:has-text("LOG IN")').first();

    if ((await submitButton.count()) > 0) {
      await submitButton.click();
      return;
    }

    await passwordInput.press("Enter");
  }

  async goToInterfacePage(): Promise<void> {
    const page = this.getActivePage();
    const url = new URL(page.url());
    url.hash = "#monitor_interfaces";
    await page.goto(url.toString());
  }

  async scrollToInterface(name: string): Promise<void> {
    if (!name) {
      return;
    }

    const page = this.getActivePage();
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const target = page.getByText(new RegExp(escaped, "i")).first();
    await target.waitFor({ state: "attached" });
    await target.scrollIntoViewIfNeeded();
  }

  async scroll({
    x = 0,
    y = 500,
  }: { x?: number; y?: number } = {}): Promise<void> {
    const page = this.getActivePage();
    await page.mouse.wheel(x, y);
  }

  isClosed(): boolean {
    return !this.page || this.page.isClosed();
  }

  async isLoginPageVisible(): Promise<boolean> {
    if (this.isClosed()) {
      return false;
    }

    const page = this.getActivePage();
    try {
      return await page.locator('input[type="password"]').first().isVisible();
    } catch {
      return false;
    }
  }

  async waitForClose(): Promise<void> {
    if (this.isClosed()) {
      return;
    }

    const page = this.getActivePage();
    await new Promise<void>((resolve) => {
      page.once("close", () => resolve());
    });
  }
}
