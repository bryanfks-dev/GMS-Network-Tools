import { $ } from "bun";

const DESTINATION_PATTERN = /^[a-zA-Z0-9.:_-]+$/;

const LINUX_TERMINAL_BUILDERS: Array<{
  bin: string;
  args: (destination: string) => string[];
}> = [
  { bin: "x-terminal-emulator", args: (d) => ["-e", "ping", d] },
  { bin: "gnome-terminal", args: (d) => ["--", "ping", d] },
  { bin: "konsole", args: (d) => ["-e", "ping", d] },
  { bin: "xfce4-terminal", args: (d) => ["-e", `ping ${d}`] },
  { bin: "xterm", args: (d) => ["-e", "ping", d] },
];

export class PingGateway {
  async open({
    destination,
    name,
    focus = true,
  }: {
    destination: string;
    name?: string;
    focus?: boolean;
  }): Promise<void> {
    if (!destination) {
      throw new Error("Destination is required to open ping window.");
    }
    if (!DESTINATION_PATTERN.test(destination)) {
      throw new Error(`Invalid ping destination: "${destination}".`);
    }

    switch (process.platform) {
      case "darwin": {
        const script = `tell application "Terminal" to do script "ping ${destination}"`;
        const secondaryScript = focus
          ? 'tell application "Terminal" to activate'
          : 'tell application "Terminal" to set miniaturized of front window to true';
        await $`osascript -e ${script} -e ${secondaryScript}`;
        return;
      }
      case "win32": {
        const title = name ? `Ping - ${name}` : `Ping - ${destination}`;
        const args = focus
          ? ["cmd", "/c", "start", title, "ping", "-t", destination]
          : ["cmd", "/c", "start", "/min", title, "ping", "-t", destination];
        const proc = Bun.spawn(args, {
          stdout: "inherit",
          stderr: "inherit",
        });
        await proc.exited;
        return;
      }
      case "linux": {
        const terminal = LINUX_TERMINAL_BUILDERS.find((entry) =>
          Boolean(Bun.which(entry.bin)),
        );
        if (!terminal) {
          throw new Error(
            "No supported terminal emulator found (tried x-terminal-emulator, gnome-terminal, konsole, xfce4-terminal, xterm).",
          );
        }

        const proc = Bun.spawn([terminal.bin, ...terminal.args(destination)], {
          stdin: "ignore",
          stdout: "ignore",
          stderr: "ignore",
        });
        proc.unref();
        return;
      }
      default:
        throw new Error(`Unsupported platform: ${process.platform}`);
    }
  }
}
