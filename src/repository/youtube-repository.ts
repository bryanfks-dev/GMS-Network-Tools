import Youtube, { type YoutubeProps } from "../models/youtube";
import { JsonRepository } from "./json-repository";

export class YoutubeRepository extends JsonRepository<Youtube, YoutubeProps> {
  constructor() {
    super({
      filePath: "./resources/youtube-table.jsonc",
      mapRow: (raw: YoutubeProps) => new Youtube(raw),
    });
  }

  findByUid(uid: string): Youtube | null {
    return this.find({ uid });
  }
}
