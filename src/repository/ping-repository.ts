import Ping, { type PingProps } from "../models/ping";
import { JsonRepository } from "./json-repository";

export class PingRepository extends JsonRepository<Ping, PingProps> {
  constructor() {
    super({
      filePath: "./resources/ping.jsonc",
      mapRow: (raw: PingProps) => new Ping(raw),
    });
  }

  findByUid(uid: string): Ping | null {
    return this.find({ uid });
  }
}
