## About

### Description

«Арканум» (_Arcanum_) is a trilingual (`ru`, `be`, `en`) Tarot Telegram Mini App and AI Stargazer crafted by [Digital Belarus](https://digital-belarus.vercel.app). Seekers step before an engraved nocturnal altar inside Telegram (or any web browser), choose from four ritual spreads, shuffle and draw from all **78 public-domain 1909 Pamela Colman Smith Tarot plates**, reveal upright and reversed cards with native Telegram haptics, and consult **Stargazer Aurelius** (`Аурелий` / `Аўрэлій`) — a hybrid artificial-intelligence oracle with multi-turn follow-up dialogue, astronomical lunar phase awareness, and a local browser-only Grimoire reading journal. Contact: kuzminkdk@gmail.com · +375 29 850-79-80 · [Daniel Kuzmin](https://t.me/kuzminklk).

The visual language is **Nocturnal Pixel Arcana v3 — Amethyst & Gold** (anchored by the border-free Nano Banana 3 pixel-art Magician plate and inspired by NOCTRA Observatory and sibling Digital Belarus) — an atmospheric pixel-art observatory in **Obsidian Night** (`#121017` / `#e9e2cc`) and **Daylight Vellum** (`#f0e7d6` / `#121017`), with **strictly two accents**: **Alchemical Gold** (`#f0c43e` / `#7a5700`) and **Amethyst Purple** (`#9b63e8` / `#5b2e96`). It pairs self-hosted **Handjet** pixel UI typography with build-time **italic pixel-serif PNG alpha masks** (`PixelType`), animated hooded Magician **Aurelius** (`idle` / `casting` frames + typewriter reply + mood badge), **two clear Altar rituals** (Card Spread `I / III / V / ±` with unified monologue, or Direct Question dialogue), and all 78 first-edition 1909 _Rider–Waite–Smith_ plates rendered as crisp, denoised 16-bit pixel-art WebP (`90×154` ×4 NEAREST, `0.27 MiB` total).

### Technologies

Development: Visual Studio Code, Antigravity Agent Team (Lead Architect, Visual Designer, Tarot Lore Researcher, Core Developers)  
Framework: Next.js 16 (App Router), React 19, TypeScript (strict)  
Internationalisation: next-intl 4 — Russian (`ru`, default), Belarusian (`be`), English (`en`)  
Telegram Integration: Official Telegram Mini Apps WebApp SDK (`ready`, `expand`, `safeAreaInset`, `HapticFeedback`, `BackButton`, native share) + dual Telegram bots ([Алтарь «Арканум»](https://t.me/arcanum_fate_bot) Mini App launcher & [Звездочёт Аурелий](https://t.me/arcanum_aurelium_bot) AI Stargazer chat wizard)  
AI Oracle Engine: Hybrid stateless `/api/oracle` powered on server by DeepSeek (`DEEPSEEK_API_KEY`) plus a built-in zero-key Symbolic Arcana Synthesis Engine  
Styling: hand-written CSS Modules, CSS custom properties, semantic design tokens  
Graphics: Python 3 + Pillow gilded etching generator over public-domain 1909 Wikimedia Commons scans, custom inline SVG alchemical sigils  
Formatting and checks: Prettier, ESLint, TypeScript, Vitest, custom i18n parity script  
Deployment: Vercel (`kuzminklk-projects`)  
Version control: Git, GitHub

### Documentation

- [AGENTS.md](AGENTS.md) — project guide for artificial-intelligence agents
- [docs/specs](docs/specs) — feature specifications and acceptance criteria
- [docs/decisions](docs/decisions) — architecture decision records
- [docs/design](docs/design) — visual language, typography and 1909 image credits
- [docs/content](docs/content) — trilingual policy and Belarusian Tarot glossary
- [docs/ops](docs/ops) — Vercel deployment and Telegram Mini App setup runbooks
- [docs/qa](docs/qa) — launch and production verification reports

## State

### Path

Built in Antigravity (`Gemini Carbon (High, Orchestrator)`) as a coordinated researcher, designer and developer team aligned with the `/digital-belarus/` sibling conventions.

1. Audited `/digital-belarus/`, `/rubens/`, `/brows/` and `/telegram/retro-game/` conventions, including Telegram Web iframe CSP requirements and `pnpm` supply-chain workspace settings
2. Verified the complete 78-card December 1909 _Rider–Waite–Smith_ ("Roses & Lilies") public-domain scan set on Wikimedia Commons
3. Designed the **Nocturnal Arcana** gilded grimoire token system (Night Ink + Daylight Vellum + alchemical gold spice) and generated 78 gilded `.webp` card etchings, card back, Aurelius astrolabe portrait, brand icons and localized Open Graph plates
4. Authored the complete 78-card trilingual (`ru`, `be`, `en`) Tarot compendium (234 statically generated card detail pages) and synchronized UI message catalogues
5. Implemented the hybrid `/api/oracle` AI Stargazer (live LLM adapter + deterministic-combinatorial Symbolic Arcana Synthesis Engine with astronomical lunar telemetry, elemental dignities, Yes/No polarity scales and multi-turn follow-up chat)
6. Built the tactile Telegram Mini App Ritual Altar (cryptographic shuffle, 78-card fan picker, 3D plate flip with haptics, local `localStorage` Grimoire journal, Telegram share and `/api/telegram` Bot webhook)
7. Verified with `pnpm check` (TypeScript, ESLint, i18n parity, Vitest), published to GitHub (`kuzminklk/arcanum`, renamed from `kuzminklk/tarot`) and launched production on Vercel (`arcanum`) — <https://arcanum-fate.vercel.app> (`dpl_FFMzNe5aYGHJGjhqXQaKzDMnuncZ`, verified in [docs/qa/2026-12-26-launch.md](docs/qa/2026-12-26-launch.md))
8. Redesigned as **Nocturnal Pixel Arcana (v2)** — 4×4 Bayer pixel-art 1909 plates (`0.56 MiB` lossless WebP), Handjet + italic pixel-serif `PixelType` display masks, Aurelius-first animated wizard stage, consolidated unified oracle monologue, and refreshed pixel-art Telegram avatars, icons, OG cards, and post covers ([ADR 0005](docs/decisions/0005-pixel-art-observatory-and-aurelius-first-flow.md))
9. Consolidated into **Amethyst & Gold (v3)** — unified two-accent design system distilled from the owner-supplied Nano Banana 3 Magician plate, streamlined two-ritual Altar (Card Spread vs. Direct Question), dedicated bot `/start` greeting banners, and atomic Telegram post cover + caption + button synchronization ([ADR 0006](docs/decisions/0006-amethyst-gold-system-and-two-rituals.md))

### Pages

| Route                    | Contents                                                                                                                                             |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/{locale}`              | Ritual Altar (two clear rituals: Card Spread `I / III / V / ±` & Direct Question dialogue with Magician Aurelius) + 2-part editorial overview        |
| `/{locale}/deck`         | 78-Card Arcana Compendium with Major/Suit tabs and instant search                                                                                    |
| `/{locale}/deck/[slug]`  | 78 statically pre-rendered Arcana pages (`234` localized routes) with upright/reversed meanings, symbolism and Stargazer counsel                     |
| `/{locale}/grimoire`     | Client-side `localStorage` reading journal with JSON export and purge controls                                                                       |
| `/{locale}/credits`      | Public attribution for Pamela Colman Smith & A. E. Waite (1909 PD), typography and studio art                                                        |
| `/{locale}/privacy`      | Transparent zero-cookie, zero-analytics, stateless `/api/oracle` privacy policy                                                                      |
| `/api/oracle`            | Stateless POST endpoint for prophecies and follow-up Stargazer dialogue (DeepSeek + Symbolic Engine)                                                 |
| `/api/telegram`          | Health status & `?sync=1` synchronizer for both Telegram bots, avatars, commands and webhooks                                                        |
| `/api/telegram/arcanum`  | Webhook for [Алтарь «Арканум»](https://t.me/arcanum_fate_bot) (Telegram Mini App Altar launcher)                                                     |
| `/api/telegram/aurelium` | Webhook for [Звездочёт Аурелий](https://t.me/arcanum_aurelium_bot) (conversational AI Stargazer in DMs & [Гостиная](https://t.me/+mTKNNR-_xrk2OGQy)) |

### To-dos

- Add optional shareable PNG reading-card export for Telegram Stories
- Expand seasonal spread rituals (Solstice & Equinox spreads)

## Usage

### Requirements

Node.js 24+, pnpm 11+, Python 3.10+ with Pillow (for art regeneration only).

### Install

```bash
pnpm install
```

### Run

```bash
pnpm dev          # http://localhost:3000 → redirects to /ru
```

### Build

```bash
pnpm build        # production build, 250+ localized static routes + API endpoints
pnpm start        # serve the production build
```

### Check

```bash
pnpm check        # typecheck + lint + locale parity + unit tests
pnpm format       # write Prettier formatting
```

### Regenerate art

```bash
python3 scripts/generate-tarot-art.py     # 78 gilded 1909 RWS plates + card back + Aurelius seal
python3 scripts/generate-brand-assets.py  # mark.svg, favicon.ico and app icons
python3 scripts/generate-og.py            # per-locale Open Graph plates (ru, be, en)
```

### Connect the Telegram Bots

```bash
ARCANUM_TELEGRAM_BOT_TOKEN="<arcanum-app-bot-token>" \
AURELIUM_TELEGRAM_BOT_TOKEN="<aurelium-wizard-bot-token>" \
APP_URL="https://arcanum-fate.vercel.app" \
SET_WEBHOOK=1 \
node scripts/setup-telegram-bot.mjs
```

### Visit

Production: <https://arcanum-fate.vercel.app>

The app is deployed on Vercel (project `arcanum`, team `kuzminklk-projects`) and linked to `kuzminklk/arcanum`. See [docs/ops/vercel-deployment.md](docs/ops/vercel-deployment.md) and [docs/ops/telegram-mini-app.md](docs/ops/telegram-mini-app.md).

### Clone

```bash
git clone https://github.com/kuzminklk/arcanum
```

## Structure

```text
messages/               ru.json (source), be.json, en.json — every UI string
public/
  cards/                78 gilded 1909 RWS .webp plates + card-back.webp
  brand/                mark.svg, wizard-aurelius.webp, arcanum-bot-icon.png, aurelium-bot-icon.png
  cards-jpg/            78 static JPEG plates for Telegram Bot API sendPhoto
  og/                   per-locale Open Graph images (ru.png, be.png, en.png)
  telegram/             editorial plates for Святилище (t.me/arcanum_fate) channel posts
scripts/                i18n parity check, tarot etching pipeline, brand/OG generators, Telegram bot setup
src/app/
  [locale]/             locale layout; altar home, deck hub, 78 deck/[slug] routes,
                        grimoire, credits, privacy and localized 404
  api/oracle/           stateless hybrid LLM + Symbolic Arcana Synthesis endpoint
  api/telegram/         Telegram Bot webhook launching the Mini App
src/components/
  altar/                interactive RitualAltar (shuffle, fan, 3D flip, Stargazer chat)
  brand/                inline SVG alchemical marks, astrolabe divider and suit glyphs
  deck/                 filterable 78-card DeckBrowser
  grimoire/             localStorage GrimoireJournal
  layout/               sticky Header, mobile TMA dock, editorial Footer
  telegram/             Telegram WebApp SDK context, safe-area & theme sync
src/content/tarot/      78-card manifest, spread definitions and trilingual Arcana lore
src/i18n/               routing, request config and navigation helpers
src/lib/                Oracle engine, lunar astronomy, Telegram SDK/HMAC helpers, SEO
src/styles/             tokens.css, base.css, components.css
tests/                  Vitest unit & contract tests (deck, oracle, lunar, Telegram auth)
docs/                   specs, decisions, design, content, ops, qa
```

## Content & language policy

User-facing content is Russian, Belarusian and English; code, comments and documentation are English. Russian is the primary source catalogue; Belarusian uses literary orthography (`ў`, `і`, `ё`) and traditional Arcana terminology documented in [docs/content/translation-notes.md](docs/content/translation-notes.md).

## Credits

Tarot illustrations adapted from the public-domain December 1909 first edition of the _Rider–Waite–Smith_ tarot deck, illustrated by **Pamela Colman Smith** (1878–1951) under the direction of **Arthur Edward Waite** (1857–1942), published in London by William Rider & Son (`Category:Rider-Waite tarot deck (Roses & Lilies)` on Wikimedia Commons, Public Domain). Gilded nocturnal plate processing, astrolabe emblems and software architecture by [Digital Belarus](https://digital-belarus.vercel.app); full attribution in [docs/design/image-credits.md](docs/design/image-credits.md) and on the public `/credits` page. Typefaces: Prata, Cormorant Garamond, Golos Text and JetBrains Mono (SIL Open Font License).

## License

MIT — see [LICENSE](LICENSE).
