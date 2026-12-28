const BANDWIDTH_PATTERN =
  /^\s*(\d+(?:\.\d+)?)\s*(bps|b\/s|bit\/s|kbps|kb\/s|kbit\/s|mbps|mb\/s|mbit\/s|gbps|gb\/s|gbit\/s)\s*$/i;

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
