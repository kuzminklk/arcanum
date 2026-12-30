# ADR 0008 — Unified High-Precision Archival Stipple Plates, Living 8-Frame Aurelius Choreography, and NOCTRA Observatory Restraint

- **Status:** accepted
- **Date:** 2026-12-30
- **Supersedes (extends):** [ADR 0007](0007-pixel-observatory-consolidation-and-design-system.md)

## Context

Visual review of the v5 production deployment revealed four opportunities for a decisive step-change in craft, consistency, and legibility:

1. **Card inconsistency & cache poisoning:** `next.config.ts` served `/cards/*` with `Cache-Control: public, max-age=31536000, immutable` while card paths remained unversioned (`/cards/<slug>.webp`), causing returning browsers to display 1-year-cached v1 engraved cards (`00-the-fool`, `01-the-magician`, `02-the-high-priestess`) directly beside newly fetched v5 plates.
2. **Card precision & readability:** Downsampling intricate 1909 Pamela Colman Smith woodcuts to `114×200` with bright yellow washes (`#ffd966`/`#e8b838`) and 4×4 Bayer purple dithering obscured faces, patterned gowns (e.g., _The Empress_, _Five of Wands_), and bottom titles, while applying CSS `image-rendering: pixelated` at fractional CSS grid widths caused uneven stroke drop-out.
3. **Character framing & animation depth:** Aurelius's portrait used a tight `1:1` crop that clipped his altar artifacts (crystal globe, chalice base, dagger, star-map scroll, armillary sphere) and animated only by swapping 2 static frames while bouncing the entire stone archway via CSS `translateY`.
4. **Editorial restraint & tactile ritual UX:** Repetitive `2px` borders and 312 simultaneous yellow corner ticks across `/deck` created visual noise relative to observatory design discipline (exemplified by NOCTRA Observatory's 1px hairline ledgers, archival restraint, `[↗]` cues, and monumental typography). Additionally, card reveals used a simple opacity fade instead of a 3D flip, `CardPeekModal` could not step between drawn cards in a spread, and seekers lacked a local shareable PNG reading export.

## Decision

1. **Unified High-Precision `360×620` Archival Stipple-Engraving Pipeline + Versioned Cache Busting:**
    - Upgrade `scripts/generate-tarot-art.py` to a vectorized NumPy + Pillow supersampled (`464×810 → 348×608` + 6px architectural border → `360×620`, WebP quality 84) pipeline with paper-dust-suppressed 1909 ink extraction, continuous saturation-weighted **Obsidian + Archival Vellum + Warm Stone + Twilight Amethyst + Burnished Gold** tonal ramps, subtle 2px ordered micro-stipple texture, exact 42-card bottom title plaque rendering (22 Major, 4 Aces, 16 Court), and a matching high-precision 180°-symmetric astrolabe `card-back.webp`.
    - Introduce canonical `CARD_ASSET_VERSION = '6'`, `CARD_BACK_IMAGE`, and `getCardImageUrl()` in `src/content/tarot/manifest.ts` (enforced by `tests/deck.test.ts`), and version Telegram greeting & card photo URLs (`?v=6`) so no client ever mixes stale cached art styles.
    - Remove `.pixelated` from high-precision card `<img>` tags while keeping `.pixelated` strictly on Aurelius's pixel sprite, `PixelType`, and `PixelIcons`.
2. **Living 8-Frame 4:5 Magician Aurelius Choreography (`scripts/generate-brand-assets.py` & `WizardStage`):**
    - Expand Aurelius's portrait to the complete `4:5` (`160×200` native pixel grid) full-altar composition showcasing the stone archway, rune pillars, crystal globe, flaming chalice, dagger, wand, scroll, and armillary sphere.
    - Generate a single `1280×200` lossless WebP 8-frame sprite sheet (`public/brand/aurelius-sheet.webp`): frames `0–3` animate a rock-steady stone archway with levitating `∞` halo, flickering 4-frame amethyst chalice flame, asynchronous constellation twinkles, crystal globe shimmer, and a natural eye blink on frame `3`; frames `4–7` drive arcane spellcasting with expanding wand starbursts, glowing eyes, rising embers, and illuminated pillar runes + altar crescent.
    - Synchronize a `160×200` crisp-edge SVG VFX overlay for occasional diagonal pixel shooting stars, rising embers, shuffling card motes, and tap starburst shockwaves (fully respecting `prefers-reduced-motion: reduce`).
3. **NOCTRA-Inspired Observatory Restraint:**
    - Introduce `.ledger-list` / `.ledger-row` 1px hairline-ruled archival sections (Home Observatory Manifesto & pillars, Credits, Privacy), flanking hero telemetry coordinates (`53°54′N · 27°34′E` / `78 · RWS 1909`), museum-grade `CardPlate` resting at a calm 1px border and revealing gold framing + corner crosshairs + `[↗]` diagonal pixel arrow cue on hover/focus, and a 3-column 1px-ruled Observatory footer above the monumental `PixelType` wordmark.
4. **Tactile UX & Local PNG Reading Export:**
    - Upgrade `SpreadBoard` with genuine CSS 3D perspective card-flip reveals (`rotateY(180deg)`) and staggered 130ms cascade reveals on "Reveal All Plates".
    - Upgrade `DeckFanRibbon` with overlapping fanned Tarot cards and slot progress pips, and `SpreadSetupPanel` with mini pixel geometry schematics for each spread (`I / III / V / ±`).
    - Extend `CardPeekModal` with Previous/Next drawn-card navigation (buttons + Left/Right keyboard arrows) and inline orientation flip preview; add `/` search focus and one-click filter reset in `DeckBrowser`.
    - Add 100% browser-only `1080×1350` Canvas2D PNG reading-card export (`src/lib/reading-card-export.ts`) on both completed Altar readings and saved Grimoire entries.

## Consequences

- All 78 cards and the card back share one razor-readable, cache-busted museum engraving aesthetic across every viewport, theme, and Telegram surface.
- Aurelius reads as a genuinely alive, rock-steady pixel-art character with expressive state transitions instead of a bouncing 2-frame crop.
- Every page gains calm editorial hierarchy inspired by architectural observatories while preserving 100% of Arcanum's Obsidian Night / Daylight Vellum + Amethyst & Gold identity.
