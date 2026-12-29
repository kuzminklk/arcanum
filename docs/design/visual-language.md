# Visual language

- **Updated in v3 (2026-12-29):** See [ADR 0006](../decisions/0006-amethyst-gold-system-and-two-rituals.md). The live v3 design system consolidates all tokens, 79 Tarot plates, brand assets, bot greetings, and channel covers into **one unified two-accent system — Amethyst & Gold** — distilled directly from the owner-supplied Nano Banana 3 Magician plate: Obsidian Night `#121017` (`#1b1724` raised, `#252031` surface, `#e9e2cc` parchment text), Daylight Vellum `#f0e7d6` (`#e5dac4` raised, `#121017` ink), **Gold** (`#f0c43e` / `#ffd966` dark, `#7a5700` light), and **Amethyst** (`#9b63e8` / `#bc96f5` dark, `#5b2e96` light, `#53335f` deep). The legacy v2 multi-accent tokens (`azure`, `cinnabar`, `sage`) have been removed.

Status: updated to v3 (historical v1 notes below retained for reference)
Owner: designer
Related: [typography](typography.md) | [image credits](image-credits.md) | [tokens](../../src/styles/tokens.css) | [manifest](../../src/content/tarot/manifest.ts)

> An astronomical grimoire in two modes — nocturnal obsidian ink and daylight archival vellum — illuminated with one burnished alchemical gold spice.

Arcanum («Арканум») rejects generic purple-neon fortune-teller tropes, glossy glassmorphism, and rounded SaaS cards. Instead, every card, spread mat, astrolabe seal, and Open Graph plate is treated as a 17th-century copperplate observatory engraving paired with Pamela Colman Smith's December 1909 _Rider–Waite–Smith_ pen-and-ink linework, unified through a deterministic 4-stop Gilded Nocturnal Etching pipeline.

## Principles

1. **Obsidian ink, archival vellum, and one alchemical gold spice.** Deep obsidian `#0b090e`, warm vellum (`#faf4e8` / `#f2e9d8` / `#e3d5bc`), and alchemical gold (`#d4a838` / `#e2ba52`, paired with burnished ochre-gold `#7a5600` for accessible text and indices on daylight surfaces). No purple neon, cyan glow, or multi-hue gradients exist anywhere in the product.
2. **Night Ink and Daylight Vellum modes.** Night Ink (`:root`, `[data-theme='dark']`) is the primary sanctuary atmosphere (`#0b090e` base, `#120f18` raised panels, `#1a1523` surface steps). Daylight Vellum (`[data-theme='light']`) flips cleanly to warm parchment (`#f4ecdd` base, `#ebe0cc` raised, `#e3d5bc` surface) while preserving all engraved gilded cards as self-contained obsidian-framed plates. Both adapt seamlessly to Telegram Mini App `themeParams` or explicit user override.
3. **Engraved linework is the craft.** All 78 Tarot cards pass through one deterministic monochrome-to-gilded LUT pipeline with crisp 1 px double plate hairlines and 9 px corner astrolabe ticks. Vector graphics (`mark.svg`, `card-back.webp`, `wizard-aurelius.webp`) are constructed mathematically from compass rings, armillary ellipses, degree graduations, lunar crescents, and sharp octagrams.
4. **Astronomical instrument, not mysticism cliché.** Coordinates, Roman numerals, planetary/elemental sigils (`☉`, `☽`, `🜂`, `🜄`, `🜁`, `🜃`), degree ticks, and 1 px meridian rules provide quiet authority.
5. **Telegram Mini App ergonomics first.** Controls respect `--safe-top`, `--safe-bottom`, and `--content-safe-top` insets, maintain ≥ 44 × 44 px tap targets on narrow viewports (360–430 px), and keep total visual weight fast over mobile networks (`7.94 MiB` across all 80 WebP plates, ~100 KiB per card).

## Palette

Raw colour primitives and semantic surface tokens live in [`src/styles/tokens.css`](../../src/styles/tokens.css). Components consume semantic tokens exclusively so Night Ink and Daylight Vellum switch without per-component overrides.

