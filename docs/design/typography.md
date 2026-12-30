# Typography — Hybrid Pixel-Observatory 3-Voice Stack (v5)

Status: active (v5)  
Owner: designer  
Related: [visual language](visual-language.md) | [image credits](image-credits.md) | [tokens](../../src/styles/tokens.css) | [ADR 0007](../decisions/0007-pixel-observatory-consolidation-and-design-system.md)

Arcanum («Арканум») uses a disciplined **3-voice typography system** across Russian (`ru`), Belarusian (`be`), and English (`en`), replacing the fragmented 5-font v1/v2 mix (unused `Prata` and redundant `JetBrains Mono` have been removed).

## Font voices

| Role                                                           | Voice / Family                                                  | Delivery                                                                                    | CSS Variable                                    |
| -------------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Monumental mastheads & page/section H1/H2                      | **PixelType** (1-bit italic Cormorant Garamond PNG alpha masks) | Build-time static masks (`public/type/{locale}/*.png`) via `scripts/generate-pixel-type.py` | `PixelType` component                           |
| Pixel UI, nav, buttons, tags, telemetry, indices, card titles  | **Handjet** (variable `100–900`)                                | Self-hosted `public/fonts/handjet-*.woff2` (`cyrillic` & `latin` preloaded in `<head>`)     | `--font-pixel`, `--font-display`, `--font-mono` |
| Stargazer Aurelius oracle prose, card epithets & detail titles | **Cormorant Garamond** (`400–600`, normal + italic)             | `next/font/google` (`cyrillic` + `latin`)                                                   | `--font-oracle`                                 |
| Readable body descriptions, card lore & form inputs            | **Golos Text** (`400–600`)                                      | `next/font/google` (`cyrillic` + `latin`)                                                   | `--font-sans`                                   |

## Rules & Cyrillic / Belarusian discipline

- **Accessible `PixelType` headings:** `PixelType` mounts both `aria-label={text}` on its semantic heading tag (`h1`/`h2`) and an `.sr-only` text span so assistive technologies and SEO crawlers always see real localized copy.
- **Tabular indices & coordinates:** All `[01]` indices, plate counters, and lunar telemetry apply `font-variant-numeric: tabular-nums` and restrained tracking (`0.04–0.06em`) so bracketed numbers never split into uneven gaps.
- **Belarusian (`be`) coverage:** `Handjet`, `Cormorant Garamond`, and `Golos Text` natively support `ў`/`Ў`, `і`/`І`, `ё`/`Ё`, guillemets `«…»`, and typographic apostrophe `’`.
- **Monochrome astronomical glyphs:** Zodiac signs in `formatAstrology()` (`src/content/tarot/astrology.ts`) append `\uFE0E` (text presentation selector) so browsers render crisp monochrome glyphs in `currentColor` rather than glossy OS emojis.
- **Licences:** Handjet, Cormorant Garamond, and Golos Text are licensed under **SIL Open Font License 1.1 (OFL-1.1)**.
