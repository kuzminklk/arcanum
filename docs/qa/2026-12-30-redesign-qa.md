# v5 Nocturnal Pixel Arcana Consolidation & Redesign QA — 2026-12-30

Status: **PASS**  
Repository: <https://github.com/kuzminklk/arcanum> (`main`)  
Canonical URL: <https://arcanum-fate.vercel.app>

## 1. Local Quality Gates (`pnpm format:check && pnpm check && pnpm build`)

| Gate                        | Command                            | Result                                                                                           |
| --------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------ |
| Code formatting             | `pnpm format:check`                | `All matched files use Prettier code style!`                                                     |
| TypeScript strict           | `pnpm typecheck` (`tsc --noEmit`)  | `0` errors                                                                                       |
| ESLint + React 19 Compiler  | `pnpm lint` (`eslint .`)           | `0` errors, `0` warnings                                                                         |
| Trilingual catalogue parity | `pnpm check:i18n`                  | `✔ i18n catalogs are in sync (ru, be, en; 233 strings).`                                         |
| Unit & contract tests       | `pnpm test` (`vitest run`)         | `5/5` files, `22/22` tests passing (deck integrity, astrology localization, lunar, HMAC, oracle) |
| Production Next.js 16 build | `pnpm build`                       | `258/258` static pages pre-rendered + `/api/oracle` + `/api/telegram/*`                          |
| 16-bit Deck Art Pipeline    | `scripts/generate-tarot-art.py`    | `78` cards (`0` border anomalies, AR `0.554..0.584`) + `card-back.webp` (`0.59 MiB` total)       |
| Brand & Pixel Type Assets   | `scripts/generate-brand-assets.py` | Native pixel-grid Aurelius idle/casting sprites, OG plates, 54 pixel-type masks                  |

## 2. Live Browser QA (`http://localhost:3106` Production Build)

Verified across desktop (`1280×800` Night Obsidian & Daylight Vellum) and mobile (`390×844`, `ru` & `be`):

| Area                                                              | Scope Verified                                                                                                                                                                                                                                                                                                                                                                      | Result   |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| Desktop Dark Mode (`/ru`)                                         | Header, brand mark, custom SVG pixel icons (zero glossy OS emojis), accessible `PixelType` `aria-label`s, 3-step stepper, spread slot blueprint preview, `.section-contrast` Archival Vellum Codex showcase, spacious 3-row Observatory ledger, footer                                                                                                                              | **PASS** |
| Full Card Spread Ritual                                           | Smooth scroll below sticky header (`tabTop=100.1px > headerBottom=63.2px`), localized Russian 78-card `DeckFanRibbon` + scroll nudges + single inline auto-draw button, clean plate reveal, in-place `CardPeekModal` (`Escape` close preserving reading), 4-segment Elemental Balance Meter, emoji-free Russian monologue with clean grammar, Grimoire save, follow-up chip pruning | **PASS** |
| Direct Question & Handoff                                         | Multi-turn dialogue, auto-collapsing prompt chips disclosure, one-tap handoff (`Разложить карты по вопросу`) resetting any prior spread cleanly back to step `01` with the question pre-filled                                                                                                                                                                                      | **PASS** |
| Codex & Card Detail (`/ru/deck`, `/ru/deck/17-the-star`)          | Genitive Russian title (`Кодекс Семидесяти Восьми Арканов`), Element quick-filter (`78 → 19`), `Случайный Аркан` draw, `<dl>`/`<dd>` zero-indent alignment, localized astrology (`Водолей · ♒︎`), interactive 180° plate flip highlighting Reversed meaning                                                                                                                         | **PASS** |
| Grimoire (`/ru/grimoire`)                                         | Pixel card thumbnails (rotated 180° when reversed), spread & search filters, expandable follow-up Q&A `<details>` transcript, Copy, Telegram Share, JSON export & import, Clear controls                                                                                                                                                                                            | **PASS** |
| Secondary & 404 (`/ru/credits`, `/ru/privacy`, `/ru/nonexistent`) | Shared `PageHeader`, HTTP 404 with visible centered `PixelType` `<h1>` (`800×134.6px`), working Altar & Codex CTAs                                                                                                                                                                                                                                                                  | **PASS** |
| Daylight Vellum (`data-theme="light"`)                            | High-contrast dark ink on `#f4edde`, crisp pixel mood medallion on `WizardStage`, `.section-contrast` Codex band flipping to dark Obsidian Night Sanctuary (`#15121c`)                                                                                                                                                                                                              | **PASS** |
| Mobile (`390×844`, `/ru` & `/be`)                                 | Zero horizontal overflow (`375.2px` inside `390px`), compact top-header Language & Theme toggles (no full-page scroll required), clean Belarusian locale switch, non-truncating inputs, bottom pixel navigation dock                                                                                                                                                                | **PASS** |

## 3. Defects Found & Resolved During QA

1. **Collapsed 404 `PixelType` heading:** Added explicit `width: 100%` to `.copy` and `.titleWrap` in `src/components/ui/PageHeader.module.css` so centered flex alignment never collapses aspect-ratio CSS masks (`0×0px` → `800×134.6px`).
2. **Direct Question handoff with active spread:** Updated `handleDrawCardsForQuestion()` in `src/components/altar/RitualAltar.tsx` to reset prior spread state back to `phase = 'setup'` (`01`) before pre-filling the question.
3. **Duplicate `Trust fate` button during card picking:** Removed the redundant upper-row auto-draw button during `phase === 'picking'` so only the inline button inside `DeckFanRibbon` appears.
4. **Residual glyphs in oracle prose & verdict numeral:** Replaced `⚖` spread numeral with monochrome `±` in `src/content/tarot/spreads.ts` and replaced colour emojis inside Aurelius's prose with monochrome editorial ornaments (`✦`, `◈`, `↻`) in `src/lib/oracle-engine.ts` (covered by regex assertion in `tests/oracle-engine.test.ts`).
