import type { Page } from "playwright";
import {
  CONFIRM_BUTTON_PATTERN,
  DEFAULT_KEEP_ALIVE_INTERVAL_MS,
  DEFAULT_MONITOR_INTERVAL_MS,
  EXPLICIT_KEEP_ALIVE_BUTTON_PATTERN,
  SESSION_PROMPT_PATTERN,
} from "../constants/stormshield";
import type { PlaywrightDriver } from "../enums/playwright-driver";
import { parseBandwidthToBps } from "../utils/bandwidth";
import { PlaywrightGateway } from "./playwright-gateway";

export interface InterfaceUploadSample {
  readonly uploadBps: number;
  readonly rawText: string;
}

export class StormShieldGateway extends PlaywrightGateway {
  private keepAliveTimer: ReturnType<typeof setInterval> | null = null;
  private isKeepAliveTickRunning = false;
  private keepAliveCursorOffset = 1;
  private monitorTimer: ReturnType<typeof setInterval> | null = null;
  private isMonitorTickRunning = false;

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

  override async close(): Promise<void> {
    this.stopKeepAlive();
    this.stopUploadMonitor();
    await super.close();
  }

  startKeepAlive({
    intervalMs = DEFAULT_KEEP_ALIVE_INTERVAL_MS,
    onSessionExpired,
  }: {
    intervalMs?: number;
    onSessionExpired?: () => Promise<void>;
  } = {}): void {
    this.stopKeepAlive();

    const page = this.getActivePage();
    page.once("close", () => {
      this.stopKeepAlive();
    });

    this.keepAliveTimer = setInterval(() => {
      void this.runKeepAliveTick(onSessionExpired);
    }, intervalMs);
  }

  stopKeepAlive(): void {
    if (!this.keepAliveTimer) {
      return;
    }

    clearInterval(this.keepAliveTimer);
    this.keepAliveTimer = null;
    this.isKeepAliveTickRunning = false;
  }

  startUploadMonitor({
    interfaceName,
    intervalMs = DEFAULT_MONITOR_INTERVAL_MS,
    onSample,
  }: {
    interfaceName: string;
    intervalMs?: number;
    onSample: (sample: InterfaceUploadSample) => Promise<void> | void;
  }): void {
    if (!interfaceName) {
      return;
    }

    this.stopUploadMonitor();

    const page = this.getActivePage();
    page.once("close", () => {
      this.stopUploadMonitor();
    });

    this.monitorTimer = setInterval(() => {
      void this.runMonitorTick(interfaceName, onSample);
    }, intervalMs);
  }

