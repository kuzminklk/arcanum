# AGENTS.md

## Goal

Maintain and extend **«Арканум»** (`Arcanum`) — a trilingual (`ru` default, `be`, `en`) pixel-observatory Tarot Telegram Mini App and AI Magician built in the **Nocturnal Pixel Arcana (v7 — Archival Observatory, Multi-Pose Living Arcana & Lo-Fi Audio)** design system. Visitors and Telegram Mini App users engage Magician **Aurelius** (`Аурелий` / `Аўрэлій`) through two focused rituals — **Card Spread** (`I / III / V / ±` from all **78 high-precision 1909 Pamela Colman Smith archival stipple-engraving plates**) or **Direct Question** — reveal drawn plates with tactile 3D card flips, inspect and step across drawn cards in-place without leaving their reading, listen to a persistent cross-route Lo-Fi observatory soundtrack (`Mystic Draw` & `Golden Horizon`), export private `1080×1350` PNG reading plates locally, browse the 78-card statically pre-rendered Codex (with suit/element filters, `/` search, filter reset, Random Arcana, and interactive reversed-plate flip), and archive readings locally in a browser-only Grimoire with JSON export/import, PNG export, and expandable Q&A transcripts.

There is no user database, no analytics, no cookies and no server-side storage of readings. Readings are presented honestly as symbolic reflection and cultural entertainment — never as medical, legal, financial or supernatural certainty.

## Stack

- Next.js 16 App Router, React 19, TypeScript strict, Turbopack.
- `next-intl` 4 for locale routing (`ru`, `be`, `en`), metadata and message catalogues (`localePrefix: 'always'`, `localeCookie: false`). Next.js 16 routing proxy lives in `src/proxy.ts`.
- Hand-written CSS Modules and semantic CSS custom properties (`src/styles/{tokens,base,components}.css`). No Tailwind, no external UI kit, no external icon library.
- Consolidated **Hybrid Pixel-Observatory 3-Voice Typography**:
    - **Display (`PixelType`)** — build-time 1-bit italic pixel-serif PNG alpha masks rasterized from Cormorant Garamond (`scripts/generate-pixel-type.py`, `public/type/{locale}/*.png`, `src/content/pixel-type.json`).
    - **Pixel UI, Headings, Navigation & Telemetry (`Handjet`)** — self-hosted variable woff2 (`public/fonts/handjet-*.woff2`, preloaded `cyrillic` + `latin`).
    - **Oracle Voice (`Cormorant Garamond`)** & **Readable Body / Form Inputs (`Golos Text`)** via `next/font/google`.
