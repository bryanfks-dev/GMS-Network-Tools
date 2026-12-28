export const DEFAULT_KEEP_ALIVE_INTERVAL_MS = 30_000;
export const DEFAULT_MONITOR_INTERVAL_MS = 5_000;
export const ALERT_COOLDOWN_MS = 60_000;

export const SESSION_PROMPT_PATTERN =
  /(still\s+active|session.*(expir|timeout|end|close)|inactiv|idle|keep\s+alive|stay\s+connected|toujours\s+actif|expiration)/i;

export const CONFIRM_BUTTON_PATTERN =
  /^\s*(yes|ok|continue|stay\s+connected|extend|keep\s+alive|confirm|oui|continuer)\s*$/i;

export const EXPLICIT_KEEP_ALIVE_BUTTON_PATTERN =
  /^\s*(stay\s+connected|keep\s+alive|extend\s+session|i['’]?m\s+still\s+here|continue\s+session)\s*$/i;
