# example-react-express

![CI Status](https://github.com/doberkofler/example-react-express/actions/workflows/ci.yml/badge.svg)

A full-stack TypeScript example using React 19, Express 5, React Router, TanStack Query, and Zod, with session-based authentication and shared runtime validation.

## 🏗 Architecture

The project uses pnpm workspaces to manage three main packages:
- **`client/`**: React 19 frontend with MUI and TanStack Query.
- **`server/`**: Express 5.2 backend with native TypeScript execution.
- **`shared/`**: Common logic, constants, and Zod schemas shared between frontend and backend.
- **`e2e/`**: End-to-end tests using Playwright.

## 🚀 Quick Start

### Prerequisites
- Node.js 24+
- pnpm 12+

### Installation
```bash
pnpm install
```

### Development
Start both the backend and frontend in development mode:
```bash
# In separate terminals
pnpm --filter server dev
pnpm --filter client dev
```

## 🛠 Commands

### Root Workspace
- `pnpm run verify`: Run the full verification pipeline (typecheck, lint, format, build, test, coverage, e2e).
- `pnpm run typecheck`: Type-check all workspaces.
- `pnpm run lint`: Lint the entire codebase with Oxlint.
- `pnpm run format`: Format the codebase with Oxfmt.
- `pnpm run format:check`: Check formatting with Oxfmt.
- `pnpm run build`: Build all workspaces.
- `pnpm run test`: Run all unit and integration tests.

### Workspace Specific
- `pnpm --filter client dev`: Start Vite development server.
- `pnpm --filter server dev`: Start Express development server with watch mode.
- `pnpm --filter client test`: Run frontend tests.
- `pnpm --filter server test`: Run backend tests.

## 🧪 Testing & Quality
- **Unit/Integration**: Vitest
- **E2E**: Playwright
- **Linting**: Oxlint
- **Formatting**: Oxfmt
- **Coverage**: 100% on server and minimum 90% on client threshold enforced in CI.
