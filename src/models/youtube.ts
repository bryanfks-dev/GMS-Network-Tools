import Model, { type ModelProps } from "./base";

export interface YoutubeProps extends ModelProps {
  $name: string;
  channel: {
    url: string;
  };
}

export default class Youtube extends Model {
  constructor(public override readonly props: YoutubeProps) {
    super(props);
  }
}
