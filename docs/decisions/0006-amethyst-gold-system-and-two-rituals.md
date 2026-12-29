# ADR 0006 — Unified Amethyst & Gold design system and two-ritual Altar flow

- **Status:** accepted
- **Date:** 2026-12-29
- **Supersedes (partially):** [ADR 0005](0005-pixel-art-observatory-and-aurelius-first-flow.md) (palette & Altar UX excess)

## Context

Turn 1 (v2) successfully introduced pixel-art rendering, Handjet/PixelType typography, and Wizard Aurelius, but accumulated visual and UX excess:

1. Four competing accents (gold, azure, cinnabar, sage) fractured the palette away from a cohesive system.
2. The Altar mixed two rituals inside one form (`Shuffle & Ask` and `Just Ask` competing side by side), duplicated the 4 spreads in a redundant home section below, and displayed decorative coordinate dots and reaction chip trios.
3. Live Telegram channel post covers were updated via `editMessageMedia` without passing updated `caption` / `reply_markup`, leaving v1 text under v2 images, and both bots reused square/OG assets for `/start` greetings.

The owner provided a flagship **Nano Banana 3 pixel-art Magician** plate (`scripts/sources/magician-nb3.jpg`) and directed us to anchor the entire system in **one solid two-accent palette (Gold & Amethyst)** and **two clear rituals**.

## Decision

1. **Unified two-accent design system ("Amethyst & Gold"):**
    - Extract base neutrals from the Magician plate: Obsidian Night (`#121017` / `#1b1724` / `#252031`), Parchment (`#f0e7d6` / `#e9e2cc`), **Alchemical Gold** (`#f0c43e` / `#ffd966` dark, `#7a5700` light), and **Amethyst Purple** (`#9b63e8` / `#bc96f5` dark, `#5b2e96` light, `#53335f` deep).
    - Remove all `--azure*`, `--cinnabar*`, and `--sage*` tokens and classes from CSS and components.
    - Re-render all 78 Tarot plates, card back, Aurelius animation frames (`idle`/`casting`), `magician-card.webp`, bot icons, dedicated `/start` greeting banners, Open Graph cards, and channel/group visuals in this single Amethyst & Gold ramp.
2. **Streamlined two-ritual Altar UX:**
    - Remove duplicate coordinate/pigment strips, 3-chip reaction rows, and the redundant Home Section `[01]` spread grid.
    - Organize Aurelius's chamber into exactly two tabs: **Card Spread** (`I / III / V / ±` with unified monologue `unifiedMessage`) and **Direct Question** (multi-turn conversational dialogue with one-tap card draw handoff).
    - Showcase `/brand/magician-card.webp` in Home Section `[02]` and remove the stale `home.rituals` pixel-type mask.
3. **Atomic Telegram content & greeting sync:**
    - Extend `editMessagePhotoFromDisk` to send `caption`, `parse_mode: 'HTML'`, and `reply_markup` together inside `editMessageMedia`, and update pinned group message `9` via `editMessageText`.
    - Serve dedicated `/brand/arcanum-greeting.jpg?v=3` and `/brand/aurelius-greeting.jpg?v=3` banners on `/start`.

## Consequences

- Every surface across web, Mini App, bots, channel, and group speaks one cohesive visual language anchored by the Magician plate.
- Seekers immediately understand the two ways to engage Aurelius without competing CTAs or duplicated sections.
- Telegram post text, inline buttons, and cover artwork stay synchronized atomically.