  stopUploadMonitor(): void {
    if (!this.monitorTimer) {
      return;
    }

    clearInterval(this.monitorTimer);
    this.monitorTimer = null;
    this.isMonitorTickRunning = false;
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

  async isLoginPageVisible(): Promise<boolean> {
    if (!this.page || this.page.isClosed()) {
      return false;
    }

    const passwordInput = this.page.locator('input[type="password"]').first();
    return await passwordInput.isVisible().catch(() => false);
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

  private async runKeepAliveTick(
    onSessionExpired?: () => Promise<void>,
  ): Promise<void> {
    if (this.isKeepAliveTickRunning) {
      return;
    }
    if (!this.page || this.page.isClosed()) {
      this.stopKeepAlive();
      return;
    }

    this.isKeepAliveTickRunning = true;
    try {
      if (await this.isLoginPageVisible()) {
        if (onSessionExpired) {
          await onSessionExpired();
        }
        return;
      }

      const dismissed = await this.dismissInactivityPrompt();
      if (dismissed) {
        return;
      }

      await this.simulateUserActivity();
    } catch (error: unknown) {
      if (this.isPageClosedError(error)) {
        this.stopKeepAlive();
        return;
      }
      const message = error instanceof Error ? error.message : String(error);
      console.warn(`Stormshield keep-alive warning: ${message}`);
    } finally {
      this.isKeepAliveTickRunning = false;
    }
  }

  private async dismissInactivityPrompt(): Promise<boolean> {
    if (!this.page || this.page.isClosed()) {
      return false;
    }

    const dialogLocator = this.page.locator(
      '[role="dialog"], .x-window, .x-message-box, .modal, .ui-dialog',
    );
    const dialogCount = await dialogLocator.count();
    for (let i = 0; i < dialogCount; i++) {
      const dialog = dialogLocator.nth(i);
      const visible = await dialog.isVisible().catch(() => false);
      if (!visible) {
        continue;
      }

      const text = (await dialog.innerText().catch(() => "")).trim();
      if (!SESSION_PROMPT_PATTERN.test(text)) {
        continue;
      }

      const confirmButton = dialog
        .locator(
          'button, [role="button"], .x-btn, input[type="button"], input[type="submit"], a, span',
        )
        .filter({ hasText: CONFIRM_BUTTON_PATTERN })
        .first();
      const buttonVisible = await confirmButton.isVisible().catch(() => false);
      if (!buttonVisible) {
        continue;
      }

      await confirmButton.click();
      return true;
    }

    const explicitButton = this.page
      .locator('button, [role="button"], .x-btn, a')
      .filter({ hasText: EXPLICIT_KEEP_ALIVE_BUTTON_PATTERN })
      .first();
    const explicitVisible = await explicitButton.isVisible().catch(() => false);
    if (!explicitVisible) {
      return false;
    }

    await explicitButton.click();
    return true;
  }

  private async simulateUserActivity(): Promise<void> {
    if (!this.page || this.page.isClosed()) {
      return;
    }

    this.keepAliveCursorOffset = this.keepAliveCursorOffset === 1 ? 2 : 1;
    await this.page.mouse.move(
      this.keepAliveCursorOffset,
      this.keepAliveCursorOffset,
    );

    await this.page.evaluate(`(() => {
      const target = document.body ?? document;
      target.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, cancelable: true, key: "Shift" }));
      fetch(window.location.pathname, {
        method: "HEAD",
        credentials: "same-origin",
        cache: "no-store",
      }).catch(() => {});
    })()`);
  }

  async getInterfaceUploadSpeed(
    interfaceName: string,
  ): Promise<InterfaceUploadSample | null> {
    if (!interfaceName || !this.page || this.page.isClosed()) {
      return null;
    }

    const rawText = await this.page.evaluate<string | null>(`(() => {
      const targetName = ${JSON.stringify(interfaceName)}.trim().toLowerCase();
      if (!targetName) {
        return null;
      }

      const speedRegex = /(\\d+(?:\\.\\d+)?)\\s*(?:bps|b\\/s|bit\\/s|[kmg](?:bps|b\\/s|bit\\/s))/i;
      const speedGlobalRegex = /(\\d+(?:\\.\\d+)?)\\s*(?:bps|b\\/s|bit\\/s|[kmg](?:bps|b\\/s|bit\\/s))/gi;
      const uploadLabelRegex = /(?:\\b(?:out|outgoing|upload|tx|sent|up|sortant|emission)\\b|[↑▲])/i;

      const allElements = Array.from(document.querySelectorAll("*"));
      const matchEl =
        allElements.find((el) => {
          if (el.children.length > 0) {
            return false;
          }
          return (el.textContent || "").trim().toLowerCase() === targetName;
        }) ||
        allElements.find((el) => {
          if (el.children.length > 0) {
            return false;
          }
          return (el.textContent || "").trim().toLowerCase().includes(targetName);
        });

      if (!matchEl) {
        return null;
      }

      const row =
        matchEl.closest("tr, [role='row'], .x-grid-row, .x-grid-item") ||
        (() => {
          let current = matchEl.parentElement;
          while (current && current !== document.body) {
            if (speedRegex.test(current.innerText || "")) {
              return current;
            }
            current = current.parentElement;
          }
          return null;
        })();

      if (!row) {
        return null;
      }

      const table = row.closest("table, [role='grid'], .x-grid");
      if (table) {
        const headers = Array.from(
          table.querySelectorAll("thead th, [role='columnheader'], .x-column-header"),
        );
        const uploadHeaderIndex = headers.findIndex((header) =>
          uploadLabelRegex.test((header.textContent || "").trim()),
        );
        if (uploadHeaderIndex >= 0) {
          const cells = Array.from(
            row.querySelectorAll("td, [role='gridcell'], .x-grid-cell"),
          );
          const targetCell = cells[uploadHeaderIndex];
          if (targetCell) {
            const cellMatch = speedRegex.exec(targetCell.innerText || "");
            if (cellMatch) {
              return cellMatch[0];
            }
          }
        }
      }

      const labeledElement = Array.from(row.querySelectorAll("*")).find((el) => {
        const text = (el.innerText || "").trim();
        return uploadLabelRegex.test(text) && speedRegex.test(text);
      });
      if (labeledElement) {
        const labeledMatch = speedRegex.exec(labeledElement.innerText || "");
        if (labeledMatch) {
          return labeledMatch[0];
        }
      }

      const matches = (row.innerText || "").match(speedGlobalRegex);
      if (!matches || matches.length === 0) {
        return null;
      }
      if (matches.length >= 2) {
        return matches[1] || null;
      }
      return matches[0] || null;
    })()`);

    if (!rawText) {
      return null;
    }

    const uploadBps = parseBandwidthToBps(rawText);
    if (uploadBps === null) {
      return null;
    }

    return { uploadBps, rawText };
  }

  private async runMonitorTick(
    interfaceName: string,
    onSample: (sample: InterfaceUploadSample) => Promise<void> | void,
  ): Promise<void> {
    if (this.isMonitorTickRunning) {
      return;
    }
    if (!this.page || this.page.isClosed()) {
      this.stopUploadMonitor();
      return;
    }

    this.isMonitorTickRunning = true;
    try {
      if (await this.isLoginPageVisible()) {
        return;
      }

      const sample = await this.getInterfaceUploadSpeed(interfaceName);
      if (!sample) {
        return;
      }

      await onSample(sample);
    } catch (error: unknown) {
      if (this.isPageClosedError(error)) {
        this.stopUploadMonitor();
        return;
      }
      const message = error instanceof Error ? error.message : String(error);
      console.warn(`Stormshield upload monitor warning: ${message}`);
    } finally {
      this.isMonitorTickRunning = false;
    }
  }

  private isPageClosedError(error: unknown): boolean {
    const message = error instanceof Error ? error.message : String(error);
    return (
      message.includes("Target page, context or browser has been closed") ||
      message.includes("Browser has been closed")
    );
  }
}
