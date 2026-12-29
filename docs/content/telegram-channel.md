# Telegram channel, discussion group and two-bot architecture

Status: active  
Owner: founder  
Related: [Telegram Mini App runbook](../ops/telegram-mini-app.md) | [image credits](../design/image-credits.md)

- **Public channel:** [Святилище](https://t.me/arcanum_fate) (`-1006047241803`)
- **Discussion group:** [Гостиная](https://t.me/+mTKNNR-_xrk2OGQy) (`-1005908823714`, linked to [Святилище](https://t.me/arcanum_fate))
- **Mini App Altar Bot:** [Алтарь «Арканум»](https://t.me/arcanum_fate_bot) (`9044476017`, display name `Арканум`) — dedicated launcher for the **Arcanum Telegram Mini App** (`✦ Алтарь` Menu Button, `/start`, `/altar`, `/daily`, `/fate`, `/crossroads`, `/deck`, `/grimoire`, `/help`) via `/api/telegram/arcanum`.
- **AI Stargazer & Chat Wizard Bot:** [Звездочёт Аурелий](https://t.me/arcanum_aurelium_bot) (`9103043568`, display name `Аурелий`) — dedicated conversational AI Wizard (`Аурелий` / `Аўрэлій` / `Aurelius`) via `/api/telegram/aurelium`, powered by server `DEEPSEEK_API_KEY` with Symbolic Arcana Engine fallback.

## Channel, group & bot visual identity (v3 Amethyst & Gold)

- **Arcanum App Bot & PWA icon (`1024 × 1024`):** [`public/brand/arcanum-bot-icon.png`](../../public/brand/arcanum-bot-icon.png) — circular-safe Amethyst & Gold pixel-art Tarot emblem derived from the Magician palette.
- **Aurelius Wizard Bot icon (`1024 × 1024`):** [`public/brand/aurelium-bot-icon.png`](../../public/brand/aurelium-bot-icon.png) — circular-safe Magician Aurelius inside a gilded amethyst pixel ring.
- **Bot `/start` greeting banners (`1200 × 675`):** [`public/brand/arcanum-greeting.jpg`](../../public/brand/arcanum-greeting.jpg) (border-free Magician artwork) and [`public/brand/aurelius-greeting.jpg`](../../public/brand/aurelius-greeting.jpg) (border-free casting Aurelius arch), served with `?v=4` cache-busting query string.
- **Channel icon (`1024 × 1024`, Night):** [`public/brand/telegram-channel-icon.png`](../../public/brand/telegram-channel-icon.png) — obsidian pixel octagram, lunar crescent, gold & amethyst accents.
- **Group icon (`1024 × 1024`, Daylight Vellum):** [`public/brand/telegram-group-icon.png`](../../public/brand/telegram-group-icon.png) — paired parchment companion icon with twin gold/amethyst dialogue orbits.
- Regenerate icons, masks, greetings, and post covers with `python3 scripts/generate-pixel-type.py`, `python3 scripts/generate-tarot-art.py`, `python3 scripts/generate-brand-assets.py`, `python3 scripts/generate-og.py`, and `python3 scripts/generate-telegram-assets.py`. Live sync including post covers, captions, and pinned group message `9`: `GET /api/telegram?sync=1&bot_photos=1&chat_photos=1&update_post_covers=1`.

## Role division between [Алтарь «Арканум»](https://t.me/arcanum_fate_bot) and [Звездочёт Аурелий](https://t.me/arcanum_aurelium_bot)

1. **[Алтарь «Арканум»](https://t.me/arcanum_fate_bot) (`src/app/api/telegram/arcanum/route.ts`) — Ritual Mini App Launcher:**
    - Serves the persistent `✦ Алтарь` WebApp Menu Button and deep-link commands (`/start`, `/altar`, `/daily`, `/fate`, `/crossroads`, `/deck`, `/grimoire`, `/help`).
    - Uses `web_app` buttons in private DMs and safe `t.me/arcanum_fate_bot?start=...` links in supergroups (avoiding Telegram `BUTTON_TYPE_INVALID` in groups) while sending `public/brand/arcanum-greeting.jpg?v=4` on `/start` and `/altar` and pointing conversational queries to `@arcanum_aurelium_bot`.
    - In shared group chats, responds only to Mini-App-specific bare commands (`/altar`, `/deck`, `/grimoire`, `/crossroads`) or explicit bot-targeted commands so the two bots never double-reply.
2. **[Звездочёт Аурелий](https://t.me/arcanum_aurelium_bot) (`src/app/api/telegram/aurelium/route.ts` + `src/lib/telegram-chat.ts`) — Conversational AI Stargazer:**
    - **Tarot & project dialogue:** Answers questions in Russian, Belarusian or English about any of the 78 December 1909 Pamela Colman Smith cards and the Arcanum project.
    - **Active curiosity:** Every conversational reply ends with an engaging follow-up question back to the interlocutor.
    - **Interactive chat commands:**
        - `/start` — greets seekers with `public/brand/aurelius-greeting.jpg?v=4` and Telegram-only links ([Алтарь «Арканум»](https://t.me/arcanum_fate_bot) and [Святилище](https://t.me/arcanum_fate)).
        - `/card` (`/daily`) — cryptographically draws one of the 78 plates right inside chat with its gilded JPEG image (`/cards-jpg/<slug>.jpg`), interpretation and a reflective question.
        - `/fate` — draws a quick 3-card «Triad of Fate» reading directly inside the chat thread.
        - `/topic` (`/ask`) — posts a fresh Tarot or project discussion prompt.
        - `/about` (`/project`) — shares the architectural & artistic overview of Arcanum and links [Алтарь «Арканум»](https://t.me/arcanum_fate_bot) for full tactile spreads.
    - **Group etiquette & anonymous admin support:** Recognizes anonymous group administrators (`@GroupAnonymousBot`, ID `1087968824`) and channel personas (`@Channel_Bot`, ID `136817688`) as real human speakers, responds to all standalone messages, channel post comments, direct replies and `Аурелий` mentions inside [Гостиная](https://t.me/+mTKNNR-_xrk2OGQy), welcomes newly joined members, and stays silent on `is_automatic_forward` (`777000`), sibling bot messages, and human-to-other-human replies.

## Published posts (updated 29 December 2026 — Amethyst & Gold v3)

| #   | Chat                                       | Message ID   | Plate                                      | Heading                                                 |
| --- | ------------------------------------------ | ------------ | ------------------------------------------ | ------------------------------------------------------- |
| 1   | [Святилище](https://t.me/arcanum_fate)     | `3` (pinned) | `public/og/ru.png`                         | `✦ Святилище «Арканум» · Обновление «Аметист и Золото»` |
| 2   | [Святилище](https://t.me/arcanum_fate)     | `4`          | `public/telegram/post-1909-etching.png`    | `Единая пиксельная система · Аметист и золото`          |
| 3   | [Святилище](https://t.me/arcanum_fate)     | `5`          | `public/telegram/post-aurelius-oracle.png` | `Маг Аурелий · Один живой голос`                        |
| 4   | [Святилище](https://t.me/arcanum_fate)     | `6`          | `public/telegram/post-four-rituals.png`    | `Два ритуала на Алтаре · Без лишнего шума`              |
| 5   | [Святилище](https://t.me/arcanum_fate)     | `7`          | `public/telegram/post-arcana-star.png`     | `Разбор пластины · XVII Звезда`                         |
| 6   | [Гостиная](https://t.me/+mTKNNR-_xrk2OGQy) | `9` (pinned) | text + buttons                             | `✦ Добро пожаловать в «Гостиную» канала «Святилище»`    |
