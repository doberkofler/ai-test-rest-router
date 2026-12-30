# AI Development Guidelines - Test REST Router

Always keep this file updated when the project changes.

- **ASCII Tables**: All ASCII tables generated in communication or documentation MUST be readable, properly aligned, and well-formatted.

## 🛠 Build, Lint, & Test Commands

### Root Workspace (pnpm Workspaces)
- **Install All**: `pnpm install`
- **Verify All**: `pnpm run verify` (typecheck, lint, format:check, build, test, test:coverage, test:e2e)
- **Type Check**: `pnpm run typecheck`
- **Lint All**: `pnpm run lint` (runs `oxlint` from root)
- **Format**: `pnpm run format` (runs `oxfmt --write`)
- **Format Check**: `pnpm run format:check` (runs `oxfmt --check`)
- **Build All**: `pnpm run build` (builds all workspaces)
- **Test All**: `pnpm run test` (runs tests in all workspaces)
- **Coverage All**: `pnpm run test:coverage` (enforces 90% coverage threshold)
- **E2E Tests**: `pnpm run test:e2e`

### Frontend (client/)
- **Dev Server**: `pnpm --filter client dev`
- **Build**: `pnpm --filter client build`
- **Test**: `pnpm --filter client test`
- **Coverage**: `pnpm --filter client test:coverage`
- **Single Test**: `pnpm --filter client exec vitest run src/pages/login-page.test.tsx`

### Backend (server/)
- **Dev**: `pnpm --filter server dev`
- **Start**: `pnpm --filter server start`
- **Test**: `pnpm --filter server test`
- **Coverage**: `pnpm --filter server test:coverage`
- **Single Test**: `pnpm --filter server exec vitest run src/auth.test.ts`

### Shared (@shared/logic)
- **Lint**: handled by root lint.
- **Tests**: `pnpm --filter @shared/logic test`

## 📐 Code Style & Conventions

### 1. General Principles
- **Conciseness**: Avoid verbosity. Use semantic minimalism.
- **Strict Typing**: No `any`. Use `zod` for all external data validation.
- **Tabs**: Use tabs for indentation (as per `oxc.config.ts`).
- **Quotes**: Use single quotes.
- **Semicolons**: Always use semicolons.
- **Oxfmt Settings**:
	- `printWidth`: 160
	- `useTabs`: true
	- `singleQuote`: true
	- `bracketSpacing`: false
	- `embeddedLanguageFormatting`: "off"

### 2. TypeScript & Naming
- **Naming**: 
  - Components/Classes: `PascalCase`
  - Variables/Functions/Files: `kebab-case` for files, `camelCase` for logic.
  - Constants: `SCREAMING_SNAKE_CASE` for global constants.
- **Types vs Interfaces**: Always prefer `type` to `interface`.
- **Null Safety**: Use strict null checks. Prefer `null` over `undefined` for state.
- **Type Assertions (`as`)**:
  - **Restrict Usage**: Avoid `as` assertions. Never use them for API responses, `JSON.parse`, or external data.
  - **Zod Validation**: Use `zod` schemas to parse and validate dynamic data.
  - **Mandatory Comments**: If `as` is unavoidable, add a comment explaining why (e.g., `// WHY: Testing-library narrowing`).

### 3. Imports & Workspaces
- **Shared Code**: Import from `@shared/logic`.
- **Relative Paths**: Avoid deeply nested relative paths (e.g., `../../../`). Use workspace packages.
- **Type Imports**: Use `import type { ... }`.

### 4. Error Handling
- **Centralized Backend**: Use the global error middleware in `server/src/app.ts`.
- **Frontend resilience**: Use the `ErrorBoundary` component.
- **Throw Early**: Throw on all error conditions.
- **API Communication**: Use the centralized `apiClient` in `client/src/services/api-client.ts`.

### 5. Frontend (React 19 + MUI)
- **Styling**: Use MUI components and `sx` props. Avoid raw CSS/SCSS where possible.
- **Data Fetching**: Use `@tanstack/react-query` with `apiClient`.
- **Theme**: Use `ThemeContext` and MUI's `ThemeProvider`.

### 6. Backend (Express 5.2 / Node 24)
- **Runtime**: Native TypeScript execution.
- **Middleware**: `helmet`, `cors`, `cookie-parser`, `morgan`.
- **Session**: Memory-based `SessionService` with background cleanup.

### 7. Testing
- **Unit/Integration**: Vitest 5 (client, server, and shared).
- **Browser Mode**: Client tests use `@vitest/browser-playwright` and run headless by default.
- **E2E**: Playwright (in `e2e/` directory).
- **Quality**: Ensure at least 90% test coverage for new features.

### 8. Infrastructure & Proxy
- **Vite Proxy**: In development, Vite is configured to proxy `/api` requests to the backend server (port 3000). This bypasses CORS issues during local development.
- **Server CORS**: The backend maintains a generalized CORS configuration as a fallback for non-proxied or cross-origin requests.

### 9. CI/CD
- **GitHub Actions**: A CI workflow is configured in `.github/workflows/ci.yml` which runs the pnpm verification steps on every push and pull request to the `main` branch.
- **Environment**: CI runs on Node 24 with pnpm and includes Playwright browser installation.

---

## 🔍 Validation Protocol
1. **Ambiguity**: Stop and ask if requirements are unclear.
2. **Docs**: Only ISO, RFC, W3C, ECMA, and official vendor docs are authoritative.
3. **Mandatory CI**: `pnpm run verify` **MUST** be executed and pass before declaring any task complete. No exceptions.
4. **Mandatory File Verification**: After **EVERY** file modification, the agent **MUST** execute the following sequence using **relative paths**:
    - **Lint**: `pnpm exec oxlint [relative_file_path]`
    - **Type Check**: `pnpm exec tsc --noEmit` (within the affected workspace)
    - **Format**: `pnpm exec oxfmt --write [relative_file_path]`
    - **Test (Mandatory for test files)**: `pnpm --filter [workspace] test -- [relative_test_file_path]`
5. **Performance & Hangs**:
    - **Baseline First**: Before changing configurations (parallelism, providers), establish a baseline by timing individual tests.
    - **Isolation**: Run test files/components one-by-one to pinpoint the exact bottleneck.
    - **Time-boxing**: Any individual unit test taking > 30s is "Broken," not "Slow." Kill it and fix the root cause.
    - **No Guessing**: Do not modify global `vite.config.ts` or `tsconfig.json` settings based on assumptions about performance without delta measurements.
    - **Unreachable Code**: Exclude unreachable code (defensive throws, environment-specific logging, and legacy browser guards) using inline `/* v8 ignore ... */` comments. Coverage goals (100% Server/Shared, 90% Client) apply to the reachable code base. All exclusions MUST be explained with a comment directly above the ignore statement.
