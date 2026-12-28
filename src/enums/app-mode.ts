export const AppMode = {
  WATCH: "watch",
  ALERT: "alert",
} as const;
export type AppMode = (typeof AppMode)[keyof typeof AppMode];
