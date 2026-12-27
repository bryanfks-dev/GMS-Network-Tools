export const CliCommand = {
  OPEN: "open",
  OPEN_SS: "open-ss",
  OPEN_YT: "open-yt",
  CONNECT_WIFI: "connect-wifi",
  LIST: "list",
  HELP: "help",
} as const;
export type CliCommand = (typeof CliCommand)[keyof typeof CliCommand];
