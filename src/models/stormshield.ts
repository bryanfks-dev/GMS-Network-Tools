import type { ModelProps } from "./base";
import Model from "./base";

export interface StormshieldProps extends ModelProps {
  uid: string;
  $name: string;
  ip: string;
  username: string;
  password: string;
  mainISP?: string;
}

export default class Stormshield extends Model {
  constructor(public override readonly props: StormshieldProps) {
    super(props);
  }
}
