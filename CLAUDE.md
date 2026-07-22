@AGENTS.md

# PrepPilot — Development Guidelines

## Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, `/src/app`) |
| Language | TypeScript 5 — strict mode |
| Styles | Tailwind CSS v4 (`@import "tailwindcss"`) |
| Backend | AWS Amplify Gen 2 |
| Database | Amazon DynamoDB — single-table design |
| Functions | AWS Lambda (via Amplify) |

## Commands

```bash
npm run dev      # local dev server (next dev)
npm run build    # production build (next build)
npm run start    # serve production build (next start)
npm run lint     # ESLint (eslint-config-next)
```

## File Structure

```
src/
  app/            # Next.js App Router — layouts, pages, route handlers
  components/     # Shared React components
  lib/            # Pure utilities, DynamoDB helpers, type guards
  types/          # Shared TypeScript interfaces and enums
```

## TypeScript Rules

- `strict: true` is enforced in `tsconfig.json`. Never disable it.
- No `any`. Use `unknown` for untrusted input and narrow with type guards.
- Define explicit interfaces for every DynamoDB item shape and every API response.

## DynamoDB Single-Table Design

All application data lives in one table. Keys follow this pattern:

| Entity | PK | SK |
|---|---|---|
| User profile | `USER#<userId>` | `PROFILE` |
| College entry | `USER#<userId>` | `COLLEGE#<collegeId>` |
| College requirement | `USER#<userId>` | `COLLEGE#<collegeId>#REQ#<reqId>` |

- Never use a multi-table design. Extend these patterns for new entities.
- Always define a TypeScript interface that mirrors the DynamoDB item shape.

## Code Principles

1. **Minimal & modular.** Each file should do one thing. Prefer small, focused modules over large files.
2. **No magic strings.** Define PK/SK prefixes as typed constants in `src/lib/db-keys.ts`.
3. **Server by default.** Next.js components are Server Components unless they need client interactivity. Add `"use client"` only when required.
4. **No extra packages.** Do not install new npm packages without discussion.
