import { PingGateway } from "../gateway/ping-gateway";
import { PingRepository } from "../repository/ping-repository";

export class PingService {
  constructor(
    private readonly pingRepository = new PingRepository(),
    private readonly pingGateway = new PingGateway(),
  ) {}

  async open(uid: string): Promise<void> {
    const ping = this.resolvePing(uid);
    await this.pingGateway.open({
      destination: ping.props.destination,
      name: ping.props.$name,
    });
  }

  private resolvePing(uid: string) {
    if (!uid) {
      throw new Error("Target uid is required.");
    }

    const ping = this.pingRepository.findByUid(uid);
    if (!ping) {
      throw new Error(`No Ping entry found for uid "${uid}".`);
    }

    return ping;
  }
}
