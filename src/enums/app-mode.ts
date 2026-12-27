export const AppMode = {
  WATCH: "watch",
  ALERT: "alert",
};
export type AppMode = (typeof AppMode)[keyof typeof AppMode];
