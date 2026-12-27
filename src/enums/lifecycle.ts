export const Lifecycle = {
  SINGLETON: "singleton",
  TRANSIENT: "transient",
} as const;
export type Lifecycle = (typeof Lifecycle)[keyof typeof Lifecycle];
