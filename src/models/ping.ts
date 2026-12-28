import Model, { type ModelProps } from "./base";

export interface PingProps extends ModelProps {
  $name: string;
  destination: string;
}

export default class Ping extends Model {
  constructor(public override readonly props: PingProps) {
    super(props);
  }
}
