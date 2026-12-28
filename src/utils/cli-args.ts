export type CliOptionType = "boolean" | "string";

export interface CliOptionDefinition {
  readonly short?: string;
  readonly type: CliOptionType;
  readonly description?: string;
}

export type CliOptionsSchema = Record<string, CliOptionDefinition>;

export type ParsedCliOptions<TSchema extends CliOptionsSchema = CliOptionsSchema> =
  {
    [K in keyof TSchema]?: TSchema[K]["type"] extends "boolean"
      ? boolean
      : string;
  };

export interface ParsedCliInput<
  TSchema extends CliOptionsSchema = CliOptionsSchema,
> {
  readonly alias: string;
  readonly options: ParsedCliOptions<TSchema>;
}

function toCamelCase(flagName: string): string {
  return flagName.replace(/-([a-z])/g, (_, char: string) =>
    char.toUpperCase(),
  );
}

function resolveOptionKey(
  token: string,
  schema: CliOptionsSchema,
): string | null {
  if (token.startsWith("--")) {
    const rawName = token.slice(2);
    if (rawName in schema) {
      return rawName;
    }

    const camelName = toCamelCase(rawName);
    return camelName in schema ? camelName : null;
  }

  const shortName = token.slice(1);
  for (const [key, def] of Object.entries(schema)) {
    const normalizedShort = def.short?.replace(/^-/, "");
    if (normalizedShort === shortName) {
      return key;
    }
  }

  return null;
}

export function parseCliArgs<TSchema extends CliOptionsSchema>(
  rawArgs: readonly string[],
  schema: TSchema = {} as TSchema,
  commandName = "",
): ParsedCliInput<TSchema> {
  const positional: string[] = [];
  const options: Record<string, boolean | string> = {};
  const label = commandName ? ` for "${commandName}"` : "";

  for (let i = 0; i < rawArgs.length; i++) {
    const token = rawArgs[i];
    if (!token) {
      continue;
    }

    if (token === "--") {
      positional.push(...rawArgs.slice(i + 1));
      break;
    }

    if (!token.startsWith("-") || token === "-") {
      positional.push(token);
      continue;
    }

    const eqIndex = token.startsWith("--") ? token.indexOf("=") : -1;
    const flagPart = eqIndex >= 0 ? token.slice(0, eqIndex) : token;
    const inlineValue = eqIndex >= 0 ? token.slice(eqIndex + 1) : undefined;

    const key = resolveOptionKey(flagPart, schema);
    if (!key) {
      throw new Error(`Unknown option${label}: ${flagPart}`);
    }

    const def = schema[key];
    if (!def) {
      continue;
    }

    if (def.type === "boolean") {
      options[key] = inlineValue !== undefined ? inlineValue !== "false" : true;
      continue;
    }

    if (inlineValue !== undefined) {
      options[key] = inlineValue;
      continue;
    }

    const nextValue = rawArgs[i + 1];
    if (!nextValue || nextValue.startsWith("-")) {
      throw new Error(`Missing value for option "${flagPart}"${label}.`);
    }

    options[key] = nextValue;
    i++;
  }

  return {
    alias: positional.join(" ").trim(),
    options: options as ParsedCliOptions<TSchema>,
  };
}
