# QA Report — v7 Multi-Pose Aurelius, Persistent 4-Track Lo-Fi Audio & Canonical Controls

- **Date:** 2026-12-31
- **Release:** v7 (`ADR 0009`)
- **Build:** Next.js 16.4.6 (Turbopack), `258/258` static routes
- **Targets verified:** Local production builds (`http://localhost:3109`, `http://localhost:3110`) & live production (`https://arcanum-fate.vercel.app`)

## Automated Quality Gates

| Check               | Result                                                               |
| ------------------- | -------------------------------------------------------------------- |
| `pnpm format:check` | PASS — all workspace files match Prettier formatting                 |
| `pnpm typecheck`    | PASS — `tsc --noEmit` (`0` errors)                                   |
| `pnpm lint`         | PASS — `eslint .` (`0` errors, `0` warnings)                         |
| `pnpm check:i18n`   | PASS — `ru`, `be`, `en` catalogues in exact parity (`251` strings)   |
| `pnpm test`         | PASS — `5` test files, `23/23` tests passing (deck, 4 audio tracks…) |
| `pnpm build`        | PASS — `258/258` localized static routes + API endpoints compiled    |

## Visual & Interactive Browser QA

- **Console errors:** `0` across all desktop, light-mode, language-switch, mobile, and Telegram Mini App flows.
- **Failed network requests (`status >= 400`):** `0` across all verified routes, sprites, and audio tracks.

### 1. Persistent 4-Track Lo-Fi Player (`window.__arcanumAudioEngine`)

- All 4 tracks render crisply in both desktop and `390×844` popovers:
    - `01 Mystic Draw` (`2:08`)
    - `02 Golden Horizon` (`2:51`)
    - `03 Velvet Eclipse` (`2:19`, HTTP `206 Partial Content`)
    - `04 Starlight Drift` (`2:24`, HTTP `206 Partial Content`)
- **Theme switch persistence (`Ночь` → `Пергамент`):** Playing `03 Velvet Eclipse` continued uninterrupted across theme toggle (`0:02 / 2:19` → `0:11 / 2:19`, equalizer active, pause state preserved).
- **Language switch persistence (`/ru` → `/en`):** Playing `04 Starlight Drift` continued uninterrupted across Next.js `[locale]` layout remount (`0:02 / 2:24` → `0:04 / 2:24` → `0:05 / 2:24`); `TelegramProvider` also re-asserts stored `data-theme` across locale transitions.
- **Route transition persistence (`/ru` → `/ru/deck` → `/ru`):** Playback and active track indicator persisted cleanly.

### 2. Glitch-Free Image-Only Multi-Pose Magician Aurelius (`160×240`)

- Verified `0` animated WebP `<img>` overlays and `0` `aurelius-anim-*.webp` network fetches.
- Tapping Aurelius smoothly cycled preloaded sprite-sheet frames (`--frame-idx`: `2 → 14 → 10`) with instant `0 ms` transitions inside the locked stone archway, displaying whispers and wand starburst SVG VFX cleanly.

### 3. Canonical Single Top-Bar Controls & Spacious Mobile Replies (`390×844` Telegram Mini App)

- Sticky `.tgUtilityBar` renders Lunar readout + compact Lo-Fi button + `RU` dropdown + Theme icon on one crisp row (`height: 52px`, zero horizontal overflow); 4-track popover fits `100%` inside `390px` (`x: 44.28..324.28`, `width: 280px`).
- Footer contains **zero** duplicate Language or Theme controls across desktop, mobile web, and Telegram Mini App (`footerButtonsCount: 0`).
- Direct Question reply (`.chatBubbleWizard` inside `.speechBubbleChat`) eliminates nested double-boxing and spans `100%` of the thread width (`300px` inside `375.2px` desktop-scrollbar viewport; `~315px` on overlay-scrollbar `390px` phones) with clean `3px` gold left accent rule and comfortable typography.
