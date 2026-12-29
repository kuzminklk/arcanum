# Typography

- **Updated in v2 (2026-12-29):** See [ADR 0005](../decisions/0005-pixel-art-observatory-and-aurelius-first-flow.md). UI, buttons, nav, tags, eyebrows, and spread tabs now use self-hosted **Handjet** (variable `100–900`, SIL OFL 1.1, `public/fonts/handjet-*.woff2`, 24 KB total covering `ru`, `be` `ў`/`і`/`ё`, and `en`), and display mastheads/page titles use build-time **1-bit italic pixel-serif PNG alpha masks** rasterized from Cormorant Garamond via `scripts/generate-pixel-type.py` (`src/components/brand/PixelType.tsx`).

Status: updated to v2 (historical v1 stack notes below retained for reference)
Owner: designer
Related: [visual language](visual-language.md) | [image credits](image-credits.md) | [tokens](../../src/styles/tokens.css)

Arcanum («Арканум») pairs an editorial grimoire display hierarchy with crisp Cyrillic-first interface legibility across **Russian (`ru`)**, **Belarusian (`be`)**, and **English (`en`)**.

## Font families

Defined in [`src/styles/tokens.css`](../../src/styles/tokens.css) and loaded via `next/font/google` (with `cyrillic`, `cyrillic-ext`, and `latin` subsets) in the application shell and cached TTF binaries in `.cache/fonts/` for build-time Open Graph generation:

| Token            | Family                 | Weights / Styles           | Role                                                                                   |
| ---------------- | ---------------------- | -------------------------- | -------------------------------------------------------------------------------------- |
| `--font-display` | **Prata**              | `400` normal               | Sculptural high-contrast Didone display titles, Arcana names, hero & OG mastheads      |
| `--font-oracle`  | **Cormorant Garamond** | `400–700`, normal + italic | Stargazer Aurelius oracle readings, divinatory epigraphs, card synthesis, OG subtitles |
| `--font-sans`    | **Golos Text**         | `400–600` normal           | UI controls, spread instructions, encyclopaedia filters, buttons, form inputs, drawers |
| `--font-mono`    | **JetBrains Mono**     | `400–600` normal           | Roman numerals (`0`–`XXI`), astrological coordinates (`☉ ♈`), eyebrows, timestamps    |

### Why these four voices work together

1. **Prata** brings razor-sharp hairlines and teardrop terminals reminiscent of 18th- and 19th-century engraved title plates without sacrificing Cyrillic proportion. Used exclusively at `--text-xl` and above.
2. **Cormorant Garamond** gives Aurelius's readings the literary warmth of a printed folio rather than a generic chatbot bubble. At reading sizes (`1.05–1.35rem`), weight `500–600` preserves stroke clarity on both obsidian `#0b090e` and daylight vellum `#f4ecdd`.
3. **Golos Text** was engineered specifically for harmonious Cyrillic and Latin UI density, keeping mobile Telegram Mini App controls, badges, and drawers effortlessly legible down to `0.875rem`.
4. **JetBrains Mono** anchors the astronomical instrument layer: tracked uppercase eyebrows, Roman plate indices, and celestial aspect notation.

## Type scale

All components reference the fluid scale tokens in [`src/styles/tokens.css`](../../src/styles/tokens.css):

| Token         | Value                            | Typical voice    | Usage                                               |
| ------------- | -------------------------------- | ---------------- | --------------------------------------------------- |
| `--text-hero` | `clamp(2.15rem, 5.2vw, 4.1rem)`  | `--font-display` | Primary sanctuary masthead & major oracle titles    |
| `--text-3xl`  | `clamp(1.95rem, 4.2vw, 3.25rem)` | `--font-display` | Section & encyclopaedia headings                    |
| `--text-2xl`  | `clamp(1.55rem, 2.8vw, 2.2rem)`  | `--font-display` | Revealed card titles, spread completion headings    |
| `--text-xl`   | `1.35rem`                        | `--font-oracle`  | Aurelius verdict lead & synthesis pull-quotes       |
| `--text-lg`   | `1.125rem`                       | `--font-oracle`  | Oracle reading paragraphs & card divinatory prose   |
| `--text-base` | `1rem`                           | `--font-sans`    | Standard UI copy, question inputs, card summaries   |
| `--text-sm`   | `0.875rem`                       | `--font-sans`    | Buttons, filter chips, spread position descriptions |
| `--text-xs`   | `0.75rem`                        | `--font-mono`    | Uppercase instrument eyebrows, Roman numerals, tags |

