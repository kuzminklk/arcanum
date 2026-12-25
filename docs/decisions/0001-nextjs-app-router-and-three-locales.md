# 0001 — Next.js 16 App Router with three always-prefixed locales

Status: accepted  
Date: 2026-12-25

## Context

Arcanum must function both as a fast, tactile Telegram Mini App (`web_app` button / Menu Button) and as a discoverable, indexable web application aligned with `/digital-belarus/` and its sibling projects (`ru` default, `be`, `en`). We also need stateless serverless endpoints (`/api/oracle`, `/api/telegram`) alongside 234+ statically pre-rendered Arcana compendium pages.

## Decision

Use Next.js 16 App Router with React 19, TypeScript strict, and `next-intl` 4 configured with `localePrefix: 'always'` and `localeCookie: false` via `src/proxy.ts` (excluding `/api/*` and static assets). Hand-write CSS Modules and semantic CSS custom properties with zero UI or animation runtime dependencies.

## Consequences

- Every content route (`/ru`, `/be`, `/en`, `/deck`, `/deck/[slug]`, `/grimoire`, `/credits`, `/privacy`) is statically pre-rendered at build time with localized metadata, canonical URLs and `hreflang` alternates.
- `/api/oracle` and `/api/telegram` deploy seamlessly as Vercel serverless functions from the same repository.
- Matches sibling repository scripts (`pnpm check`, `scripts/check-i18n.mjs`, Prettier, ESLint, Vitest) 1:1.

## Alternatives considered

- Vite single-page bundle (like `telegram/retro-game`) — fast for pure arcade loops, but lacks static pre-rendering for the 78-card trilingual encyclopaedia and unified serverless `/api/oracle` routes.
