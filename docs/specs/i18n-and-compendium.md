# Internationalisation and 78-Card Compendium

Status: implemented (2026-12-25)  
Owner: Tarot Researcher / Lead  
Related: [ADR 0001](../decisions/0001-nextjs-app-router-and-three-locales.md) | [translation notes](../content/translation-notes.md)

## Problem

Belarusian, Russian and international visitors must navigate the entire Mini App and 78-card encyclopaedia in `ru`, `be` or `en` with complete parity, literary Belarusian orthography and full SEO metadata.

## Behaviour

1. Locales are `ru` (default), `be` and `en` with `localePrefix: 'always'` and `localeCookie: false`.
2. Switching locale preserves the current pathname (`/ru/deck/17-the-star` → `/be/deck/17-the-star`).
3. `scripts/check-i18n.mjs` verifies identical JSON structure, array lengths, literals and ICU placeholders across `messages/{ru,be,en}.json`.
4. `tests/deck.test.ts` verifies that all 78 slugs in `TAROT_MANIFEST` expose non-empty `ru`, `be` and `en` lore (`name`, `epithet`, 3 `keywords`, `upright`, `reversed`, `counsel`, `symbolism`) and matching `.webp` plates in `public/cards/`.
5. Every page emits self-referential canonical URLs, `hreflang` alternates and per-locale Open Graph images (`/og/{locale}.png`).

## Acceptance criteria

- [x] `pnpm check:i18n` passes with 0 errors.
- [x] 78 × 3 = 234 static `/[locale]/deck/[slug]` pages pre-render cleanly in `pnpm build`.
- [x] Unknown card slugs return the localized 404 (`dynamicParams = false`).
