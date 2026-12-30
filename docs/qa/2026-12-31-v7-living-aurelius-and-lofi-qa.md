# QA Report — v7 Living Multi-Pose Aurelius, Lo-Fi Observatory Audio & Canonical Controls

- **Date:** 2026-12-31
- **Release:** v7 (`ADR 0009`)
- **Build:** Next.js 16.4.6 (Turbopack), `258/258` static routes
- **Target verified:** Local production build (`http://localhost:3109`) & live production (`https://arcanum-fate.vercel.app`)

## Automated Quality Gates

| Check               | Result                                                              |
| ------------------- | ------------------------------------------------------------------- |
| `pnpm format:check` | PASS — all workspace files match Prettier formatting                |
| `pnpm typecheck`    | PASS — `tsc --noEmit` (`0` errors)                                  |
| `pnpm lint`         | PASS — `eslint .` (`0` errors, `0` warnings)                        |
| `pnpm check:i18n`   | PASS — `ru`, `be`, `en` catalogues in exact parity (`251` strings)  |
| `pnpm test`         | PASS — `5` test files, `23/23` tests passing (deck, audio, oracle…) |
| `pnpm build`        | PASS — `258/258` localized static routes + API endpoints compiled   |

## Visual & Interactive Browser QA (`localhost:3109`)

- **Console errors:** `0` across all desktop, light-mode, mobile, and Telegram Mini App flows.
- **Failed network requests (`status >= 400`):** `0` across all checked routes and assets.

### 1. Desktop Obsidian Night (`1280×800`)

- Sticky top bar sits on one crisp row (`height: 63.2px`): Brand + 4 nav links + Split Lo-Fi control (`Play/Pause` + `LO-FI ▾`) + Language dropdown + Theme button, zero wrapping or clipping.
- Magician Aurelius `2:3` stage (`192×288`) renders the complete border-free stone temple archway and carved crescent-moon altar with crisp `.pixelated` scaling.
- Tapping Aurelius mounts pixel-aligned `160×240` animated WebP spells (`/brand/aurelius-anim-{orb,cosmos,fire,galaxy}.webp?v=7`, HTTP `200`) seamlessly inside the locked archway while displaying whispered proverbs.
- Lo-Fi Music Player popover displays both tracks (`01 Mystic Draw` `2:08`, `02 Golden Horizon` `2:51`), Play/Pause, Prev/Next, seek scrubber, and Volume/Mute controls; selecting `Golden Horizon` loads `/audio/golden-horizon.mp3?v=1` (`206 Partial Content`, `audio/mpeg`), updates the header equalizer, and persists mounted `<audio>` uninterrupted across client route transitions (`/ru` → `/ru/deck` → `/ru`).
- Home Section `[02]` displays `/brand/magician-card.webp?v=7` at exact `3:4` (`306.8×409.1`), zero distortion.
- Footer contains **zero** duplicate Language or Theme buttons (`footerButtonsCount: 0`).

### 2. Desktop Daylight Vellum (`1280×800`, `data-theme="light"`)

- Verified crisp contrast across sticky Header, open Lo-Fi Music Player console (ochre-gold active row, high-contrast obsidian pause bars, amethyst volume slider), Language menu, and Magician Aurelius stage.

### 3. Mobile Web & Telegram Mini App (`390×844`)

- Standard mobile web (`390×844`): zero horizontal overflow (`375.2px <= 390px`); Brand + compact Lo-Fi button (`35.2×35.2`) + Language `RU` (`70.5×35.2`) + Theme icon (`34.8×35.2`) sit cleanly on one row; open Lo-Fi popover stays 100% inside the viewport (`left: 44.3px`, `right: 324.3px`, `width: 280px`).
- Telegram Mini App (`?tgWebAppData=1`, `html[data-telegram="true"]`): web `<header>` hidden, sticky `.tgUtilityBar` visible (`height: 52px`) with truncated Lunar readout + compact Lo-Fi button + `RU` + Theme icon on one crisp row, zero overflow; open Lo-Fi popover fits 100% inside `390px` (`x: 44.3..324.3`); Telegram `<footer>` has **zero** duplicate Language/Theme controls (`footerButtonsCount: 0`).

### 4. Ritual Flow (`1280×800`)

- Executed full **Card Spread** (`Shuffle & Draw` → `Let Fate Draw` → 3-card reveal + `03 Prophecy` reading → follow-up chip `"Какой практический шаг сделать первым?"`) cleanly with zero console or network errors.
