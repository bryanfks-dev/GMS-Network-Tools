const DURATION_PATTERN = /^\s*(\d+(?:\.\d+)?)\s*(ms|s|m|h)?\s*$/i;

const DURATION_MULTIPLIERS: Record<string, number> = {
  ms: 1,
  s: 1_000,
  m: 60_000,
  h: 3_600_000,
};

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
