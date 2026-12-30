# ADR 0007 — Pixel Observatory Consolidation, Design System Extension, and Modular UX Flows

- **Status:** accepted
- **Date:** 2026-12-30
- **Supersedes (extends):** [ADR 0005](0005-pixel-art-observatory-and-aurelius-first-flow.md), [ADR 0006](0006-amethyst-gold-system-and-two-rituals.md)

## Context

Following the v2–v4 visual redesign passes, a comprehensive codebase, asset, and browser audit uncovered remaining architectural and design debt:

1. **Pixel-art pipeline roughness:** `90×154` cards processed with `MedianFilter(5)` blurred facial detail and lettering, left scanner drop-shadow margins on several scans (e.g. The Fool), and produced grey/purple speckle in cool skies. `aurelius-casting.webp` overlaid thin non-pixel Pillow ellipses on top of the Nano Banana 3 artwork. Glossy OS colour emojis (`🃏`, `🔮`, `👁️`, `💨`, `♒`) clashed with the sharp 0px pixel UI.
2. **Design system & typography fragmentation:** Five fonts were loaded (`Handjet`, dead `Prata`, `Cormorant Garamond`, `Golos Text`, redundant `JetBrains Mono`) and mixed inconsistently; `dd` lacked a margin reset; `[01]` indices suffered uneven tracking; Daylight Vellum `.on-paper` bands blended weakly into the hero; `not-found.tsx` bypassed `PixelType`; 19 unused i18n keys and unreferenced `wizard-aurelius.webp` lingered in the repo.
3. **Altar monolith & UX friction:** `RitualAltar.tsx` grew to 1,309 lines; shuffling scrolled controls under the sticky header; `DeckFanRibbon` had unlocalized English `aria-label`s; clicking drawn cards navigated away and discarded unsaved readings; Direct Ask and Follow-up chips remained visible after sending; placeholders truncated mid-word; mobile and Telegram users had to scroll to the footer to switch theme or language; `/api/oracle` errors failed silently.
4. **Content & localization gaps:** Untranslated English astrology (`Aquarius`, `Mars in Aries`) appeared on `/ru` and `/be`; Russian deck heading used ungrammatical genitive (`Семьдесят Восьми`); symbolic oracle templates had nominative case mismatches and double parentheses; Grimoire hid follow-up Q&A transcripts behind a count badge.

## Decision

1. **Upgraded 120×206 (×3) 16-bit pixel-art pipeline & native-grid Aurelius VFX:**
    - Replace `90×154` `MedianFilter(5)` with precision printed-border detection (`0` crop anomalies across all 78 scans, preserving original 1909 English bottom titles cleanly), separated smooth-chroma / sharp-ink extraction, and a hue-coherent 14-tone Amethyst, Gold, Stone & Parchment palette (`0.59 MiB` lossless WebP across 79 plates).
    - Snap `aurelius-idle.webp` and `aurelius-casting.webp` to the native `160×160` (×3) pixel grid of `magician-nb3.jpg` with pixel-aligned sparkles and remove unreferenced `wizard-aurelius.webp`.
2. **Consolidated Amethyst & Gold Design System (v5):**
    - Standardize on **3 intentional font voices** (`PixelType` + preloaded self-hosted `Handjet` for pixel UI/headings/telemetry; `Cormorant Garamond` for Aurelius's voice; `Golos Text` for body/inputs), dropping dead `Prata` and redundant `JetBrains Mono`.
    - Ship a complete custom `crispEdges` SVG pixel icon suite (`src/components/brand/PixelIcons.tsx`) replacing glossy OS emojis across all UI chrome.
    - Add `.section-contrast` (Archival Vellum in Night mode; Obsidian Night Sanctuary in Daylight mode), `dd { margin: 0 }`, `tabular-nums`, and shared `PageHeader` & `CardPlate` UI primitives (`src/components/ui/`).
    - Fix `PixelType` accessibility by setting `aria-label={text}` alongside `.sr-only`.
3. **Modular Ritual Altar & Elevated User Flows:**
    - Split `RitualAltar.tsx` into `WizardStage`, `SpreadSetupPanel`, `DeckFanRibbon`, `SpreadBoard`, `CardPeekModal`, `OracleReadingView`, `DirectAskPanel`, and `useTypewriter`.
    - Add 3-step ritual progress indicator, spread structure preview pills, localized fan ribbon with scroll nudges & inline auto-draw, artifact-free card reveal, in-place `CardPeekModal`, visual elemental balance meter, inline error recovery with retry, smart chip collapsing, and compact top-bar mobile/Telegram theme & language switchers.
    - Upgrade `/deck` (element filter + Random Arcana), `/deck/[slug]` (interactive 180° plate flipper + localized astrology via `formatAstrology()`), `/grimoire` (card thumbnails, search/spread filters, expandable Q&A dialogue, copy/share, JSON export & import), Home (spacious architectural pillar rows), and `404` (`PixelType`).

## Consequences

- Every visual surface, icon, card plate, sprite, and typeface speaks one cohesive 16-bit Nocturnal Pixel Arcana language in both Obsidian Night and Daylight Vellum.
- Codebase maintainability improves markedly (`RitualAltar` decomposed cleanly; dead fonts, keys, and assets purged; 100% localized astrology and Russian/Belarusian grammar verified by automated tests).
- Mobile and Telegram Mini App users gain immediate top-level theme/language controls and smoother ritual choreography without losing unsaved readings.
