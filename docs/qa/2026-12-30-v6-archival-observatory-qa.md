# v6 Archival Observatory & Living Pixel Arcana QA — 2026-12-30

Status: **PASS**  
Repository: <https://github.com/kuzminklk/arcanum> (`main`)  
Canonical URL: <https://arcanum-fate.vercel.app>

## 1. Local Quality Gates (`pnpm format:check && pnpm check && pnpm build`)

| Gate                        | Command                            | Result                                                                                                     |
| --------------------------- | ---------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Code formatting             | `pnpm format:check`                | `All matched files use Prettier code style!`                                                               |
| TypeScript strict           | `pnpm typecheck` (`tsc --noEmit`)  | `0` errors                                                                                                 |
| ESLint + React 19 Compiler  | `pnpm lint` (`eslint .`)           | `0` errors, `0` warnings                                                                                   |
| Trilingual catalogue parity | `pnpm check:i18n`                  | `✔ i18n catalogs are in sync (ru, be, en; 238 strings).`                                                   |
| Unit & contract tests       | `pnpm test` (`vitest run`)         | `5/5` files, `22/22` tests passing (including `?v=6` card cache-busting & asset contract check)            |
| Production Next.js 16 build | `pnpm build`                       | `258/258` static pages pre-rendered + `/api/oracle` + `/api/telegram/*`                                    |
| Archival Deck Art Pipeline  | `scripts/generate-tarot-art.py`    | `79` supersampled `360×620` WebP plates (`7.10 MiB`, AR `0.554..0.585`, `0` anomalies, `42` title plaques) |
| Living Aurelius & Brand Art | `scripts/generate-brand-assets.py` | 8-frame `1280×200` sprite sheet (`aurelius-sheet.webp`), 4:5 altar plates, OG plates, 54 masks             |

## 2. Live Browser QA (`http://localhost:3108` Production Build)

Verified across desktop (`1280×800` Obsidian Night & Daylight Vellum) and mobile (`390×844`):

| Area                                                | Scope Verified                                                                                                                                                                                                                                                                                                                      | Result   |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| Desktop Dark Hero & Observatory (`/ru`)             | Zero console errors; HTTP 200 on all `?v=6` cards, `aurelius-sheet.webp?v=6`, and `PixelType` masks; `h1#altar-heading` (`612×96px`) flanked by coordinates & `78 · RWS 1909`; 4:5 living Aurelius archway; spread blueprint SVG; archival contrast deck band; NOCTRA-inspired manifesto + 1px ledger; 3-column footer              | **PASS** |
| Full Card Spread Ritual + 3D Flip + Multi-Card Peek | Overlapping fanned 78-card ribbon + slot pips (`0/3` → `3/3`), staggered CSS 3D card-flip reveal on «Открыть все карты», Oracle reading + Elemental Balance + «Скачать PNG» action, `CardPeekModal` multi-card Prev/Next (`1/3` → `2/3`), inline orientation flip preview, `Escape` close                                           | **PASS** |
| Codex Consistency (`/ru/deck`)                      | All 78 cards (`00–21` Major + all 56 Minor including Wands) render in one unified, razor-readable `360×620` archival stipple-engraving style (`?v=6`); calm 1px rest frame + gold hover frame/crosshairs/`[↗]`; active filter tab keeps high-contrast dark ink on gold while hovered; «Сбросить фильтры» restores full 78-card grid | **PASS** |
| Card Detail (`/ru/deck/03-the-empress`)             | Crisp non-pixelated Empress archival plate (`336.8×580px`), smooth 180° interactive flip toggle, localized astrology                                                                                                                                                                                                                | **PASS** |
| Editorial Ledger (`/ru/credits`)                    | NOCTRA-inspired 1px hairline-ruled `[01]`–`[04]` archive rows render cleanly                                                                                                                                                                                                                                                        | **PASS** |
| Daylight Vellum (`data-theme="light"`)              | High-contrast obsidian `h1#altar-heading` (`612×96px`) on vellum, crisp Aurelius stage, dark Obsidian Night contrast Codex band                                                                                                                                                                                                     | **PASS** |
| Mobile (`390×844`, `/ru` & `/ru/deck`)              | Zero horizontal overflow (`375.2px <= 390px`) on both Altar and Codex, visible mobile `PixelType` (`343.2×50.7px`), complete 4:5 Aurelius altar, crisp 2-column Codex grid, sticky bottom dock                                                                                                                                      | **PASS** |

## 3. Defects Found & Resolved During QA

1. **Collapsed desktop `h1#altar-heading` inside 3-column masthead grid:** `PixelType.module.css` sized `.root` with `width: 100%`, which collapsed to `0px` inside a CSS Grid `auto` track. Fixed via `width: min(100%, var(--pt-w))` in `PixelType.module.css` and `width: var(--pt-w); max-width: 100%;` in `RitualAltar.module.css`, verified at `612×96px` in both Dark and Daylight Vellum modes.
2. **Active Codex filter tab hover contrast:** `.filterBtn:hover` out-ranked `.filterBtnActive`, turning hovered active tab text white on gold. Added `.filterBtnActive:hover` with `color: var(--accent-ink)` on `var(--accent-bright)`, verified high-contrast dark ink on bright gold.
