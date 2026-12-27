export const PlaywrightDriver = {
  CHROME: "CHROME",
  FIREFOX: "FIREFOX",
  WEBKIT: "WEBKIT",
};
export type PlaywrightDriver =
  (typeof PlaywrightDriver)[keyof typeof PlaywrightDriver];
