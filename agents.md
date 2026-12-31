# AI Development Guidelines - example-react-express

Always keep this file updated when the project changes.

- **ASCII Tables**: All ASCII tables generated in communication or documentation MUST be readable, properly aligned, and well-formatted.
- **Communication**: Act as a senior principal engineer. Be direct and concise, apply semantic minimalism, state uncertainty, and avoid unnecessary apologies or reassurance. In longer responses, use `##` headings and keep code blocks complete, commented, and ready for copy-paste.
- **Challenge Mode**: Flag inconsistencies, ambiguity, and type unsafety. Propose alternatives only when demonstrably superior according to primary sources.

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
- **Strict Typing**: No `any`. Use `zod` for all external data validation. Prefer type guards and explicit null checks.
- **Tabs**: Use tabs for indentation (as per `oxc.config.ts`).
- **Quotes**: Use single quotes.
- **Semicolons**: Always use semicolons.
- **Strict Tooling**: `oxc.config.ts` (shared baseline), `oxlint.config.ts` (project overrides), and `oxfmt.config.ts` (formatter settings) are the source of truth. Avoid inline rule disables; if unavoidable, explain why in a comment.
- **Oxfmt Settings**:
	- `printWidth`: 160
	- `useTabs`: true
	- `singleQuote`: true
	- `bracketSpacing`: false
	- `embeddedLanguageFormatting`: "off"

### 2. TypeScript & Naming
- **Runtime Target**: Node.js 24+, ESM, ES2024+ syntax.
- **Syntax**: Use semicolons, named exports, `async`/`await`, and JSDoc on public APIs.
- **Naming**:
  - Files: `kebab-case`, including React component files.
  - Component and class identifiers: `PascalCase`.
  - Variables and functions: `camelCase`.
  - Global constants: `SCREAMING_SNAKE_CASE`.
- **Types vs Interfaces**: Always prefer `type` to `interface`.
- **Null Safety**: Use strict null checks. Prefer `null` over `undefined` for state.
- **Type Assertions (`as`)**:
  - **Restrict Usage**: Avoid `as` assertions. Never use them for API responses, `JSON.parse`, or external data.
  - **Zod Validation**: Use `zod` schemas to parse and validate dynamic data.
  - **Mandatory Comments**: If `as` is unavoidable, add a comment explaining why (e.g., `// WHY: Testing-library narrowing`).

### 3. Imports & Workspaces
- **Shared Code**: Import from `@shared/logic`.
- **Relative Paths**: Avoid deeply nested relative paths (e.g., `../../../`). Use workspace packages.
- **Type Imports**: Use inline type specifiers, e.g. `import {type Foo, bar} from '...'`, as enforced by Oxlint.

### 4. Error Handling
- **Centralized Backend**: Use the global error middleware in `server/src/app.ts`.
- **Frontend resilience**: Use the `ErrorBoundary` component.
- **Throw Early**: Throw on all error conditions.
- **API Communication**: Use the centralized `apiClient` in `client/src/services/api-client.ts`; it performs HTTP requests with `fetch` and validates external data with `zod`.

### 5. Frontend (React 19 + MUI)
- **Styling**: Use MUI components and `sx` props. Avoid raw CSS/SCSS where possible.
- **Data Fetching**: Use `@tanstack/react-query` with `apiClient`.
- **Theme**: Use `ThemeContext` and MUI's `ThemeProvider`.

### 6. Backend (Express 5 / Node 24)
- **Runtime**: Node.js 24+ executes TypeScript natively; entry points are `.ts` files and development uses `node --watch`. Do not add `ts-node`, `tsx`, Babel, SWC, or a server build/transpile step; rely only on Node standard APIs.
- **Language**: ESM by default, ES2024+ syntax, no polyfills, and no legacy CommonJS unless explicitly required.
- **Middleware**: `helmet`, `cors`, `cookie-parser`, `morgan`.
- **Session**: Memory-based `SessionService` with background cleanup.

### 7. Testing
- **Unit/Integration**: Vitest 5 (client, server, and shared).
- **Backend**: Vitest runs with the Node environment; use Vitest for backend testing.
- **Browser Mode**: Client tests use `@vitest/browser-playwright` and run headless by default.
- **Coverage**: Use `@vitest/coverage-v8`.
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
1. **Ambiguity**: Stop and ask if requirements are unclear, and batch clarifying questions. Proceed only after resolving material ambiguity; state consequential assumptions explicitly as `> Assumption: ...`.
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
