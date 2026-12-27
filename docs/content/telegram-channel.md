# Telegram channel, discussion group and two-bot architecture

Status: active  
Owner: founder  
Related: [Telegram Mini App runbook](../ops/telegram-mini-app.md) | [image credits](../design/image-credits.md)

- **Public channel:** [@arcanum_fate](https://t.me/arcanum_fate) (`-1006047241803`) — «Арканум»
- **Discussion group:** «Чат Арканума» (`-1005908823714`, linked to `@arcanum_fate`)
- **Mini App Altar Bot:** [@arcanum_fate_bot](https://t.me/arcanum_fate_bot) (`9044476017`, custom title `Алтарь`) — dedicated launcher for the **Arcanum Telegram Mini App** (`✦ Алтарь` Menu Button, `/start`, `/altar`, `/daily`, `/fate`, `/crossroads`, `/deck`, `/grimoire`, `/help`) via `/api/telegram/arcanum`.
- **AI Stargazer & Chat Wizard Bot:** [@arcanum_aurelium_bot](https://t.me/arcanum_aurelium_bot) (`9103043568`, display name `Аурелий`, custom title `Звездочёт`) — dedicated conversational AI Wizard (`Аурелий` / `Аўрэлій` / `Aurelius`) via `/api/telegram/aurelium`, powered by server `DEEPSEEK_API_KEY` with Symbolic Arcana Engine fallback.

## Channel, group & bot visual identity

- **Arcanum App Bot & PWA icon (`1024 × 1024`):** [`public/brand/arcanum-bot-icon.png`](../../public/brand/arcanum-bot-icon.png) (`.jpg` uploaded via `setMyProfilePhoto`, plus `icon-512.png`, `icon-192.png`, `apple-touch-icon.png`, `favicon.ico` and `mark.svg`) — circular-safe gilded 3-card Tarot triptych framed by an engraved astrolabe degree ring, lunar crescent and eight-point star.
- **Aurelius Wizard Bot icon (`1024 × 1024`):** [`public/brand/aurelium-bot-icon.png`](../../public/brand/aurelium-bot-icon.png) — circular-safe Stargazer Aurelius celestial eye & octagram seal.
- **Channel icon (`1024 × 1024`):** [`public/brand/telegram-channel-icon.png`](../../public/brand/telegram-channel-icon.png) — obsidian night ink (`#0b090e`), gilded astrolabe degree ring, interlocking octagram, radiant eight-point star and vellum philosopher's diamond.
- **Group icon (`1024 × 1024`):** [`public/brand/telegram-group-icon.png`](../../public/brand/telegram-group-icon.png) — companion Vesica Piscis twin dialogue orbits around Aurelius's watchful star-eye medallion.
- Regenerate icons and plates with `python3 scripts/generate-brand-assets.py` and `python3 scripts/generate-telegram-assets.py`.

## Role division between `@arcanum_fate_bot` and `@arcanum_aurelium_bot`

1. **`@arcanum_fate_bot` (`src/app/api/telegram/arcanum/route.ts`) — Ritual Mini App Launcher:**
    - Serves the persistent `✦ Алтарь` WebApp Menu Button and deep-link commands (`/start`, `/altar`, `/daily`, `/fate`, `/crossroads`, `/deck`, `/grimoire`, `/help`).
    - Uses `web_app` buttons in private DMs and safe `t.me/arcanum_fate_bot?start=...` links in supergroups (avoiding Telegram `BUTTON_TYPE_INVALID` in groups) while pointing conversational queries directly to `@arcanum_aurelium_bot`.
    - In shared group chats, responds only to Mini-App-specific bare commands (`/altar`, `/deck`, `/grimoire`, `/crossroads`) or explicit `@arcanum_fate_bot` commands so the two bots never double-reply.
2. **`@arcanum_aurelium_bot` (`src/app/api/telegram/aurelium/route.ts` + `src/lib/telegram-chat.ts`) — Conversational AI Stargazer:**
    - **Tarot & project dialogue:** Answers questions in Russian, Belarusian or English about any of the 78 December 1909 Pamela Colman Smith cards and the Arcanum project.
    - **Active curiosity:** Every conversational reply ends with an engaging follow-up question back to the interlocutor.
    - **Interactive chat commands:**
        - `/card` (`/daily`) — cryptographically draws one of the 78 plates right inside chat with its gilded JPEG image (`/cards-jpg/<slug>.jpg`), interpretation and a reflective question.
        - `/fate` — draws a quick 3-card «Triad of Fate» reading directly inside the chat thread.
        - `/topic` (`/ask`) — posts a fresh Tarot or project discussion prompt.
        - `/about` (`/project`) — shares the architectural & artistic overview of Arcanum and links `@arcanum_fate_bot` for full tactile spreads.
    - **Group etiquette & anonymous admin support:** Recognizes anonymous group administrators (`@GroupAnonymousBot`, ID `1087968824`) and channel personas (`@Channel_Bot`, ID `136817688`) as real human speakers, responds to all standalone messages, channel post comments, direct replies and `Аурелий` mentions inside «Чат Арканума», welcomes newly joined members, and stays silent on `is_automatic_forward` (`777000`), sibling bot messages, and human-to-other-human replies.

## Published inaugural posts (27 December 2026)

| #   | Chat            | Message ID   | Plate                                      | Heading                                     |
| --- | --------------- | ------------ | ------------------------------------------ | ------------------------------------------- |
| 1   | `@arcanum_fate` | `3` (pinned) | `public/og/ru.png`                         | `✦ Святилище «Арканум» открыто`             |
| 2   | `@arcanum_fate` | `4`          | `public/telegram/post-1909-etching.png`    | `Визуальный язык · Офорт декабря 1909 года` |
| 3   | `@arcanum_fate` | `5`          | `public/telegram/post-aurelius-oracle.png` | `ИИ-Звездочёт · Как мыслит Аурелий`         |
| 4   | `@arcanum_fate` | `6`          | `public/telegram/post-four-rituals.png`    | `Четыре ритуала · Какой расклад выбрать`    |
| 5   | `@arcanum_fate` | `7`          | `public/telegram/post-arcana-star.png`     | `Разбор гравюры · XVII Звезда`              |
| 6   | `Чат Арканума`  | `9` (pinned) | text + buttons                             | `✦ Гостиная святилища «Арканум» открыта`    |
