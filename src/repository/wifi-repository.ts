import Wifi, { type WifiProps } from "../models/wifi";
import { JsonRepository } from "./json-repository";

export class WifiRepository extends JsonRepository<Wifi, WifiProps> {
  constructor() {
    super({
      filePath: "./resources/wifi-table.jsonc",
      mapRow: (raw: WifiProps) => new Wifi(raw),
    });
  }

  findByUid(uid: string): Wifi | null {
    return this.find({ uid });
  }
}
