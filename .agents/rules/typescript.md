---
trigger: always_on
description: Enforce TypeScript best practices for strict type safety, imports, error handling, and immutability.
---

# TypeScript Best Practices

Always write idiomatic, strictly typed TypeScript code:

1. **Avoid `any`**: Never use `any`. Use `unknown` for untyped values (such as caught errors, JSON payloads, or external inputs) and narrow with type guards before use.
2. **Use `import type`**: Always use `import type` (or inline `type` specifiers) for type-only imports so they are cleanly erased at runtime and avoid circular runtime dependencies.
3. **Prefer `unknown` in `catch` blocks**: Type caught errors as `error: unknown` and narrow via `error instanceof Error` before accessing `.message` or `.stack`.
4. **Use `satisfies` and `as const`**: Prefer `satisfies` to validate object shapes without widening literal types, and `as const` for immutable constant objects/tuples.
5. **Prefer `readonly` properties**: Mark class fields and interface properties `readonly` when they should not be reassigned after initialization.
6. **Explicit boundary types**: Provide explicit parameter and return types on exported functions, public class methods, and service/gateway/repository contracts.
7. **Avoid unsafe type assertions**: Do not use `as Foo` or non-null assertions (`!`) to silence compiler errors unless a preceding runtime check guarantees the invariant; prefer type narrowing or helper guards.
8. **Use `interface` vs `type` consistently**: Use `interface` for extendable object/model contracts and `type` for unions, intersections, mapped types, and function signatures.
9. **Handle `null` and `undefined` explicitly**: Enable and respect `strictNullChecks`; use optional chaining (`?.`), nullish coalescing (`??`), and guard clauses rather than truthiness checks when `0` or `""` are valid values.
10. **Clean async/await**: Always `await` promises or return them intentionally; avoid floating promises, and use `Promise.all` for independent concurrent operations.
