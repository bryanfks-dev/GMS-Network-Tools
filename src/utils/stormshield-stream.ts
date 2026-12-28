import { parseBandwidthToBps } from "./bandwidth";

export interface InterfaceUploadSample {
  readonly uploadBps: number;
  readonly rawText: string;
}

const UPLOAD_KEY_PATTERN =
  /^(out|outbound|upload|tx|sent|up|throughput_out|out_bps|tx_bps|bytes_out|out_bytes|bandwidth_out|egress|out_kbps|out_mbps|tx_kbps|tx_mbps)$/i;

const BYTE_UNIT_KEY_PATTERN = /byte/i;
const KBPS_UNIT_KEY_PATTERN = /kbps/i;
const MBPS_UNIT_KEY_PATTERN = /mbps/i;

export function extractUploadSpeedFromStreamChunk(
  chunk: string,
  interfaceName: string,
): InterfaceUploadSample | null {
  if (!chunk || !interfaceName) {
    return null;
  }

  const target = interfaceName.trim().toLowerCase();
  if (!target) {
    return null;
  }

  const lines = chunk.split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.replace(/^data:\s*/i, "").trim();
    if (!line.startsWith("{") && !line.startsWith("[")) {
      continue;
    }

    const parsed = safeJsonParse(line);
    if (parsed === null) {
      continue;
    }

    const sample = findUploadSampleInValue(parsed, target);
    if (sample) {
      return sample;
    }
  }

  return null;
}

function safeJsonParse(raw: string): unknown | null {
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

function findUploadSampleInValue(
  value: unknown,
  targetInterface: string,
): InterfaceUploadSample | null {
  if (Array.isArray(value)) {
    for (const item of value) {
      const sample = findUploadSampleInValue(item, targetInterface);
      if (sample) {
        return sample;
      }
    }
    return null;
  }

  if (!isRecord(value)) {
    return null;
  }

  if (recordMatchesInterface(value, targetInterface)) {
    const direct = extractUploadFromRecord(value);
    if (direct) {
      return direct;
    }
  }

  const namedChild = value[targetInterface];
  if (namedChild !== undefined) {
    const childSample = isRecord(namedChild)
      ? extractUploadFromRecord(namedChild)
      : null;
    if (childSample) {
      return childSample;
    }
  }

  for (const child of Object.values(value)) {
    const sample = findUploadSampleInValue(child, targetInterface);
    if (sample) {
      return sample;
    }
  }

  return null;
}

function recordMatchesInterface(
  record: Record<string, unknown>,
  targetInterface: string,
): boolean {
  for (const val of Object.values(record)) {
    if (typeof val === "string" && val.trim().toLowerCase() === targetInterface) {
      return true;
    }
  }
  return false;
}

function extractUploadFromRecord(
  record: Record<string, unknown>,
): InterfaceUploadSample | null {
  for (const [key, val] of Object.entries(record)) {
    if (!UPLOAD_KEY_PATTERN.test(key)) {
      continue;
    }

    const parsed = parseUploadFieldValue(key, val);
    if (parsed) {
      return parsed;
    }

    if (isRecord(val)) {
      const nested = extractNumericOrStringSample(key, val.value ?? val.rate ?? val.bps);
      if (nested) {
        return nested;
      }
    }
  }

  return null;
}

function parseUploadFieldValue(
  key: string,
  val: unknown,
): InterfaceUploadSample | null {
  return extractNumericOrStringSample(key, val);
}

function extractNumericOrStringSample(
  key: string,
  val: unknown,
): InterfaceUploadSample | null {
  if (typeof val === "string") {
    const bps = parseBandwidthToBps(val);
    if (bps !== null) {
      return { uploadBps: bps, rawText: val.trim() };
    }
    const num = Number.parseFloat(val);
    if (Number.isFinite(num) && num >= 0) {
      return { uploadBps: scaleByKeyUnit(key, num), rawText: val.trim() };
    }
    return null;
  }

  if (typeof val === "number" && Number.isFinite(val) && val >= 0) {
    return { uploadBps: scaleByKeyUnit(key, val), rawText: String(val) };
  }

  return null;
}

function scaleByKeyUnit(key: string, value: number): number {
  if (MBPS_UNIT_KEY_PATTERN.test(key)) {
    return value * 1_000_000;
  }
  if (KBPS_UNIT_KEY_PATTERN.test(key)) {
    return value * 1_000;
  }
  if (BYTE_UNIT_KEY_PATTERN.test(key)) {
    return value * 8;
  }
  return value;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
