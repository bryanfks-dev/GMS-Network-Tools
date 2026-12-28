import path from "node:path";
import type Model from "../models/base";

export class JsonRepository<T extends Model, TRaw = unknown> {
  readonly data: Array<T>;

  constructor({
    filePath,
    mapRow,
  }: {
    filePath: string;
    mapRow?: (raw: TRaw) => T;
  }) {
    const resolvedPath = path.resolve(process.cwd(), filePath);
    const rawRows = require(resolvedPath) as Array<TRaw>;
    this.data = mapRow ? rawRows.map(mapRow) : (rawRows as unknown as Array<T>);
  }

  find({ uid }: { uid: string }): T | null {
    const target = uid.trim().toLowerCase();
    return (
      this.data.find((val) => val.props.uid.trim().toLowerCase() === target) ??
      null
    );
  }

  findAll(): Array<T> {
    return this.data;
  }

  findBy(opts: Partial<Record<keyof T, unknown>>): Array<T> {
    const results: Array<T> = [];
    for (const data of this.data) {
      const identical = (Object.keys(opts) as Array<keyof T>).every((key) => {
        if (opts[key] === undefined) {
          return true;
        }
        return data[key] === opts[key];
      });
      if (identical) {
        results.push(data);
      }
    }

    return results;
  }
}