## Cyrillic and Belarusian (`be`) coverage

Every typeface in the stack is verified for complete Russian, Belarusian, and English coverage:

- **Belarusian-specific graphemes:** Short U `ў` (`U+045E`) / `Ў` (`U+040E`), Dotted I `і` (`U+0456`) / `І` (`U+0406`), `ё` (`U+0451`) / `Ё` (`U+0401`), typographic apostrophe `’` (`U+2019`), guillemets `«…»` (`U+00AB`, `U+00BB`), em-dash `—` (`U+2014`), and middle dot `·` (`U+00B7`) are natively covered inside the standard `cyrillic` + `latin` Unicode ranges of Prata, Cormorant Garamond, Golos Text, and JetBrains Mono.
- **Automated `.notdef` verification:** [`scripts/generate-og.py`](../../scripts/generate-og.py) runs `verify_glyphs()` against every character of all localized strings (including `Таро і ШІ-Звездар Аўрэлій · 78 гравіраваных Арканаў`) before rendering `public/og/{ru,be,en}.png`, failing the build immediately if any glyph ever resolves to a `.notdef` fallback box.
- **Orthographic discipline:** Belarusian copy uses official Cyrillic orthography (`Наркамаўка` / contemporary literary standard matching Digital Belarus editorial guidelines) — never Latin Łacinka transliteration and never Ukrainian-specific glyph alternates.
- **Tracking & casing rules:**
    - Never apply positive letter-spacing to lowercase Cyrillic or Belarusian running text.
    - Uppercase tracking is reserved for `--font-display` mastheads (`0.03–0.05em`) and `--font-mono` instrument eyebrows (`0.10–0.15em`).
    - Belarusian and Russian strings run 15–25% wider than English equivalents; containers and flex rows must accommodate `be` strings without truncation or forced hyphenation.

## Licences

All four web/build fonts are open-source and licensed under the **SIL Open Font License, Version 1.1 (OFL-1.1)**, permitting commercial bundling, embedding, and raster image generation:

| Family             | Designer / Foundry                    | Licence     | Upstream                                                                  |
| ------------------ | ------------------------------------- | ----------- | ------------------------------------------------------------------------- |
| Prata              | Cyreal (Ivan Petrov)                  | SIL OFL 1.1 | [Google Fonts — Prata](https://fonts.google.com/specimen/Prata)           |
| Cormorant Garamond | Christian Thalmann (Catharsis)        | SIL OFL 1.1 | [CatharsisFonts/Cormorant](https://github.com/CatharsisFonts/Cormorant)   |
| Golos Text         | ParaType (Alexandra Korolkova et al.) | SIL OFL 1.1 | [Google Fonts — Golos Text](https://fonts.google.com/specimen/Golos+Text) |
| JetBrains Mono     | JetBrains (Philipp Nurullin et al.)   | SIL OFL 1.1 | [JetBrains/JetBrainsMono](https://github.com/JetBrains/JetBrainsMono)     |

System fallback fonts used only if offline build environments cannot populate `.cache/fonts/` (`Noto Serif Display`, `Noto Serif`, `DejaVu Serif`, `DejaVu Sans Mono`) are licensed under SIL OFL 1.1 and the Bitstream Vera / Arev permissive license respectively.

## Accessibility and Do / Don't

**Do**

- Use `Prata` solely for display headings (`h1`–`h3`, card titles) with `line-height: 1.08–1.18`.
- Set Aurelius's multi-paragraph oracle prose in `Cormorant Garamond` at `--text-lg` (`1.125rem`, `line-height: 1.62`) for comfortable contemplation on mobile screens.
- Keep `JetBrains Mono` instrument labels concise, uppercase, and paired with `--accent-text` or `--fg-dim` so contrast stays `≥ 4.59:1` in both themes.
- Test every layout at `200%` text zoom and narrow `360px` Telegram Mini App viewports.

**Don't**

- Don't set body paragraphs or tiny `12px` UI labels in `Prata` (its Didone hairlines are built for display sizes).
- Don't use synthetic faux-bold on `Prata`; rely on scale and vellum contrast (`--fg-strong`) for hierarchy.
- Don't letterspace lowercase Cyrillic (`а–я`, `ў`, `і`, `ё`) or force all-caps on multi-sentence oracle readings.
