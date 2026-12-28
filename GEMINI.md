# Project Guidelines

## Rules & Customizations

Follow all project rules and customizations in `.agents/`:

- @[Code Style Rules](.agents/rules/code-style.md)
- @[Architecture Rules](.agents/rules/architecture.md)
- @[TypeScript Best Practices](.agents/rules/typescript.md)

## Tech Stack & Commands

- **Runtime**: Bun (`bun run src/index.ts`)
- **Typecheck**: `bun run typecheck` (`bun check`)
- **Format**: `bun fmt`
- **Dependencies**: `playwright`

## Project Structure

- `src/config/` — Environment-backed configuration
- `src/enums/` — App and Playwright driver enums
- `src/gateway/` — External/system gateways (`WifiGateway`, `StormShieldGateway`)
- `src/models/` — Domain models (`Model`, `Wifi`, `Stormshield`)
- `src/repository/` — Data/JSON repositories
- `src/service/` — Application services
- `src/types/` — TypeScript declaration files
