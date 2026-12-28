# GMS Network Tools

CLI toolkit for automating GMS network monitoring workflows across Stormshield firewall dashboards, YouTube livestreams, and site Wi-Fi connections.

Built with [Bun](https://bun.sh), TypeScript, and [Playwright](https://playwright.dev).

## Features

- **Side-by-side monitoring (`open`)** — Opens a site's Stormshield interface monitor (left 70% of the screen) and YouTube livestream tab (right 30%) concurrently in separate browser windows.
- **Automated Stormshield login (`open-ss`)** — Launches the appliance web UI (ignoring self-signed HTTPS certificate errors), signs in automatically, navigates to `#monitor_interfaces`, and scrolls directly to the configured `mainISP` interface.
- **YouTube livestream launcher (`open-yt`)** — Opens the configured YouTube channel and navigates straight to its **Live** tab.
- **Cross-platform Wi-Fi switching (`connect-wifi`)** — Forgets any stale saved profile for the target SSID and connects cleanly using `networksetup` (macOS), `nmcli` (Linux), or `netsh` (Windows).
- **Target directory (`list`)** — Displays all configured site aliases (`uid`), names, and Stormshield endpoints in a table.
- **Automatic browser provisioning** — Automatically runs `bunx playwright install` if the configured Playwright browser binary is not installed yet.

## Prerequisites

- [Bun](https://bun.sh) (provides the TypeScript runtime and native JSONC loading)
- Platform Wi-Fi CLI (only required for `connect-wifi`):
  - **macOS**: `networksetup`
  - **Linux**: `nmcli` (NetworkManager)
  - **Windows**: `netsh`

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
| `PLAYWRIGHT_DRIVER` | Browser engine used by Playwright | `CHROME`, `FIREFOX`, or `WEBKIT` |
| `MODE` | Application mode | `ALERT` or `WATCH` |
| `STORMSHIELD_TIMEOUT` | Timeout duration for Stormshield operations | `5s` |
| `STORMSHIELD_MIN_THRESHOLD` | Minimum bandwidth threshold | `14Mbps` |
| `DARWIN_NETWORK_INTERFACE` | Wi-Fi network interface name (**required on macOS** for `connect-wifi`) | `en0` |

> **Note:** Full window tiling for the `open` command uses Chrome DevTools Protocol (CDP) bounds when `PLAYWRIGHT_DRIVER=CHROME`. On `FIREFOX` and `WEBKIT`, window dimensions are applied via viewport sizing.

### 2. Site Resource Tables

Site credentials and targets live in local JSONC files under `resources/` (gitignored so secrets are never committed). Create them from the provided examples:

```bash
cp resources/stormshield-table.example.jsonc resources/stormshield-table.jsonc
cp resources/youtube-table.example.jsonc resources/youtube-table.jsonc
cp resources/wifi-table.example.jsonc resources/wifi-table.jsonc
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
      "mainISP": "isp-1" // Optional: interface label to scroll into view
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
bun run main <command> [alias]
```

### Commands

| Command | Description |
| --- | --- |
| `open <alias>` | Open Stormshield, YouTube, and a hidden ping window by alias |
| `open-ss <alias> [-k\|--keep-alive]` | Open and log in to a Stormshield dashboard by alias (`-k` / `--keep-alive` keeps the session open and re-authenticates if logged out) |
| `open-yt <alias>` | Open a site's YouTube livestream tab by alias |
| `open-ping <alias>` | Open a terminal window pinging the configured destination by alias |
| `connect-wifi <alias>` | Forget any saved profile and connect to the site's Wi-Fi |
| `list` | List available targets from `resources/stormshield-table.jsonc` |
| `help` | Show CLI usage information (also `-h` / `--help`) |

### Examples

```bash
# List all configured sites
bun run main list

# Open Stormshield + YouTube + hidden Ping window for "site-a"
bun run main open site-a

# Open only Stormshield, YouTube, or a Ping window
bun run main open-ss site-a
bun run main open-ss site-a --keep-alive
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

- `src/index.ts` — CLI entrypoint; parses arguments, wires the DI container, and dispatches commands.
- `src/commands/` — CLI command definitions and usage help.
- `src/service/` — Application services orchestrating repositories and gateways (`StormshieldService`, `YoutubeService`, `WifiService`).
- `src/repository/` — JSONC data loaders (`JsonRepository` and resource-specific repositories).
- `src/gateway/` — External/system integrations (`PlaywrightGateway`, `StormShieldGateway`, `YoutubeGateway`, `WifiGateway`).
- `src/models/` — Domain models (`Model`, `Stormshield`, `Youtube`, `Wifi`).
- `src/config/`, `src/constants/`, `src/enums/`, `src/types/` — Configuration, registries, tree-shakeable const enums, and type definitions.

## Development

```bash
# Type-check the project
bun run typecheck

# Format code
bun fmt
```