| Token             | Night (`:root` / `[data-theme='dark']`) | Daylight (`[data-theme='light']`) | Role                                                           |
| ----------------- | --------------------------------------- | --------------------------------- | -------------------------------------------------------------- |
| `--bg`            | `#0b090e`                               | `#f4ecdd`                         | primary sanctuary / page surface                               |
| `--bg-raised`     | `#120f18`                               | `#ebe0cc`                         | raised reading drawer, spread stage, modal panel               |
| `--bg-surface`    | `#1a1523`                               | `#e3d5bc`                         | interactive card slot, input field, chip surface               |
| `--bg-alt`        | `#f2e9d8`                               | `#e3d5bc`                         | alternating vellum callout / contrast band                     |
| `--fg`            | `#efe6d5`                               | `#120f16`                         | primary body and oracle prose                                  |
| `--fg-strong`     | `#faf4e8`                               | `#07050a`                         | display headings, card titles, active emphasis                 |
| `--fg-dim`        | `#cabda6`                               | `#393240`                         | secondary descriptions, reversed-meaning notes                 |
| `--muted`         | `#9c8f7a`                               | `#62584d`                         | timestamps, astrological captions, passive labels              |
| `--accent`        | `#d4a838`                               | `#d4a838`                         | alchemical gold primary button fills, active borders, seals    |
| `--accent-bright` | `#e2ba52`                               | `#c59724`                         | corner astrolabe ticks, hover highlights, active star nodes    |
| `--accent-ink`    | `#0b090e`                               | `#120f16`                         | high-contrast ink text placed on `--accent` gold fills         |
| `--accent-text`   | `#e2ba52`                               | `#7a5600`                         | accessible gold/ochre text, Roman indices, eyebrows (WCAG AA+) |
| `--line`          | `rgba(239, 230, 213, 0.16)`             | `rgba(18, 15, 22, 0.16)`          | subtle structural 1 px dividers                                |
| `--line-strong`   | `rgba(239, 230, 213, 0.34)`             | `rgba(18, 15, 22, 0.34)`          | emphasized panel outlines and ghost controls                   |
| `--line-gold`     | `rgba(212, 168, 56, 0.44)`              | `rgba(122, 86, 0, 0.42)`          | sacred spread slots, oracle frame rules, astrolabe hairlines   |
| `--grain-opacity` | `0.028`                                 | `0.018`                           | subtle archival paper/engraving film grain                     |

### WCAG 2.1 contrast verification

All foreground/background token pairs pass **WCAG 2.1 AA** (`≥ 4.5:1` for normal text), with primary and secondary reading pairs exceeding **WCAG AAA** (`≥ 7.0:1`):

| Mode            | Pair                              | Foreground | Background | Ratio       | Grade |
| --------------- | --------------------------------- | ---------- | ---------- | ----------- | ----- |
| Night Ink       | `--fg` on `--bg`                  | `#efe6d5`  | `#0b090e`  | **16.00:1** | AAA   |
| Night Ink       | `--fg-strong` on `--bg`           | `#faf4e8`  | `#0b090e`  | **18.09:1** | AAA   |
| Night Ink       | `--fg-dim` on `--bg`              | `#cabda6`  | `#0b090e`  | **10.70:1** | AAA   |
| Night Ink       | `--muted` on `--bg`               | `#9c8f7a`  | `#0b090e`  | **6.25:1**  | AA    |
| Night Ink       | `--accent-text` on `--bg`         | `#e2ba52`  | `#0b090e`  | **10.74:1** | AAA   |
| Night Ink       | `--accent-text` on `--bg-surface` | `#e2ba52`  | `#1a1523`  | **9.68:1**  | AAA   |
| Night Ink       | `--accent-ink` on `--accent`      | `#0b090e`  | `#d4a838`  | **8.93:1**  | AAA   |
| Daylight Vellum | `--fg` on `--bg`                  | `#120f16`  | `#f4ecdd`  | **16.18:1** | AAA   |
| Daylight Vellum | `--fg-strong` on `--bg`           | `#07050a`  | `#f4ecdd`  | **17.28:1** | AAA   |
| Daylight Vellum | `--fg-dim` on `--bg`              | `#393240`  | `#f4ecdd`  | **10.50:1** | AAA   |
| Daylight Vellum | `--muted` on `--bg`               | `#62584d`  | `#f4ecdd`  | **5.92:1**  | AA    |
| Daylight Vellum | `--accent-text` on `--bg`         | `#7a5600`  | `#f4ecdd`  | **5.66:1**  | AA    |
| Daylight Vellum | `--accent-text` on `--bg-surface` | `#7a5600`  | `#e3d5bc`  | **4.59:1**  | AA    |
| Daylight Vellum | `--accent-ink` on `--accent`      | `#120f16`  | `#d4a838`  | **8.55:1**  | AAA   |

