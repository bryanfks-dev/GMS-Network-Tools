# GMS Network Tools

CLI toolkit for automating GMS network monitoring workflows across Stormshield firewall dashboards, YouTube livestreams, ping monitors, and site Wi-Fi connections.

Built with [Bun](https://bun.sh), TypeScript, and [Playwright](https://playwright.dev).

## Features

- **Side-by-side monitoring (`open`)** — Concurrently opens a site's Stormshield interface monitor (left 70% of the screen), YouTube livestream tab (right 30%), and an unfocused/minimized ping window.
- **Automated Stormshield login (`open-ss`)** — Launches the appliance web UI (ignoring self-signed HTTPS certificate errors), signs in automatically, navigates to `#monitor_interfaces`, and scrolls directly to the configured `mainISP` interface.
- **Session keep-alive (`-k`, `--keep-alive`)** — Polls the Stormshield session every 30s to dismiss inactivity prompts, simulate user activity, and re-authenticate automatically if the session expires.
- **Upload bandwidth monitoring & alerts (`MODE=WATCH`)** — Intercepts Stormshield interface stream data (WebSocket, `fetch`, `EventSource`, and `XMLHttpRequest`) and triggers terminal and OS notifications (with a 60s cooldown) when upload speed for `mainISP` drops to or below `STORMSHIELD_MIN_THRESHOLD`.
- **YouTube livestream launcher (`open-yt`)** — Opens the configured YouTube channel and navigates straight to its **Live** tab.
- **Continuous ping window (`open-ping`)** — Opens a cross-platform terminal window continuously pinging the configured destination.
- **Cross-platform Wi-Fi switching (`connect-wifi`)** — Forgets any stale saved profile for the target SSID and connects cleanly using `networksetup` (macOS), `nmcli` (Linux), or `netsh` (Windows).
- **Target directory (`list`)** — Displays all configured site aliases (`uid`), names, and Stormshield endpoints in a table.
- **Automatic browser provisioning** — Automatically runs `bunx playwright install` if the configured Playwright browser binary is not installed yet.

## Prerequisites

- [Bun](https://bun.sh) (provides the TypeScript runtime and native JSONC loading)
- Platform Wi-Fi CLI (only required for `connect-wifi`):
  - **macOS**: `networksetup`
  - **Linux**: `nmcli` (NetworkManager)
  - **Windows**: `netsh`
- Platform terminal emulator (required for `open-ping` and `open`):
  - **macOS**: `Terminal.app` (`osascript`)
  - **Linux**: `x-terminal-emulator`, `gnome-terminal`, `konsole`, `xfce4-terminal`, or `xterm`
  - **Windows**: `cmd`
- Optional OS notifications for `MODE=WATCH` on Linux: `notify-send` (macOS uses `osascript`; Windows uses PowerShell).

## Installation

```bash
bun install
```

## Configuration

### 1. Environment Variables

Copy `.env.example` to `.env` and fill in your local values:

```bash
cp .env.example .env
```

| Variable | Description | Values / Example |
| --- | --- | --- |
| `MODE` | Application mode (`WATCH` enables upload threshold monitoring & alerts) | `ALERT` or `WATCH` |
| `PLAYWRIGHT_DRIVER` | Browser engine used by Playwright | `CHROME`, `FIREFOX`, or `WEBKIT` |
| `STORMSHIELD_MIN_THRESHOLD` | Minimum upload bandwidth threshold for `WATCH` mode (supports `bps`, `kbps`, `mbps`, `gbps`, etc.) | `14Mbps` |
| `DARWIN_NETWORK_INTERFACE` | Wi-Fi network interface name (**required on macOS** for `connect-wifi`) | `en0` |

> **Note:** Full window tiling for the `open` command uses Chrome DevTools Protocol (CDP) bounds when `PLAYWRIGHT_DRIVER=CHROME`. On `FIREFOX` and `WEBKIT`, window dimensions are applied via viewport sizing.

### 2. Site Resource Tables

Site credentials and targets live in local JSONC files under `resources/` (gitignored so secrets are never committed). Create them from the provided examples:

```bash
cp resources/stormshield-table.example.jsonc resources/stormshield-table.jsonc
cp resources/youtube-table.example.jsonc resources/youtube-table.jsonc
cp resources/wifi-table.example.jsonc resources/wifi-table.jsonc
cp resources/ping.example.jsonc resources/ping.jsonc
```

Each entry is matched by its `uid` (case-insensitive alias):

- **`resources/stormshield-table.jsonc`**
  ```jsonc
  [
    {
      "uid": "site-a",
      "$name": "Site A",
      "ip": "https://10.0.0.1",
      "username": "admin",
      "password": "your-password",
      "mainISP": "isp-1" // Optional: interface label to scroll into view and monitor
    }
  ]
  ```
- **`resources/youtube-table.jsonc`**
  ```jsonc
  [
    {
      "uid": "site-a",
      "$name": "Site A",
      "channel": {
        "url": "https://www.youtube.com/@YourChannel"
      }
    }
  ]
  ```
- **`resources/wifi-table.jsonc`**
  ```jsonc
  [
    {
      "uid": "site-a",
      "$name": "Site A",
      "ssid": "Your-WiFi-SSID",
      "password": "your-wifi-password"
    }
  ]
  ```
- **`resources/ping.jsonc`**
  ```jsonc
  [
    {
      "uid": "site-a",
      "$name": "Site A",
      "destination": "8.8.8.8"
    }
  ]
  ```

## Usage

Run commands with `bun run main` (or `bun run src/index.ts`):

```bash
bun run main <command> [alias] [options]
```

### Commands

| Command | Description |
| --- | --- |
| `open <alias> [-k\|--keep-alive]` | Open Stormshield, YouTube, and a hidden/minimized ping window by alias |
| `open-ss <alias> [-k\|--keep-alive]` | Open and log in to Stormshield by alias |
| `open-yt <alias>` | Open YouTube livestream tab by alias |
| `open-ping <alias>` | Open a terminal window pinging the configured destination by alias |
| `connect-wifi <alias>` | Forget any saved profile and connect to the site's Wi-Fi |
| `list` | List available targets from `resources/stormshield-table.jsonc` |
| `help` | Show CLI usage information (also `-h` / `--help`) |

### Options

| Option | Description |
| --- | --- |
| `-k`, `--keep-alive` | Keep the Stormshield session alive (supported by `open` and `open-ss`) |

### Examples

```bash
# List all configured sites
bun run main list

# Open Stormshield + YouTube side by side + ping window for "site-a"
bun run main open site-a

# Open with Stormshield session keep-alive enabled
bun run main open site-a --keep-alive

# Open only Stormshield, YouTube, or a Ping window
bun run main open-ss site-a -k
bun run main open-yt site-a
bun run main open-ping site-a

# Switch Wi-Fi to "site-a"
bun run main connect-wifi site-a
```

## Architecture

The codebase follows a strict unidirectional layered architecture wired through a lightweight DI container (`src/di/`):

```text
src/index.ts  ──▶  src/commands/  ──▶  src/service/  ──▶  src/repository/ | src/gateway/
```

- `src/index.ts` — CLI entrypoint; parses arguments/flags, wires the DI container, and dispatches commands.
- `src/commands/` — CLI command definitions and usage help.
- `src/di/` — Dependency injection container, tokens, and app wiring (`Container`, `TOKENS`, `createAppContainer`).
- `src/service/` — Application services orchestrating repositories and gateways (`StormshieldService`, `YoutubeService`, `WifiService`, `PingService`).
- `src/repository/` — JSONC data loaders (`JsonRepository`, `StormshieldRepository`, `YoutubeRepository`, `WifiRepository`, `PingRepository`).
- `src/gateway/` — External/system integrations (`PlaywrightGateway`, `StormShieldGateway`, `YoutubeGateway`, `WifiGateway`, `PingGateway`, `AlertGateway`).
- `src/models/` — Domain models (`Model`, `Stormshield`, `Youtube`, `Wifi`, `Ping`).
- `src/utils/` — Bandwidth parsing/formatting (`bandwidth.ts`) and Stormshield stream parsing (`stormshield-stream.ts`).
- `src/config/`, `src/constants/`, `src/enums/`, `src/types/` — Configuration, registries, tree-shakeable const enums, and type definitions.

## Development

```bash
# Type-check the project
bun run typecheck

# Format code
bun fmt
```
