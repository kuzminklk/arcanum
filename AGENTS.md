# AGENTS.md

## Goal

Maintain and extend **«Арканум»** (`Arcanum`) — a trilingual (`ru` default, `be`, `en`) Tarot Telegram Mini App and AI Stargazer built in the **Gilded Engraved Grimoire ("Nocturnal Arcana")** visual language. Visitors and Telegram Mini App users choose one of four signature spreads, shuffle and draw from all **78 engraved 1909 Pamela Colman Smith Tarot plates**, flip upright and reversed cards with native Telegram haptics, receive a structured prophecy and multi-turn follow-up dialogue from **Stargazer Aurelius** (`Аурелий` / `Аўрэлій`), browse the 78-card statically pre-rendered Arcana Compendium, and save readings locally in a browser-only Grimoire journal.

There is no user database, no analytics, no cookies and no server-side storage of readings. Readings are presented honestly as symbolic reflection and cultural entertainment — never as medical, legal, financial or supernatural certainty.

## Stack

- Next.js 16 App Router, React 19, TypeScript strict, Turbopack.
- `next-intl` 4 for locale routing (`ru`, `be`, `en`), metadata and message catalogues (`localePrefix: 'always'`, `localeCookie: false`). Next.js 16 routing proxy lives in `src/proxy.ts`.
- Hand-written CSS Modules and CSS custom properties (`src/styles/{tokens,base,components}.css`). No Tailwind, no UI kit, no animation or icon library.
- Self-hosted build-time Google fonts via `next/font/google`: **Prata** (display headings & Arcana titles), **Cormorant Garamond** (Stargazer prophecy voice & italic epithets), **Golos Text** (interface & compact mobile copy), **JetBrains Mono** (indices, coordinates, lunar telemetry).
- Reproducible Python 3 + Pillow generative art pipeline (`scripts/generate-tarot-art.py`, `scripts/generate-brand-assets.py`, `scripts/generate-og.py`, `scripts/generate-telegram-assets.py`) transforming the public-domain December 1909 _Rider–Waite–Smith_ ("Roses & Lilies") deck from Wikimedia Commons into gilded nocturnal `.webp` / `.jpg` plates (`public/cards/*.webp`, `public/cards-jpg/*.jpg`) alongside studio-generated astrolabe/brand engravings, circular-safe bot avatars and localized Open Graph cards.
- Hybrid stateless AI Stargazer (`src/lib/oracle-engine.ts` + `POST /api/oracle`): automatically activates server-side live LLM generation when `DEEPSEEK_API_KEY`, `ORACLE_API_KEY`, `GEMINI_API_KEY` or `OPENAI_API_KEY` is configured, and falls back seamlessly to a built-in deterministic-combinatorial Symbolic Arcana Synthesis Engine (astronomical lunar phase, elemental dignities, Major/Minor weight, polarity verdict and context-aware follow-up Q&A).
- Dual Telegram Bot architecture (`src/lib/telegram.ts`, `TelegramProvider`, `src/lib/telegram-bots.ts`, `src/lib/telegram-chat.ts`, `scripts/setup-telegram-bot.mjs`): [Алтарь «Арканум»](https://t.me/arcanum_fate_bot) (`ARCANUM_TELEGRAM_BOT_TOKEN`, `POST /api/telegram/arcanum`) launches and deep-links the Mini App Altar, while [Звездочёт Аурелий](https://t.me/arcanum_aurelium_bot) (`AURELIUM_TELEGRAM_BOT_TOKEN`, `POST /api/telegram/aurelium`) serves as the conversational AI Stargazer Aurelius in private DMs and [Гостиная](https://t.me/+mTKNNR-_xrk2OGQy) (channel [Святилище](https://t.me/arcanum_fate)). `GET /api/telegram` provides status checks and `?sync=1` live webhook/menu/avatar synchronization.
- Vitest for deck contracts, lunar astronomy, Telegram HMAC-SHA256 `initData` verification and Oracle engine logic.
- Deployment: Vercel (`kuzminklk-projects`).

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
python3 scripts/generate-tarot-art.py      # fetch/cache 1909 RWS scans & generate 78 gilded plates
python3 scripts/generate-brand-assets.py   # regenerate mark.svg, favicon and app icons
python3 scripts/generate-og.py             # regenerate per-locale Open Graph images
```

## Conventions

**Language policy.** User-facing copy is Russian, Belarusian and English. Code, comments, commits, README, AGENTS and all documentation are English. Russian (`messages/ru.json` and `ru` lore) is the primary source; `be` (literary Belarusian with proper `ў`, `і`, `ё`, free of russisms) and `en` mirror its structure and array lengths exactly.

**Content belongs in `messages/` and `src/content/tarot/`.** Do not hardcode user-facing copy in components. All 78 cards are defined once in `src/content/tarot/manifest.ts` and localized across `ru`, `be` and `en` in `src/content/tarot/*`. Run `pnpm check` whenever editing catalogues or Arcana copy.

**Structure and styling.** Compose shared primitives from `src/styles/components.css` (`.container`, `.section`, `.on-paper`, `.grimoire-frame`, `.plate-ticks`, `.panel`, `.btn`, `.btn-gold`, `.tag`, `.tag-gold`, `.field`, `.eyebrow`, `.mono`, `.oracle-voice`) and semantic tokens from `src/styles/tokens.css`. Never hardcode colours, spacing or motion durations in component styles.

## Design rules — "Nocturnal Pixel Arcana" v3 (Amethyst & Gold System)

- Palette distilled directly from the signature Magician plate: Obsidian Night (`#121017`, `#1b1724` raised, `#252031` surface, `#e9e2cc` parchment text) and Daylight Vellum (`#f0e7d6`, `#e5dac4` raised, `#121017` obsidian ink), with **strictly two accents** calibrated to WCAG AA+: **Alchemical Gold** (`#f0c43e` / `#ffd966` dark, `#7a5700` light) and **Amethyst Purple** (`#9b63e8` / `#bc96f5` dark, `#5b2e96` light, `#53335f` deep).
- Alternating surfaces use `.on-paper` so vellum bands retain crisp contrast across both themes.
- Strictly `0px` sharp pixel corners, `2px` bevelled borders, pixel corner ticks, `.pixelated` nearest-neighbour rendering, self-hosted **Handjet** pixel UI typography, and build-time **italic pixel-serif PNG alpha masks** (`PixelType`). Never introduce glassmorphism blur, soft SaaS drop shadows, rounded cards, or rainbow accents.
- **Two solid rituals & unified Aurelius voice:** Magician Aurelius stands center stage in `WizardStage` with two pixel-aligned animation frames (`aurelius-idle.webp`, `aurelius-casting.webp`), blinking gold/amethyst status dots, single mood badge, tap whispers, and typewriter reply animation. The Ritual Chamber offers exactly two ritual tabs: **Card Spread** (`I / III / V / ±` with unified flowing monologue `unifiedMessage`) and **Direct Question** (multi-turn dialogue thread with one-tap transition to card draw).
- Imagery is exclusively the reproducible 1909 Pamela Colman Smith public-domain deck processed into unified Amethyst & Gold 16-bit pixel-art lossless `.webp` plates (`public/cards/*.webp`, `90×154` ×4 NEAREST, `0.27 MiB` total, auto-trimmed and denoised), the border-free owner-provided **Nano Banana 3 Magician** centerpiece (`scripts/sources/magician-nb3.jpg` → `public/brand/magician-card.webp`, animated Aurelius frames, bot icons & greeting banners), and studio-generated observatory assets (`public/brand/*`). Document every visual source in `docs/design/image-credits.md` and on `/[locale]/credits`.

**Telegram Mini App framing & SDK.** Unlike standalone marketing sites that send `X-Frame-Options: DENY`, this app must render inside Telegram Web (`web.telegram.org`) iframes as well as mobile WebViews. Keep `Content-Security-Policy: frame-ancestors 'self' https://web.telegram.org https://*.telegram.org;` in `next.config.ts` (see [ADR 0002](docs/decisions/0002-telegram-mini-app-framing-and-sdk.md)). Respect `--safe-top`, `--safe-bottom` and `--content-safe-top` CSS variables populated from `Telegram.WebApp.safeAreaInset` and `contentSafeAreaInset`. Do not modify `@sun_priest_bot` («Жрец Солнца», dedicated to `@digital_belarus_sun`); bind a dedicated Tarot bot via `scripts/setup-telegram-bot.mjs`.

**Accessibility.** One `h1` per page, semantic landmarks, skip link first in tab order, visible gold focus outlines, accessible `ThemeSwitcher` name containing its visible state label + action (`aria-pressed`), `aria-live="polite"` for shuffle/prophecy/chat updates, WCAG AA contrast across Night Ink and Daylight Vellum, and `prefers-reduced-motion: reduce` disabling 3D card flips, riffle motion and film grain.

**Security and privacy.** No cookies, no analytics, no database. Theme (`arcanum-theme`) and saved readings (`arcanum-grimoire-v1`) live strictly in browser `localStorage`. `/api/oracle` and `/api/telegram/*` are stateless and never log prompts or keys. Never commit `.env*` or credentials under `~/.config/`.

**Git.** Commit in **atomic, revertible English blocks** (`chore`, `feat(design)`, `feat(content)`, `feat(oracle)`, `feat(app)`, `docs`) so any logical slice can be reverted cleanly. Every commit must pass `pnpm check`. Do not commit `.next`, `node_modules`, `.env*`, `.cache` or `.vercel`. This repository is a submodule of `kuzminklk/artificial-intelligence` at `web/telegram/arcanum` (which in turn is a submodule of `kuzminklk/computer-science`). After pushing commits on `main`, update and push the submodule pointer in `artificial-intelligence` and then in `computer-science`. Keep the local folder name aligned with the GitHub repository name; when renaming, use `git mv`, update `.gitmodules`, update `AGENTS.md`/`README.md`, and re-open the project at the new path in Antigravity.

**Commit trailers.** Every AI-authored commit ends with two Git trailers after a blank line:

```text
Agent: Antigravity
Model: Gemini Helium (XHigh, Orchestrator)
```

Use the actual harness and model that produced future commits, placing effort/tier and role qualifiers in parentheses. Never add trailers on behalf of a human author and do not duplicate trailers when amending.

**Deployment (Vercel).** Follow [docs/ops/vercel-deployment.md](docs/ops/vercel-deployment.md): push verified commits on `main` to `https://github.com/kuzminklk/arcanum` and deploy to Vercel project `arcanum` in team `kuzminklk-projects`. After deployment reaches `READY`, verify HTTP 200 across `/ru`, `/be`, `/en`, `/ru/deck`, sampled card pages, `/ru/credits`, `/ru/privacy` and `POST /api/oracle`.

## Documentation map

- `docs/specs` — behaviour and acceptance criteria for the Ritual Altar, Oracle engine, i18n and accessibility.
- `docs/decisions` — architecture decision records (context, decision, consequences).
- `docs/design` — "Nocturnal Arcana" visual language, typography and 1909 RWS public-domain image credits.
- `docs/content` — trilingual translation policy and Belarusian Tarot glossary.
- `docs/ops` — Vercel deployment and Telegram Mini App / BotFather runbooks.
- `docs/qa` — launch verification reports.
