import config from "../config";
import { YoutubeGateway } from "../gateway/youtube-gateway";
import { YoutubeRepository } from "../repository/youtube-repository";

export class YoutubeService {
  constructor(
    private readonly youtubeRepository = new YoutubeRepository(),
    private readonly youtubeGateway = new YoutubeGateway(),
  ) {}

  async open(uid: string, opts?: { windowLayout?: WindowLayout }) {
    const youtube = this.resolveYoutube(uid);

    await this.youtubeGateway.open({
      url: youtube.props.channel.url,
      driver: config.Playwright.Driver,
      windowLayout: opts?.windowLayout,
    });
    await this.youtubeGateway.openLivestreamTab();

    await this.youtubeGateway.bringToFront();
  }

  async close() {
    await this.youtubeGateway.close();
  }

  private resolveYoutube(uid: string) {
    if (!uid) {
      throw new Error("Target uid is required.");
    }

    const youtube = this.youtubeRepository.findByUid(uid);
    if (!youtube) {
      throw new Error(`No YouTube entry found for uid "${uid}".`);
    }

    return youtube;
  }
}