### Forbidden

- Raw `#d4a838` or `#e2ba52` text on Daylight Vellum backgrounds (always use `--accent-text`, which resolves to `#7a5600` burnished ochre-gold).
- Purple, violet, indigo, cyan, or rainbow gradients, neon drop-shadows, or `backdrop-filter: blur(...)` glass cards.
- Soft pill buttons or large rounded card corners (`--radius` is strictly `1px`).
- Unprocessed full-colour RWS scans mixed alongside gilded plates.

## Gilded Nocturnal Etching pipeline

All raster imagery is produced deterministically by [`scripts/generate-tarot-art.py`](../../scripts/generate-tarot-art.py) so every card in the 78-card deck shares one unmistakable tonal signature:

1. **Aspect fit (`360 × 620`).** High-resolution December 1909 _Roses & Lilies_ scans are fitted cleanly to `360 × 620` (`9:15.5` Tarot proportion) using `Image.Resampling.LANCZOS`.
2. **Ink linework extraction.** Scans convert to 8-bit luminance (`L`), followed by `ImageOps.autocontrast(cutoff=1)` and `ImageFilter.UnsharpMask(radius=1.1, percent=120, threshold=2)` to crisp Pamela Colman Smith's pen crosshatching without halo ringing.
3. **4-stop Gilded Nocturnal Etching LUT.** Luminance `0..255` maps piecewise-linearly across four archival stops:
    - `0 → rgb(11, 9, 14)` (`#0b090e` obsidian ink — pen outlines and deep shadow)
    - `88 → rgb(58, 43, 28)` (`#3a2b1c` antique umber — engraved half-shadow)
    - `176 → rgb(186, 145, 68)` (`#ba9144` burnished alchemical gold-bronze — midtones)
    - `255 → rgb(244, 234, 213)` (`#f4ead5` luminous vellum — highlights and celestial rays)
4. **Engraved plate border.** An 8 px solid `#0b090e` outer margin eliminates scanner-edge bleed and carries:
    - `1 px` alchemical gold hairline (`#d4a838`) at `inset 5 px`
    - `2 px` obsidian moat (`inset 6..7 px`)
    - `1 px` warm vellum hairline (`#e3d5bc`) at `inset 8 px`
    - `9 px` bright astrolabe gold corner ticks (`#e2ba52`) with `2 px` outward vernier spurs at all four corners.
5. **Reversible card back (`public/cards/card-back.webp`).** Combines a rotationally symmetrized 1909 _Roses & Lilies_ botanical watermark inside an `inset 22 px` sanctuary frame with `4×` supersampled Pillow geometry: concentric 72-tick astrolabe degree rings, interlocking octagram, 8-pointed compass star, vellum philosopher's diamond, and four meridian lunar phase medallions (waxing, full, eclipsed/new, waning). Because the design is 180°-symmetric, face-down cards never leak upright vs. reversed orientation prior to reveal.
6. **Stargazer Aurelius seal (`public/brand/wizard-aurelius.webp`).** A `480 × 480` studio-owned generative engraving (`1920 × 1920` `4×` supersampled) depicting Aurelius's Celestial Astrolabe & All-Seeing Astral Seal: 144-tick zodiacal limb with 12 vellum house cusps, tilted elliptical armillary rings, northern crescent moon, radiant 12-ray compass star, and Vesica Piscis astral eye core.

