# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

Arcade Vault: a platform to play games online and compete for the highest score. The code is still the `create-next-app` template (`app/layout.tsx`, `app/page.tsx`); there are no games, scores, backend or persistence yet.

## Commands

```bash
npm run dev      # dev server (localhost:3000)
npm run build    # production build
npm run start    # serve the build
npm run lint     # ESLint (flat config); single file: npx eslint app/page.tsx
npx next typegen && npx tsc --noEmit   # typecheck
```

No test framework is configured.

Run `typegen` before `tsc`: it generates the global route types (e.g. `LayoutProps<"/">`), which are used without importing them.

## Workflow: Spec Driven Design

Features are specified before they are coded, using the skills from [Klerith/fernando-skills](https://github.com/Klerith/fernando-skills) (`npx skills@latest add Klerith/fernando-skills`):

1. `/spec` writes `specs/NN-slug.md` in `Draft` state.
2. The user reviews it and marks it as approved. Never change that state yourself.
3. `/spec-impl NN-slug` implements it step by step on the `spec-NN-slug` branch.

Only the user can invoke these skills.

## Architecture

- **App Router** in `app/`; the `@/*` alias points to the repo root.
- **Cache Components + Partial Prefetching** are enabled in `next.config.ts`, which shapes how every route is written:
  - Data is dynamic by default; cache explicitly with `use cache` (`cacheLife`, `cacheTag`).
  - Uncached or runtime data access needs a `<Suspense>` boundary above it.
  - `export const runtime` is not supported (Node.js only).
  - Navigation hides recent routes with `<Activity>` instead of unmounting them: state is preserved, while effects are cleaned up and recreated. Game loops, timers and listeners must stop in their effect cleanup and be able to resume.
- **Tailwind CSS 4** runs through a Turbopack loader (`@tailwindcss/turbopack` in `next.config.ts`): there is no PostCSS config or `tailwind.config`. The theme lives in `app/globals.css` under `@theme`.
