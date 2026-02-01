# Test REST Router

![CI Status](https://github.com/doberkofler/ai-test-rest-router/actions/workflows/ci.yml/badge.svg)

A full-stack monorepo demonstrating a type-safe REST API implementation using React 19, Express 5.2, and Zod.

## 🏗 Architecture

The project uses NPM Workspaces to manage three main packages:
- **`client/`**: React 19 frontend with MUI and TanStack Query.
- **`server/`**: Express 5.2 backend with native TypeScript execution.
- **`shared/`**: Common logic, constants, and Zod schemas shared between frontend and backend.
- **`e2e/`**: End-to-end tests using Playwright.

## 🚀 Quick Start

### Prerequisites
- Node.js 24+
- npm 10+

### Installation
```bash
npm install
```

### Development
Start both the backend and frontend in development mode:
```bash
# In separate terminals
npm run dev -w server
npm run dev -w client
```

## 🛠 Commands

### Root Workspace
- `npm run ci`: Run full CI pipeline (lint, format, test, coverage, build, e2e).
- `npm run build`: Build all workspaces.
- `npm run test`: Run all unit and integration tests.
- `npm run lint`: Lint the entire codebase.

### Workspace Specific
- `npm run dev -w client`: Start Vite development server.
- `npm run dev -w server`: Start Express development server with watch mode.
- `npm run test -w client`: Run frontend tests.
- `npm run test -w server`: Run backend tests.

## 🧪 Testing & Quality
- **Unit/Integration**: Vitest
- **E2E**: Playwright
- **Linting**: ESLint
- **Formatting**: Prettier
- **Coverage**: 100% on server and minimum 90% on client threshold enforced in CI.
