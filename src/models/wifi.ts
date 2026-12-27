import Model, { type ModelProps } from "./base";

export interface WifiProps extends ModelProps {
  $name: string;
  ssid: string;
  password: string;
}

export default class Wifi extends Model {
  constructor(public override readonly props: WifiProps) {
    super(props);
  }
}