## Geometry, layout, and motion

- **Architectural corners (`--radius: 1px`).** Panels, spread slots, drawers, and buttons use razor-sharp `1px` radii, structured by `1px` hairlines (`--line`, `--line-gold`) and optional corner astrolabe ticks.
- **Container & rhythm.** Desktop web shell caps at `--container: 1320px` (`--container-narrow: 920px` for reading prose and encyclopaedia sheets), `--gutter: clamp(1rem, 3.2vw, 2.75rem)`, `--section-y: clamp(3rem, 6.5vw, 6.25rem)`, `--header-h: 3.75rem`. Inside Telegram mobile WebViews, views lock cleanly to single-column touch stages padded by `--safe-top` and `--safe-bottom`.
- **Instrument motion.** Transitions feel like brass astrolabe rings settling into place — never bouncy springs or glowing pulses:

| Token / Motion | Value                            | Usage                                                     |
| -------------- | -------------------------------- | --------------------------------------------------------- |
| `--dur-fast`   | `180ms`                          | button ink inversions, focus rings, chip selection, hover |
| `--dur`        | `380ms`                          | drawer reveal, tab cross-fade, underline draw             |
| `--dur-slow`   | `680ms`                          | 3D Tarot card `rotateY(180deg)` reveal flip, spread deal  |
| `--ease-out`   | `cubic-bezier(0.22, 1, 0.36, 1)` | all spatial and flip transitions                          |

- **Reduced motion.** Under `prefers-reduced-motion: reduce`, 3D `rotateY` card flips degrade gracefully to a fast `180ms` opacity swap and film-grain shifts freeze completely.

## Do / Don't

**Do**

- Consume semantic CSS custom properties from `src/styles/tokens.css` (`--bg`, `--fg`, `--accent-text`, `--line-gold`).
- Keep Tarot plates at their native `360:620` (`18:31`) aspect ratio so the 1 px outer gold/vellum border never distorts.
- Pair reversed card states (`rotate(180deg)`) with an explicit localized textual badge (`Перевёрнутая` / `Перавернутая` / `Reversed`) so orientation is never communicated visually alone.
- Regenerate cards, icons, and Open Graph plates exclusively through the deterministic Python scripts in `scripts/`.

**Don't**

- Don't add drop-shadows, neon auras, or rounded `16px` borders around Tarot cards; the double gold/vellum engraved border already frames every plate.
- Don't set gold text using `--accent` on light surfaces — always use `--accent-text` (`#7a5600` in Daylight Vellum).
- Don't letterspace lowercase Cyrillic/Belarusian copy or place small body text over busy card engravings.
- Don't edit generated `.webp`, `.png`, `.ico`, or `.svg` assets by hand.

## Source of truth and regeneration

| Concern                              | File / Command                                                                                                                                 |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Palette, type scale, spacing, motion | [`src/styles/tokens.css`](../../src/styles/tokens.css)                                                                                         |
| Canonical 78-card manifest & slugs   | [`src/content/tarot/manifest.ts`](../../src/content/tarot/manifest.ts)                                                                         |
| 78 cards, card-back & Aurelius seal  | `python3 scripts/generate-tarot-art.py` → `public/cards/`, `public/brand/wizard-aurelius.webp`                                                 |
| Brand mark, favicon & PWA/iOS icons  | `python3 scripts/generate-brand-assets.py` → `public/brand/mark.svg`, `public/favicon.ico`, `public/icon-*.png`, `public/apple-touch-icon.png` |
| Localized Open Graph plates          | `python3 scripts/generate-og.py` → `public/og/{ru,be,en}.png`                                                                                  |
| Provenance & public-domain record    | [image-credits.md](image-credits.md)                                                                                                           |