- Custom crisp integer-grid SVG pixel icon suite (`src/components/brand/PixelIcons.tsx` & `Sigils.tsx`) replacing OS colour emojis across all UI chrome.
- Reproducible Python 3 + NumPy + Pillow (+ GStreamer for animations) archival engraving & pixel-art pipeline (`scripts/generate-tarot-art.py`, `scripts/generate-brand-assets.py`, `scripts/generate-magician-animations.py`, `scripts/generate-pixel-type.py`, `scripts/generate-og.py`, `scripts/generate-telegram-assets.py`) transforming the public-domain December 1909 _Rider–Waite–Smith_ ("Roses & Lilies") deck into unified, cache-busted (`?v=6`) **360×620** supersampled Archival Stipple-Engraving WebP plates alongside a **20-frame 5-pose `160×240` (`2:3`) pixel-grid-aligned Magician Aurelius sprite sheet** (`aurelius-sheet.webp?v=7` from `scripts/sources/magician-{idle,picking,shuffling,casting,speaking}.jpg`), **4 silent pixel-aligned animated WebP spell clips** (`aurelius-anim-{fire,galaxy,cosmos,orb}.webp`), persistent Lo-Fi audio tracks (`public/audio/{mystic-draw,golden-horizon}.mp3`), circular-safe bot avatars, greeting banners, and localized Open Graph cards.
- Hybrid stateless AI Stargazer (`src/lib/oracle-engine.ts` + `POST /api/oracle`): activates server-side live LLM generation when `DEEPSEEK_API_KEY`, `ORACLE_API_KEY`, `GEMINI_API_KEY` or `OPENAI_API_KEY` is configured, and falls back seamlessly to a built-in deterministic-combinatorial Symbolic Arcana Synthesis Engine (astronomical lunar phase, elemental dignities, Major/Minor weight, polarity verdict, localized astrology, and multi-turn follow-up Q&A).
- Dual Telegram Bot architecture (`src/lib/telegram.ts`, `TelegramProvider`, `src/lib/telegram-bots.ts`, `src/lib/telegram-chat.ts`, `scripts/setup-telegram-bot.mjs`): [Алтарь «Арканум»](https://t.me/arcanum_fate_bot) (`ARCANUM_TELEGRAM_BOT_TOKEN`, `POST /api/telegram/arcanum`) launches and deep-links the Mini App Altar, while [Звездочёт Аурелий](https://t.me/arcanum_aurelium_bot) (`AURELIUM_TELEGRAM_BOT_TOKEN`, `POST /api/telegram/aurelium`) serves as the conversational AI Stargazer in private DMs and [Гостиная](https://t.me/+mTKNNR-_xrk2OGQy) (channel [Святилище](https://t.me/arcanum_fate)).
- Vitest for deck contracts, astrology localization, lunar astronomy, Telegram HMAC-SHA256 `initData` verification and Oracle engine logic.
- Deployment: Vercel (`kuzminklk-projects`, project `arcanum`, production URL <https://arcanum-fate.vercel.app>).

## Commands

```bash
pnpm dev                                   # local development, / redirects to /ru
pnpm build                                 # production build (250+ localized static routes + API)
pnpm start                                 # serve the production build
pnpm typecheck                             # tsc --noEmit
pnpm lint                                  # eslint .
pnpm check:i18n                            # message parity across ru/be/en
pnpm test                                  # vitest run
pnpm check                                 # typecheck + lint + check:i18n + test
pnpm format                                # prettier --write .
pnpm format:check                          # prettier --check .
python3 scripts/generate-pixel-type.py     # regenerate PixelType display masks & pixel-type.json
python3 scripts/generate-tarot-art.py      # regenerate 78 360×620 archival stipple-engraving plates & card back
python3 scripts/generate-brand-assets.py   # regenerate 20-frame 5-pose Aurelius sprite sheet, 3:4 & 2:3 plates, bot icons, banners & mark.svg
python3 scripts/generate-magician-animations.py # regenerate 4 silent 160×240 animated WebP spell clips from MP4 sources
python3 scripts/generate-og.py             # regenerate per-locale Open Graph plates
python3 scripts/generate-telegram-assets.py # regenerate Telegram icons, post covers & card JPEGs
```

## Conventions

**Language policy.** User-facing copy is Russian, Belarusian and English. Code, comments, commits, README, AGENTS and all documentation are English. Russian (`messages/ru.json` and `ru` lore) is the primary source; `be` (literary Belarusian with proper `ў`, `і`, `ё`, typographic apostrophe `’`, free of russisms) and `en` (British editorial spelling) mirror its structure and array lengths exactly.

**Content belongs in `messages/` and `src/content/tarot/`.** Do not hardcode user-facing copy in components. All 78 cards are defined once in `src/content/tarot/manifest.ts`, localized across `ru`, `be` and `en` in `src/content/tarot/*`, with astrological attributions localized via `formatAstrology()` (`src/content/tarot/astrology.ts`). Run `pnpm check` whenever editing catalogues or Arcana copy; run `python3 scripts/generate-pixel-type.py` whenever changing display headings.

**Structure and styling.** Compose shared primitives from `src/styles/components.css` (`.container`, `.section`, `.section-contrast`, `.on-paper`, `.grimoire-frame`, `.plate-ticks`, `.panel`, `.ledger-list`, `.ledger-row`, `.bracket-cue`, `.btn`, `.btn-gold`, `.btn-purple`, `.btn-purple-solid`, `.tag`, `.tag-gold`, `.tag-purple`, `.field`, `.eyebrow`, `.mono`, `.oracle-voice`) and UI primitives in `src/components/ui/` (`PageHeader`, `CardPlate`). Reference semantic tokens from `src/styles/tokens.css`; never hardcode colours, spacing or motion durations in component styles.

## Design rules — "Nocturnal Pixel Arcana" v7 (Archival Observatory, Living Multi-Pose Arcana & Lo-Fi Audio)

- Palette distilled from the border-free Nano Banana 3 Magician plate and NOCTRA observatory restraint: **Obsidian Night** (`#121017` base, `#1b1724` raised, `#252031` surface, `#e9e2cc` parchment text) and **Daylight Vellum** (`#f1e9d9` base, `#e6dbc5` raised, `#121017` obsidian ink), with **strictly two accents** calibrated to WCAG AA+: **Alchemical Gold** (`#f0c43e` / `#f3cc54` dark, `#745200` light) and **Amethyst Purple** (`#9b63e8` / `#c4a0f7` dark, `#562b8f` light).
- Full-width alternating sections use `.section-contrast`, which flips to warm Archival Vellum in Night mode and to Obsidian Night Sanctuary (`#15121c`) in Daylight mode so dark/light rhythm stays crisp across both themes.
- Strictly `0px` sharp corners, NOCTRA-inspired 1px hairline architectural ledgers (`.ledger-list`/`.ledger-row`) and `[↗]` cues (`PixelDiagonalArrowIcon`) on editorial surfaces, `2px` pixel frames and corner crosshairs (`.plate-ticks`) reserved for focal chambers and active/hovered plates, **custom SVG pixel icons** (`PixelIcons.tsx`, zero glossy OS emojis in UI chrome), self-hosted **Handjet** pixel UI typography, and build-time **italic pixel-serif PNG alpha masks** (`PixelType`). Apply `.pixelated` strictly to pixel-art sprites (`WizardStage`, `magician-card.webp`) and `PixelType` — keep high-precision archival Tarot plates smoothly rendered so fine 1909 linework stays razor crisp across all viewport widths. Never introduce glassmorphism blur, soft SaaS drop shadows, rounded cards, or rainbow accents.
- **Modular Ritual Altar (`src/components/altar/`):** Magician Aurelius stands center stage (`WizardStage`) inside his complete `2:3` temple archway on a **20-frame 5-pose `160×240` pixel-grid sprite sheet** (`aurelius-sheet.webp?v=7` — distinct locked-archway poses for `idle`, `picking`, `shuffling`, `casting`, and `speaking`, with levitating `∞` halo, flickering chalice fire, natural blink, illuminated casting runes) layered with **4 silent pixel-aligned full-motion animated WebP spell clips** (`aurelius-anim-{fire,galaxy,cosmos,orb}.webp?v=7`) triggered across ritual transitions and taps, plus a synchronized `160×240` SVG VFX layer and typewriter dialogue. The chamber organizes interaction into two tabs (**Card Spread** with 3-step stepper, pixel spread geometry blueprint, overlapping fanned 78-card `DeckFanRibbon` + slot pips, 3D card-flip `SpreadBoard` with staggered cascade reveal, multi-card navigable `CardPeekModal` with flip preview, elemental balance meter, browser-only `1080×1350` PNG reading-card export, and follow-up dialogue; and **Direct Question** with multi-turn chat and one-tap spread handoff).
- **Persistent Lo-Fi Observatory Audio (`src/components/audio/`):** `AudioPlayerProvider` mounts inside `src/app/[locale]/layout.tsx` so ambient lo-fi playback (`Mystic Draw` & `Golden Horizon`, paused by default) persists uninterrupted across route changes while storing only `{trackIndex, volume, muted}` in `localStorage` (`arcanum-audio-v1`). `MusicPlayer` lives alongside `PreferencesControls` (Language & Theme) in **one single canonical sticky top bar** (`Header` on web, sticky `.tgUtilityBar` inside Telegram Mini App) — never duplicated in `Footer.tsx`.
- Imagery is exclusively the reproducible 1909 Pamela Colman Smith public-domain deck processed into unified, cache-busted (`CARD_ASSET_VERSION = '6'`) `360×620` supersampled Archival Stipple-Engraving WebP plates (preserving all 42 original 1909 bottom titles cleanly inside precision-trimmed borders), the border-free 4:5 **Nano Banana 3 Magician** centerpiece (`scripts/sources/magician-nb3.jpg`), and studio-generated observatory assets (`public/brand/*`). Always bump `CARD_ASSET_VERSION` when regenerating cards because `/cards/*` uses `immutable` caching. Document every visual source in `docs/design/image-credits.md` and on `/[locale]/credits`.

**Telegram Mini App framing & SDK.** Keep `Content-Security-Policy: frame-ancestors 'self' https://web.telegram.org https://*.telegram.org;` in `next.config.ts` (see [ADR 0002](docs/decisions/0002-telegram-mini-app-framing-and-sdk.md)). Respect `--safe-top`, `--safe-bottom` and `--content-safe-top` CSS variables from `Telegram.WebApp`. Inside Telegram (`html[data-telegram='true']`), hide the web top bar and surface the sticky compact observatory utility bar (lunar telemetry + compact Lo-Fi audio, language, and theme switchers) alongside the bottom navigation dock. Do not modify `@sun_priest_bot`.

**Accessibility.** One `h1` per page, semantic landmarks, skip link first in tab order, `PixelType` emitting both `aria-label` and `.sr-only` real text, visible gold focus outlines, accessible `PreferencesControls` names, keyboard/Escape-closable `CardPeekModal`, `aria-live="polite"` status updates, WCAG AA+ contrast across both modes, and `prefers-reduced-motion: reduce`.

**Security and privacy.** No cookies, no analytics, no database. Theme (`arcanum-theme`), Lo-Fi player preferences (`arcanum-audio-v1`), and saved readings (`arcanum-grimoire-v1`) live strictly in browser `localStorage`. `/api/oracle` and `/api/telegram/*` are stateless and never log prompts or keys. Never commit `.env*` or credentials under `~/.config/`.

**Git.** Commit in **atomic, revertible English blocks** (`chore`, `feat(design)`, `feat(content)`, `feat(oracle)`, `feat(app)`, `docs`) so any logical slice can be reverted cleanly. Every commit must pass `pnpm check`. Do not commit `.next`, `node_modules`, `.env*`, `.cache` or `.vercel`. This repository is a submodule of `kuzminklk/artificial-intelligence` at `web/telegram/arcanum` (which in turn is a submodule of `kuzminklk/computer-science`). After pushing commits on `main`, update and push the submodule pointer in `artificial-intelligence` and then in `computer-science`.

**Commit trailers.** Every AI-authored commit ends with two Git trailers after a blank line:

```text
Agent: Antigravity
Model: Gemini Neon (XHigh)
```

Use the actual harness and model that produced future commits, placing effort/tier and role qualifiers in parentheses. Never add trailers on behalf of a human author and do not duplicate trailers when amending.

**Deployment (Vercel).** Follow [docs/ops/vercel-deployment.md](docs/ops/vercel-deployment.md): push verified commits on `main` to `https://github.com/kuzminklk/arcanum` and verify production on <https://arcanum-fate.vercel.app> across `/ru`, `/be`, `/en`, `/ru/deck`, sampled card pages, `/ru/grimoire`, `/ru/credits`, `/ru/privacy` and `POST /api/oracle`.

## Documentation map

- `docs/specs` — behaviour and acceptance criteria for the Ritual Altar, Oracle engine, i18n and accessibility.
- `docs/decisions` — architecture decision records (context, decision, consequences).
- `docs/design` — "Nocturnal Pixel Arcana" visual language, typography and 1909 RWS public-domain image credits.
- `docs/content` — trilingual translation policy, Belarusian Tarot glossary and Telegram ecosystem notes.
- `docs/ops` — Vercel deployment and Telegram Mini App / BotFather runbooks.
- `docs/qa` — launch and redesign verification reports.
