# Internationalisation and 78-Card Compendium

Status: updated for v5 localized astrology & interactive Codex (2026-12-30)  
Owner: Tarot Researcher / Lead  
Related: [ADR 0001](../decisions/0001-nextjs-app-router-and-three-locales.md) | [ADR 0007](../decisions/0007-pixel-observatory-consolidation-and-design-system.md) | [translation notes](../content/translation-notes.md)

## Problem

Belarusian, Russian and international visitors must navigate the entire Mini App and 78-card encyclopaedia in `ru`, `be` or `en` with complete parity, literary Belarusian orthography, localized astrological attributions, and full SEO metadata.

## Behaviour

1. Locales are `ru` (default), `be` and `en` with `localePrefix: 'always'` and `localeCookie: false`.
2. Switching locale preserves the current pathname (`/ru/deck/17-the-star` → `/be/deck/17-the-star`).
3. `scripts/check-i18n.mjs` verifies identical JSON structure, array lengths, literals and ICU placeholders across `messages/{ru,be,en}.json`.
4. `src/content/tarot/astrology.ts` (`formatAstrology`) translates every planet, zodiac sign, and decan attribution across all 78 cards into natural Russian, Belarusian, and English (with `\uFE0E` monochrome text presentation on zodiac glyphs).
5. `tests/deck.test.ts` verifies that all 78 slugs in `TAROT_MANIFEST` expose non-empty `ru`, `be` and `en` lore (`name`, `epithet`, 3 `keywords`, `upright`, `reversed`, `counsel`, `symbolism`), localized astrology, and matching `.webp` plates in `public/cards/`.
6. The Codex (`/deck`) supports suit/arcana filters, element quick-filters (`Fire`, `Water`, `Air`, `Earth`), text search, and a one-click **Random Arcana** draw. Individual card pages (`/deck/[slug]`) include an interactive 180° plate flipper highlighting Upright vs. Reversed interpretations.
7. Every page emits self-referential canonical URLs, `hreflang` alternates and per-locale Open Graph images (`/og/{locale}.png`).

## Acceptance criteria

- [x] `pnpm check:i18n` passes with 0 errors.
- [x] All 78 astrological strings localize cleanly in `ru`, `be`, and `en` with zero English leaks in Slavic locales.
- [x] 78 × 3 = 234 static `/[locale]/deck/[slug]` pages pre-render cleanly in `pnpm build`.
- [x] Unknown card slugs return the localized 404 (`dynamicParams = false`).
