---
trigger: always_on
description: Enforce layered architecture: index.ts -> service -> repository or gateway.
---

# Architecture Rules

Follow a strict unidirectional layered architecture:

```text
src/index.ts  ──▶  src/service/  ──▶  src/repository/ | src/gateway/
```

## Layer Responsibilities & Boundaries

1. **Entrypoint (`src/index.ts`)**
   - Only wires up configuration/dependencies and calls `src/service/`.
   - Must **not** call `src/repository/` or `src/gateway/` directly.

2. **Service Layer (`src/service/`)**
   - Contains business/application logic and orchestrates workflows.
   - May call `src/repository/` and `src/gateway/`.
   - Must **not** depend on `src/index.ts`.

3. **Repository & Gateway Layers (`src/repository/`, `src/gateway/`)**
   - `src/repository/` handles data persistence/retrieval.
   - `src/gateway/` handles external/system integrations (e.g., Wi-Fi CLI, Playwright/Stormshield).
   - Must **not** call `src/service/` or `src/index.ts`.
   - Repositories and gateways should not call each other; coordinate them from `src/service/` instead.
