## About

### Description

«Арканум» (_Arcanum_) is a trilingual (`ru`, `be`, `en`) pixel-observatory Tarot Telegram Mini App and AI Magician crafted by [Digital Belarus](https://digital-belarus.by). Seekers step before a nocturnal observatory altar inside Telegram (or any web browser), choose between two clear rituals (**Card Spread** `I / III / V / ±` or **Direct Question**), draw from all **78 public-domain 1909 Pamela Colman Smith Tarot plates**, reveal upright and reversed cards with tactile 3D flips and native Telegram haptics, inspect and navigate across drawn plate lore in-place without leaving their reading, consult **Magician Aurelius** (`Аурелий` / `Аўрэлій`) brought to life on a glitch-free 20-frame 5-pose pixel-grid sprite sheet while listening to a persistent 4-track Lo-Fi observatory soundtrack (uninterrupted across theme, language, and route switches), export private `1080×1350` PNG reading cards on-device, browse the 78-card Codex with suit/element filters and interactive plate flip, and archive readings locally in a device-only Grimoire with JSON export/import. Contact: kuzminkdk@gmail.com · +375 29 850-79-80 · [Daniel Kuzmin](https://t.me/kuzminklk).

The visual language is **Nocturnal Pixel Arcana (v7 — Archival Observatory, Living Multi-Pose Arcana & Lo-Fi Audio)** — anchored by five pixel-locked border-free Magician altar poses and NOCTRA-inspired observatory restraint in **Obsidian Night** (`#121017` / `#e9e2cc`) and **Daylight Vellum** (`#f1e9d9` / `#121017`), with **strictly two accents**: **Alchemical Gold** (`#f0c43e` / `#745200`) and **Amethyst Purple** (`#9b63e8` / `#562b8f`). It pairs build-time **italic pixel-serif PNG alpha masks** (`PixelType`), self-hosted **Handjet** pixel UI typography, **Cormorant Garamond** oracle prose, **Golos Text** body/input legibility, a **custom integer-grid SVG pixel icon kit** (`PixelIcons.tsx`, zero OS emojis in UI chrome), a **20-frame 5-pose `160×240` pixel-grid Magician Aurelius** (`aurelius-sheet.webp?v=7` + SVG VFX), a persistent singleton **4-track Lo-Fi Observatory audio player** (`Mystic Draw`, `Golden Horizon`, `Velvet Eclipse`, `Starlight Drift`), canonical sticky top-bar preferences (Music + Language + Theme), and all 78 December 1909 _Rider–Waite–Smith_ plates rendered as unified, cache-busted (`?v=6`) **`360×620` Archival Stipple-Engraving WebP plates** preserving all 42 original 1909 English bottom titles cleanly inside precision-trimmed borders.

### Technologies

Development: Visual Studio Code, Antigravity Agent Team (Researcher, Designers, Core Developers)  
Framework: Next.js 16 (App Router), React 19, TypeScript (strict)  
Internationalisation: next-intl 4 — Russian (`ru`, default), Belarusian (`be`), English (`en`)  
Telegram Integration: Official Telegram Mini Apps WebApp SDK (`ready`, `expand`, `safeAreaInset`, `HapticFeedback`, `BackButton`, native share) + dual Telegram bots ([Алтарь «Арканум»](https://t.me/arcanum_fate_bot) Mini App launcher & [Звездочёт Аурелий](https://t.me/arcanum_aurelium_bot) AI Stargazer chat wizard)  
AI Oracle Engine: Hybrid stateless `/api/oracle` powered on server by DeepSeek (`DEEPSEEK_API_KEY`) plus a built-in zero-key Symbolic Arcana Synthesis Engine  
Styling & Icons: hand-written CSS Modules, CSS custom properties, semantic Night/Daylight design tokens, custom `crispEdges` SVG pixel icon kit  
Graphics: Python 3 + NumPy + Pillow supersampled archival stipple-engraving pipeline over public-domain 1909 Wikimedia Commons scans + 8-frame pixel-grid sprite sheet & pixel-serif mask generators  
Formatting and checks: Prettier, ESLint, TypeScript, Vitest, custom trilingual i18n parity script  
Deployment: Vercel (`kuzminklk-projects`)  
Version control: Git, GitHub

### Documentation

- [AGENTS.md](AGENTS.md) — project guide for artificial-intelligence agents
- [docs/specs](docs/specs) — feature specifications and acceptance criteria
- [docs/decisions](docs/decisions) — architecture decision records (`ADR 0001`–`0009`)
- [docs/design](docs/design) — visual language, typography and 1909 image credits
- [docs/content](docs/content) — trilingual policy, Belarusian Tarot glossary and Telegram ecosystem notes
- [docs/ops](docs/ops) — Vercel deployment and Telegram Mini App setup runbooks
- [docs/qa](docs/qa) — launch and redesign verification reports

## State

### Path

1. Audited `/digital-belarus/` and sibling conventions, including Telegram Web iframe CSP requirements and `pnpm` workspace configuration.
2. Verified the complete 78-card December 1909 _Rider–Waite–Smith_ ("Roses & Lilies") public-domain scan set on Wikimedia Commons and authored the complete trilingual (`ru`, `be`, `en`) 78-card compendium (234 statically generated card detail pages).
3. Implemented the hybrid `/api/oracle` AI Stargazer (live LLM adapter + deterministic Symbolic Arcana Synthesis Engine with astronomical lunar telemetry, elemental dignities, Yes/No polarity scales and multi-turn Q&A) and dual Telegram bot ecosystem (`@arcanum_fate_bot`, `@arcanum_aurelium_bot`, `@arcanum_fate`).
4. Launched production on Vercel (`arcanum`) — <https://arcanum-fate.vercel.app> ([docs/qa/2026-12-26-launch.md](docs/qa/2026-12-26-launch.md)).
5. Transitioned to pixel-art observatory aesthetics (`ADR 0005` & `ADR 0006`): Amethyst & Gold palette anchored to the Nano Banana 3 Magician plate, two-ritual Altar, Handjet + `PixelType` display masks.
6. **Consolidated v5 Pixel Observatory (`ADR 0007`):** Unified 3-voice typography, custom SVG pixel icon kit (`PixelIcons.tsx`), decomposed `RitualAltar` with 3-step stepper, `CardPeekModal`, visual elemental balance meter, mobile/Telegram top-bar controls, localized 78-card astrology, and upgraded `/deck`, `/deck/[slug]`, and `/grimoire`.
7. **Archival Observatory & Living Aurelius (`ADR 0008`):** Replaced coarse `120×206` yellow/purple pixel cards with unified, cache-busted (`?v=6`) **360×620 supersampled Archival Stipple-Engraving WebP plates** and a matching 180°-symmetric astrolabe card back across all 78 cards (`0` crop anomalies, all `42` original 1909 bottom titles preserved cleanly); applied NOCTRA-inspired observatory restraint (1px hairline-ruled ledgers, flanking hero coordinates, museum-grade `CardPlate` with `[↗]` cues, 3-column architectural footer); upgraded ritual UX with CSS 3D card-flip reveals, staggered cascade reveal, overlapping fanned deck + slot pips, spread geometry schematics, multi-card navigable `CardPeekModal` with inline flip preview, Codex `/` search + filter reset, and 100% browser-only `1080×1350` PNG reading-card export.
8. **Multi-Pose Aurelius, Singleton 4-Track Lo-Fi Audio & Canonical Controls (`ADR 0009`):** Upgraded Magician Aurelius to a glitch-free pixel-locked **20-frame 5-pose `160×240` (`2:3`) sprite sheet** (`idle`, `picking`, `shuffling`, `casting`, `speaking`) with instant tap pose cycling and synchronized SVG VFX; added a browser-singleton **4-track Lo-Fi Observatory Music Player** (`Mystic Draw`, `Golden Horizon`, `Velvet Eclipse`, `Starlight Drift`, paused by default, `localStorage` prefs only) that persists uninterrupted across theme switches, locale switches, and route transitions; consolidated Language, Theme, and Audio controls into one canonical sticky top bar (web `Header` / Telegram `.tgUtilityBar`), removed the duplicate footer switcher, and widened mobile dialogue reply spacing.

### Pages

| Route                    | Contents                                                                                                                                                    |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/{locale}`              | Modular Ritual Altar (Card Spread `I / III / V / ±` & Direct Question with Magician Aurelius) + contrasting 1909 Pixel Codex preview + Observatory overview |
| `/{locale}/deck`         | 78-Card Arcana Codex with Major/Suit tabs, Element quick-filters, instant search and Random Arcana draw                                                     |
| `/{locale}/deck/[slug]`  | 78 statically pre-rendered Arcana pages (`234` localized routes) with interactive 180° plate flipper, localized astrology, lore and Stargazer counsel       |
| `/{locale}/grimoire`     | Client-side `localStorage` reading journal with card thumbnails, search/spread filter, expandable Q&A transcripts, copy/share, JSON export & import         |
| `/{locale}/credits`      | Public attribution for Pamela Colman Smith & A. E. Waite (1909 PD), typography and studio pixel art                                                         |
| `/{locale}/privacy`      | Transparent zero-cookie, zero-analytics, stateless `/api/oracle` privacy policy                                                                             |
| `/api/oracle`            | Stateless POST endpoint for prophecies, direct questions and follow-up Stargazer dialogue (DeepSeek + Symbolic Engine)                                      |
| `/api/telegram`          | Health status & `?sync=1` synchronizer for both Telegram bots, avatars, commands and webhooks                                                               |
| `/api/telegram/arcanum`  | Webhook for [Алтарь «Арканум»](https://t.me/arcanum_fate_bot) (Telegram Mini App Altar launcher)                                                            |
| `/api/telegram/aurelium` | Webhook for [Звездочёт Аурелий](https://t.me/arcanum_aurelium_bot) (conversational AI Stargazer in DMs & [Гостиная](https://t.me/+mTKNNR-_xrk2OGQy))        |

### To-dos

- Expand seasonal spread rituals (Solstice & Equinox spreads)

## Usage

### Requirements

Node.js 24+, pnpm 11+, Python 3.10+ with NumPy & Pillow (for art regeneration only).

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

### Regenerate pixel art

```bash
python3 scripts/generate-pixel-type.py      # 54 PixelType serif display masks (ru/be/en)
python3 scripts/generate-tarot-art.py       # 78 360×620 archival stipple-engraving 1909 RWS plates + card back
python3 scripts/generate-brand-assets.py         # 20-frame 5-pose 160×240 Aurelius sprite sheet, 3:4 & 2:3 frames, icons, banners & mark.svg
python3 scripts/generate-og.py                   # per-locale Open Graph plates (ru, be, en)
python3 scripts/generate-telegram-assets.py # channel/group icons, post covers & 78 card JPEGs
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
messages/               ru.json (source), be.json, en.json — trilingual UI strings
public/
  audio/                4 ambient lo-fi MP3 tracks (mystic-draw, golden-horizon, velvet-eclipse, starlight-drift)
  cards/                78 360×620 supersampled archival stipple-engraving 1909 RWS .webp plates + card-back.webp
  brand/                mark.svg, magician-card.webp, aurelius-sheet.webp, aurelius-{idle,casting}.webp, bot icons & greetings
  cards-jpg/            78 static JPEG plates for Telegram Bot API sendPhoto
  fonts/                self-hosted Handjet variable woff2 subsets
  og/                   per-locale Open Graph images (ru.png, be.png, en.png)
  telegram/             editorial plates for Святилище (t.me/arcanum_fate) channel posts
  type/                 build-time 1-bit pixel-serif display PNG alpha masks (ru/be/en)
scripts/                i18n parity check, 16-bit tarot & brand art generators, pixel-type & Telegram scripts
src/app/
  [locale]/             locale layout; altar home, deck hub, 78 deck/[slug] routes,
                        grimoire, credits, privacy and localized 404
  api/oracle/           stateless hybrid LLM + Symbolic Arcana Synthesis endpoint
  api/telegram/         dual Telegram Bot webhooks & sync endpoint
src/components/
  altar/                modular RitualAltar, WizardStage, SpreadSetupPanel, DeckFanRibbon,
                        SpreadBoard, CardPeekModal, OracleReadingView, DirectAskPanel
  audio/                persistent AudioPlayerProvider & compact pixel-observatory MusicPlayer
  brand/                PixelType, PixelIcons, Sigils (pixel mark, suit & spread glyphs)
  deck/                 DeckBrowser (suit/element filters + Random Arcana), CardDetailInteractive (plate flip)
  grimoire/             GrimoireJournal (thumbnails, search/filter, expandable Q&A, JSON export/import)
  layout/               sticky Header, Telegram compact utility bar, mobile dock, PreferencesControls, Footer
  telegram/             Telegram WebApp SDK context, safe-area & theme sync
  ui/                   shared PageHeader & CardPlate primitives
src/content/tarot/      78-card manifest, localized astrology, spreads & trilingual lore
src/i18n/               routing, request config and navigation helpers
src/lib/                Oracle engine, lunar astronomy, Grimoire storage, local PNG card export, Telegram SDK/HMAC helpers, SEO
src/styles/             tokens.css, base.css, components.css, fonts.css
tests/                  Vitest unit & contract tests (deck, astrology, oracle, lunar, Telegram auth/chat)
docs/                   specs, decisions (ADR 0001–0009), design, content, ops, qa
```

## Content & language policy

User-facing content is Russian, Belarusian and English; code, comments and documentation are English. Russian is the primary source catalogue; Belarusian uses literary orthography (`ў`, `і`, `ё`, typographic apostrophe `’`) and traditional Arcana terminology documented in [docs/content/translation-notes.md](docs/content/translation-notes.md).

## Credits

Tarot illustrations adapted from the public-domain December 1909 first edition of the _Rider–Waite–Smith_ tarot deck, illustrated by **Pamela Colman Smith** (1878–1951) under the direction of **Arthur Edward Waite** (1857–1942), published in London by William Rider & Son (`Category:Rider-Waite tarot deck (Roses & Lilies)` on Wikimedia Commons, Public Domain). Signature Magician scene created in Nano Banana 3; 16-bit pixel-art processing, pixel icons, and software architecture by [Digital Belarus](https://digital-belarus.by); full attribution in [docs/design/image-credits.md](docs/design/image-credits.md) and on `/credits`. Typefaces: Handjet, Cormorant Garamond, and Golos Text (SIL Open Font License 1.1).

## License

MIT — see [LICENSE](LICENSE).
