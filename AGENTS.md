# AGENTS.md - React Component Generator

## Operational Commands

All commands use **bun** (never npm, yarn, or pnpm):

```bash
# Development: Run API server + Vite frontend concurrently
bun run dev

# Backend only: Watch mode for server/
bun run server

# Build: TypeScript compilation + Vite bundling
bun run build

# Testing: Run all tests (src/**/*.test.tsx, server/**/*.test.ts)
bun test           # Single run
bun run test:watch # Watch mode

# Code quality
bun run lint       # ESLint check (src/, server/)
```

Key ports:
- Frontend: `http://localhost:5173` (Vite)
- Backend API: `http://localhost:3002` (Bun server)
- Proxy route: Vite proxies `/api/*` → `http://localhost:3002/*`

## Project Context

Full-stack React app that generates interactive UI components from natural language prompts using AI (Anthropic Claude or Google Gemini). Users input descriptions, the backend calls AI APIs, and components render in real-time with react-live.

Tech Stack:
- **Frontend:** React 19, TypeScript, Vite, react-live (runtime rendering)
- **Backend:** Bun (runtime), AI SDK (Anthropic / Google)
- **Build:** Vite (frontend), TypeScript (both), Vitest (testing)
- **Code Quality:** ESLint (TypeScript aware)

## Golden Rules

**Must Enforce:**
- Backend returns **plain JavaScript only** (no TypeScript syntax, no type annotations, no interfaces). Components are rendered dynamically in react-live.
- All component styling uses **inline styles** (no CSS imports, no CSS modules).
- **No external imports in generated code** — only global scope (React is pre-injected).
- API responses must include only component code + render call. No markdown, no explanations.
- **Bun is the package manager.** Update vite.config.ts, eslint.config.mjs, tsconfig.json together to avoid inconsistency.

**Standards:**
- Commit messages follow conventional commits: `type: description` (Korean language preferred).
- All files are UTF-8, CRLF normalized to LF (Windows → Unix).
- TypeScript strict mode enabled in both frontend and backend.

**Testing:**
- Frontend components: vitest + @testing-library/react.
- Backend utilities (generator.ts, fallback.ts): vitest with unit tests.
- Always run `bun test` before commit.

## Context Map

- **[Frontend UI & Styling (src/)](./src/AGENTS.md)** — React components, styling decisions (inline + App.css retro theme), TypeScript component files.
- **[Backend API & Generation Logic (server/)](./server/AGENTS.md)** — Bun server, AI API integration, component generation, fallback strategies.

