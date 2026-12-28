import Stormshield, { type StormshieldProps } from "../models/stormshield";
import { JsonRepository } from "./json-repository";

export class StormshieldRepository extends JsonRepository<
  Stormshield,
  StormshieldProps
> {
  constructor() {
    super({
      filePath: "./resources/stormshield-table.jsonc",
      mapRow: (raw: StormshieldProps) => new Stormshield(raw),
    });
  }

  findByUid(uid: string): Stormshield | null {
    return this.find({ uid });
  }
}
