# SoulArchive

SoulArchive frontend starter with TypeScript + React + Vite.

## Tech Stack

- Language: TypeScript
- Library: React
- Build Tool: Vite
- State: Zustand + TanStack React Query
- Styling: Tailwind CSS v4

## Getting Started

1. Install dependencies:
   - `npm install`
2. Copy environment file:
   - `cp .env.example .env`
3. Run dev server:
   - `npm run dev`

## Available Scripts

- `npm run dev`: Start Vite development server
- `npm run build`: Type check and production build
- `npm run preview`: Preview production build locally
- `npm run lint`: Run ESLint
- `npm run typecheck`: Run TypeScript project references check
- `npm run test`: Run Vitest in run mode
- `npm run test:watch`: Run Vitest in watch mode

## Project Structure

```text
src/
  app/providers/QueryProvider.tsx
  features/health/api/fetchHealth.ts
  features/health/hooks/useHealthQuery.ts
  features/health/model/types.ts
  lib/queryClient.ts
  store/counterStore.ts
  App.tsx
  main.tsx
```

## Initial Conventions

- `.editorconfig`: shared coding style (indent, charset, line endings)
- `.gitattributes`: normalize text files to LF
- `.gitignore`: common local and secret files ignored
- `.env.example`: sample environment variables
