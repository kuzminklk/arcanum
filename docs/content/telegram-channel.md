# Telegram channel, discussion group and conversational bot

Status: active  
Owner: founder  
Related: [Telegram Mini App runbook](../ops/telegram-mini-app.md) | [image credits](../design/image-credits.md)

- **Public channel:** [@arcanum_fate](https://t.me/arcanum_fate) (`-1006047241803`) — «Арканум»
- **Discussion group:** «Чат Арканум» (`-1005908823714`, linked to `@arcanum_fate`)
- **Bot & Mini App:** [@arcanum_fate_bot](https://t.me/arcanum_fate_bot) (`9044476017`) — ИИ-Звездочёт Аурелий (`Аўрэлій` / `Aurelius`), administrator in both channel and group, connected to Vercel (`https://arcanum-fate.vercel.app/api/telegram`) with live `DEEPSEEK_API_KEY` + Symbolic Arcana Engine fallback.

## Channel & group identity

- **Channel icon (`1024 × 1024`):** [`public/brand/telegram-channel-icon.png`](../../public/brand/telegram-channel-icon.png) — obsidian night ink (`#0b090e`), gilded astrolabe degree ring, interlocking octagram, radiant eight-point star, lunar crescent and vellum philosopher's diamond.
- **Group icon (`1024 × 1024`):** [`public/brand/telegram-group-icon.png`](../../public/brand/telegram-group-icon.png) — companion Vesica Piscis twin dialogue orbits around Aurelius's watchful star-eye medallion.
- Regenerate icons, `1200 × 900` editorial plates and static card JPEGs with `python3 scripts/generate-telegram-assets.py`.

## Conversational role of `@arcanum_fate_bot`

Beyond launching the Mini App (`✦ Алтарь` Menu Button and `/start` / `/fate`), Aurelius actively converses with people in **1-on-1 private chats** and in **«Чат Арканум»** (`src/lib/telegram-chat.ts` + `src/app/api/telegram/route.ts`):

1. **Tarot & project dialogue:** Answers questions about any of the 78 December 1909 Pamela Colman Smith cards (injecting exact 1909 iconography and upright/reversed meanings when a card is mentioned in RU, BE or EN) and about the Arcanum project (gilded nocturnal etching pipeline, four spreads, Web Crypto shuffle, device-only Grimoire privacy and open-source Next.js 16 code).
2. **Active curiosity:** Every conversational reply ends with a thoughtful follow-up question back to the interlocutor about Tarot symbolism or their impressions/ideas for Arcanum.
3. **Interactive chat commands:**
    - `/daily` (`/card`) — cryptographically draws one of the 78 plates right inside chat with its gilded JPEG image (`/cards-jpg/<slug>.jpg`), interpretation and a reflective question.
    - `/topic` (`/ask`) — posts a fresh Tarot or project discussion prompt.
    - `/about` (`/project`) — shares the architectural & artistic overview of Arcanum.
4. **Group etiquette:** Welcomes newly joined human members with an icebreaker question, responds to channel post comments, direct replies, `@arcanum_fate_bot` / `Аурелий` mentions and Tarot/project inquiries, while never looping on `is_automatic_forward` channel broadcasts or interrupting human-to-other-human replies.

## Published inaugural posts (27 December 2026)

| #   | Chat            | Message ID   | Plate                                      | Heading                                     |
| --- | --------------- | ------------ | ------------------------------------------ | ------------------------------------------- |
| 1   | `@arcanum_fate` | `3` (pinned) | `public/og/ru.png`                         | `✦ Святилище «Арканум» открыто`             |
| 2   | `@arcanum_fate` | `4`          | `public/telegram/post-1909-etching.png`    | `Визуальный язык · Офорт декабря 1909 года` |
| 3   | `@arcanum_fate` | `5`          | `public/telegram/post-aurelius-oracle.png` | `ИИ-Звездочёт · Как мыслит Аурелий`         |
| 4   | `@arcanum_fate` | `6`          | `public/telegram/post-four-rituals.png`    | `Четыре ритуала · Какой расклад выбрать`    |
| 5   | `@arcanum_fate` | `7`          | `public/telegram/post-arcana-star.png`     | `Разбор гравюры · XVII Звезда`              |
| 6   | `Чат Арканум`   | `9` (pinned) | text + buttons                             | `✦ Гостиная святилища «Арканум» открыта`    |
