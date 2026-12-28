export const DEFAULT_KEEP_ALIVE_INTERVAL_MS = 30_000;
export const DEFAULT_MONITOR_INTERVAL_MS = 5_000;
export const ALERT_COOLDOWN_MS = 60_000;

export const SESSION_PROMPT_PATTERN =
  /(still\s+active|session.*(expir|timeout|end|close)|inactiv|idle|keep\s+alive|stay\s+connected|toujours\s+actif|expiration)/i;

export const CONFIRM_BUTTON_PATTERN =
  /^\s*(yes|ok|continue|stay\s+connected|extend|keep\s+alive|confirm|oui|continuer)\s*$/i;

export const EXPLICIT_KEEP_ALIVE_BUTTON_PATTERN =
  /^\s*(stay\s+connected|keep\s+alive|extend\s+session|i['’]?m\s+still\s+here|continue\s+session)\s*$/i;

const BANDWIDTH_PATTERN =
  /^\s*(\d+(?:\.\d+)?)\s*(bps|b\/s|bit\/s|kbps|kb\/s|kbit\/s|mbps|mb\/s|mbit\/s|gbps|gb\/s|gbit\/s)\s*$/i;

const DURATION_PATTERN = /^\s*(\d+(?:\.\d+)?)\s*(ms|s|m|h)?\s*$/i;

const BANDWIDTH_MULTIPLIERS: Record<string, number> = {
  bps: 1,
  "b/s": 1,
  "bit/s": 1,
  kbps: 1_000,
  "kb/s": 1_000,
  "kbit/s": 1_000,
  mbps: 1_000_000,
  "mb/s": 1_000_000,
  "mbit/s": 1_000_000,
  gbps: 1_000_000_000,
  "gb/s": 1_000_000_000,
  "gbit/s": 1_000_000_000,
};

const DURATION_MULTIPLIERS: Record<string, number> = {
  ms: 1,
  s: 1_000,
  m: 60_000,
  h: 3_600_000,
};

export function parseBandwidthToBps(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }

  const match = BANDWIDTH_PATTERN.exec(trimmed);
  if (!match || !match[1] || !match[2]) {
    return null;
  }

  const value = Number.parseFloat(match[1]);
  const multiplier = BANDWIDTH_MULTIPLIERS[match[2].toLowerCase()];
  if (!Number.isFinite(value) || multiplier === undefined) {
    return null;
  }

  return value * multiplier;
}

export function parseDurationToMs(raw: string, fallbackMs: number): number {
  const trimmed = raw.trim();
  if (!trimmed) {
    return fallbackMs;
  }

  const match = DURATION_PATTERN.exec(trimmed);
  if (!match || !match[1]) {
    return fallbackMs;
  }

  const value = Number.parseFloat(match[1]);
  const unit = (match[2] ?? "ms").toLowerCase();
  const multiplier = DURATION_MULTIPLIERS[unit];
  if (!Number.isFinite(value) || value <= 0 || multiplier === undefined) {
    return fallbackMs;
  }

  return Math.round(value * multiplier);
}

export function formatBps(bps: number): string {
  if (bps >= 1_000_000_000) {
    return `${(bps / 1_000_000_000).toFixed(2)} Gbps`;
  }
  if (bps >= 1_000_000) {
    return `${(bps / 1_000_000).toFixed(2)} Mbps`;
  }
  if (bps >= 1_000) {
    return `${(bps / 1_000).toFixed(2)} Kbps`;
  }
  return `${Math.round(bps)} bps`;
}
