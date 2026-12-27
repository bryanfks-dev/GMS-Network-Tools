export interface ModelProps {
  uid: string;
}

export default abstract class Model {
  constructor(public readonly props: ModelProps) {}
}
