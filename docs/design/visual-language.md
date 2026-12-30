# Visual language — Nocturnal Pixel Arcana (v7)

Status: active (v7 — Archival Observatory, Multi-Pose Animated Aurelius & Lo-Fi Audio)  
Owner: designer  
Related: [typography](typography.md) | [image credits](image-credits.md) | [tokens](../../src/styles/tokens.css) | [ADR 0006](../decisions/0006-amethyst-gold-system-and-two-rituals.md) | [ADR 0007](../decisions/0007-pixel-observatory-consolidation-and-design-system.md) | [ADR 0008](../decisions/0008-archival-stipple-plates-living-aurelius-and-noctra-polish.md) | [ADR 0009](../decisions/0009-multi-pose-animated-aurelius-lofi-player-and-canonical-controls.md)

> A nocturnal 16-bit pixel-art observatory in two calibrated modes — Obsidian Night and Daylight Vellum — anchored by the Nano Banana 3 Magician plate and illuminated with strictly two accents: Alchemical Gold and Amethyst Purple.

## Principles

1. **Two calibrated modes, strictly two accents.** Obsidian Night (`#121017` base, `#1b1724` raised, `#252031` surface, `#e9e2cc` parchment text) and Daylight Vellum (`#f1e9d9` base, `#e6dbc5` raised, `#121017` obsidian ink) paired with **Alchemical Gold** (`#f0c43e` / `#f3cc54` dark, `#745200` light) and **Amethyst Purple** (`#9b63e8` / `#c4a0f7` dark, `#562b8f` light). Zero rainbow accents, zero neon gradients, zero soft glass blur.
2. **True dark/light band alternation in both themes.** Alternating showcase sections use `.section-contrast`: in Night mode, `.section-contrast` flips to warm Archival Vellum (`#efe6d4`); in Daylight mode, it flips to Obsidian Night Sanctuary (`#15121c`) so contrast and rhythm remain dramatic in both modes.
3. **Architectural observatory restraint + pixel craft.** Strictly `0px` sharp corners (`--radius: 0px`), NOCTRA-inspired 1px hairline-ruled ledgers (`.ledger-list`, `.ledger-row`) and `[↗]` diagonal pixel arrow cues (`PixelDiagonalArrowIcon`) on passive editorial surfaces, reserving `2px` pixel frames (`--border-pixel`), crisp pixel drop-offsets (`box-shadow: 4px 4px 0 0 var(--pixel-shadow)`), and corner crosshairs (`.plate-ticks`) for hero chambers, active cards, and hover/focus states. Pair build-time `PixelType` masks and custom integer-grid SVG pixel icons (`PixelIcons.tsx`) with nearest-neighbour `.pixelated` rendering strictly on Aurelius's pixel sprite and pixel masks.
4. **Unified `360×620` Archival Stipple-Engraving 1909 Tarot pipeline.** All 78 December 1909 _Rider–Waite–Smith_ plates are precision-trimmed inside their printed ink borders (stripping flatbed scanner shadows while keeping all 42 original 1909 bottom title plaques unclipped), denoised against paper dust without softening ink linework, and supersampled (`464×810 → 348×608` + 6px observatory frame → `360×620`, WebP quality 84, versioned `?v=6`) in continuous Obsidian, Archival Vellum, Warm Stone, Twilight Amethyst, and Burnished Gold ramps with subtle 2px ordered micro-stipple texture and a matching 180°-symmetric astrolabe card back.
5. **Telegram Mini App ergonomics & canonical controls first.** Respect `--safe-top`, `--safe-bottom`, and `--content-safe-top`, maintain comfortable tap targets, and place **Lo-Fi Audio + Language + Theme** once in the sticky top bar (`Header` on web, sticky `.tgUtilityBar` inside Telegram Mini App) alongside the sticky bottom dock — never duplicated in the footer.

## Palette & WCAG AA+ tokens

Defined in [`src/styles/tokens.css`](../../src/styles/tokens.css):

