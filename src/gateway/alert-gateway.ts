import { $ } from "bun";

export interface AlertPayload {
  readonly title: string;
  readonly message: string;
}

export class AlertGateway {
  async notify({ title, message }: AlertPayload): Promise<void> {
    if (!title || !message) {
      return;
    }

    console.warn(`[ALERT] ${title}: ${message}`);
    process.stdout.write("\x07");

    await this.sendSystemNotification({ title, message });
  }

  private async sendSystemNotification({
    title,
    message,
  }: AlertPayload): Promise<void> {
    try {
      switch (process.platform) {
        case "darwin": {
          const safeTitle = this.escapeAppleScript(title);
          const safeMessage = this.escapeAppleScript(message);
          const script = `display notification "${safeMessage}" with title "${safeTitle}" sound name "Sosumi"`;
          await $`osascript -e ${script}`.quiet();
          return;
        }
        case "linux": {
          if (!Bun.which("notify-send")) {
            return;
          }
          await $`notify-send --urgency=critical ${title} ${message}`.quiet();
          return;
        }
        case "win32": {
          const proc = Bun.spawn(
            [
              "powershell",
              "-NoProfile",
              "-Command",
              "[System.Media.SystemSounds]::Exclamation.Play()",
            ],
            {
              stdin: "ignore",
              stdout: "ignore",
              stderr: "ignore",
            },
          );
          await proc.exited;
          return;
        }
        default: {
          return;
        }
      }
    } catch {
      // Best-effort OS notification; terminal alert was already emitted.
    }
  }

  private escapeAppleScript(value: string): string {
    return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  }
}
