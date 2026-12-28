---
trigger: always_on
description: Enforce code style rules including guard clauses and tree-shakeable enum patterns.
---

# Code Style Rules

## Guard Clauses

Always use guard clauses (early returns, throws, or `continue`) to handle invalid inputs, edge cases, and preconditions at the top of a function or loop instead of nesting the main logic inside `if`/`else` blocks.

1. **Check preconditions first**: Validate arguments and state at the beginning of the function and return or throw immediately on failure.
2. **Avoid unnecessary `else` after return/throw**: Once a guard branch returns or throws, put the remaining logic at the top level of the function.
3. **Keep nesting shallow**: Invert conditions when doing so eliminates an indentation level.
4. **Loop early exits**: Inside loops, prefer `if (!valid) { continue; }` (with braces on its own lines) over wrapping the loop body in `if (valid) { ... }`.

```ts
// Prefer
function processUser(user?: User) {
  if (!user) {
    return;
  }
  if (!user.isActive) {
    throw new Error("Inactive user");
  }

  // Happy path at top indentation level
  save(user);
}

// Avoid
function processUser(user?: User) {
  if (user) {
    if (user.isActive) {
      save(user);
    } else {
      throw new Error("Inactive user");
    }
  }
}
```

## Always Use Braces

Never write single-line control flow statements (`if`, `else`, `for`, `while`, `do`) without curly braces `{}`. Always wrap the body in `{}` on separate lines, even for single-statement guard clauses or early exits.

```ts
// Prefer
if (!user) {
  return;
}

for (const item of items) {
  if (!item.isValid) {
    continue;
  }
  process(item);
}

// Avoid
if (!user) return;
if (!user) { return; }

for (const item of items) if (!item.isValid) continue;
```

## Tree-Shakeable Enums

Never use TypeScript `enum`. Always define enums as a `const` object paired with a same-named union `type` so they remain tree-shakeable and emit plain JavaScript objects.

```ts
// Prefer
export const PlaywrightDriver = {
  CHROME: "CHROME",
  FIREFOX: "FIREFOX",
  WEBKIT: "WEBKIT",
} as const;
export type PlaywrightDriver =
  (typeof PlaywrightDriver)[keyof typeof PlaywrightDriver];

// Avoid
export enum PlaywrightDriver {
  CHROME = "CHROME",
  FIREFOX = "FIREFOX",
  WEBKIT = "WEBKIT",
}
```
