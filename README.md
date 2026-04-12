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
3. Fill in the required values:
   - `DATABASE_URL`
   - `GOOGLE_CLIENT_ID`
   - `GEMINI_API_KEY`
   - `SESSION_SECRET`
   - `VITE_GOOGLE_CLIENT_ID`
   - `VITE_API_BASE_URL` (optional, leave empty to use the local `/api` proxy)
4. Restart the Vite dev server after changing `.env` values.
5. Run frontend + API together:
   - `npm run dev`

## Available Scripts

- `npm run dev`: Start Vite + API server together
- `npm run dev:web`: Start Vite development server only
- `npm run dev:api`: Start API server only with `.env`
- `npm run build`: Type check and production build
- `npm run preview`: Rebuild the app, then start Vite preview + API server together
- `npm run preview:web`: Start Vite preview server only
- `npm run preview:api`: Start API server only with `.env`
- `npm run lint`: Run ESLint
- `npm run start:api`: Start API server only with `.env` and `NODE_ENV=production`
- `npm run typecheck`: Run TypeScript project references check
- `npm run test`: Run Vitest in run mode
- `npm run test:watch`: Run Vitest in watch mode

### Environment notes

- Frontend client code can only read variables exposed as `VITE_*` through `import.meta.env`.
- The Google sign-in button uses `VITE_GOOGLE_CLIENT_ID`; if it is missing at build time, Vite falls back to `GOOGLE_CLIENT_ID`.
- If the frontend still has no client id at runtime, it requests `/api/config/public` and uses `GOOGLE_CLIENT_ID` from the API server response.
- The API server loads the root `.env` file on startup. Shell environment variables still take precedence over values from `.env`.
- For server-side Google credential verification, set `GOOGLE_CLIENT_ID` as well.

## Project Structure

```text
src/
  features/auth/
  app/providers/QueryProvider.tsx
  features/health/api/fetchHealth.ts
  features/health/hooks/useHealthQuery.ts
  features/health/model/types.ts
  lib/queryClient.ts
  store/counterStore.ts
  App.tsx
  main.tsx
server/
  index.ts
  lib/
```

## Initial Conventions

- `.editorconfig`: shared coding style (indent, charset, line endings)
- `.gitattributes`: normalize text files to LF
- `.gitignore`: common local and secret files ignored
- `.env.example`: sample environment variables