| Token           | Obsidian Night (`dark`)     | Daylight Vellum (`light`) | Role                                                       |
| --------------- | --------------------------- | ------------------------- | ---------------------------------------------------------- |
| `--bg`          | `#121017`                   | `#f1e9d9`                 | primary page surface                                       |
| `--bg-raised`   | `#1b1724`                   | `#e6dbc5`                 | raised panels, cards, altar frame                          |
| `--bg-surface`  | `#252031`                   | `#dbd0b8`                 | hover & active surface steps                               |
| `--bg-inset`    | `#0a080e`                   | `#f7f1e4`                 | form inputs, pixel mood medallion                          |
| `--fg`          | `#e9e2cc`                   | `#121017`                 | primary body & oracle prose                                |
| `--fg-strong`   | `#faf5e8`                   | `#0a080e`                 | display titles, active emphasis                            |
| `--fg-dim`      | `#d1c6b0`                   | `#382f42`                 | secondary descriptions                                     |
| `--muted`       | `#a59bad`                   | `#5a4f63`                 | metadata, timestamps, passive labels                       |
| `--accent`      | `#f0c43e`                   | `#e5b72f`                 | Alchemical Gold primary fills, active borders              |
| `--accent-ink`  | `#121017`                   | `#121017`                 | high-contrast text on `--accent` gold fills                |
| `--accent-text` | `#f3cc54`                   | `#745200`                 | accessible gold/ochre text & indices (WCAG AA+)            |
| `--purple`      | `#9b63e8`                   | `#6f3db3`                 | Amethyst secondary accent (Direct Ask, reversed tags, Q&A) |
| `--purple-ink`  | `#121017`                   | `#faf5e8`                 | ink text on solid Amethyst buttons                         |
| `--purple-text` | `#c4a0f7`                   | `#562b8f`                 | accessible Amethyst text & labels (WCAG AA+)               |
| `--line`        | `rgba(233, 226, 204, 0.16)` | `rgba(18, 16, 23, 0.17)`  | subtle 1px structural rules                                |
| `--line-strong` | `rgba(233, 226, 204, 0.34)` | `rgba(18, 16, 23, 0.34)`  | emphasized panel & control borders                         |
| `--line-gold`   | `rgba(240, 196, 62, 0.52)`  | `rgba(116, 82, 0, 0.50)`  | grimoire frames, card slots, active highlight rules        |

## Shared UI primitives

- **CSS primitives (`src/styles/components.css`):** `.container`, `.container-narrow`, `.section`, `.section-contrast`, `.on-paper`, `.grimoire-frame`, `.plate-ticks`, `.panel`, `.ledger-list`, `.ledger-row`, `.bracket-cue`, `.btn`, `.btn--sm`, `.btn-gold`, `.btn-purple`, `.btn-purple-solid`, `.tag`, `.tag-gold`, `.tag-purple`, `.field`, `.link-underline`, `.eyebrow`, `.mono`, `.coord`, `.oracle-voice`, `.status-dot`.
- **Shared React primitives (`src/components/ui/` & `src/components/brand/`):** `PageHeader`, `CardPlate`, `PixelType`, `PixelIcons`, `Sigils` (`AlchemicalMark`, `SpreadPixelIcon`, `SuitGlyph`, `AstrolabeDivider`).

## Forbidden

- Glossy OS colour emojis inside web/Mini App buttons, tabs, metadata specs, or mood badges (use `PixelIcons.tsx` and monochrome `\uFE0E` astrological glyphs; emojis remain only in plain-text Telegram bot messages/shares).
- Raw `#f0c43e` or `#ffd966` text on Daylight Vellum backgrounds (always use `--accent-text`).
- Glassmorphism blur, soft SaaS drop shadows, rounded card radii (`--radius` is strictly `0px`), or third accent hues outside Gold & Amethyst.
- Editing generated raster assets by hand instead of updating Python generators under `scripts/`.
