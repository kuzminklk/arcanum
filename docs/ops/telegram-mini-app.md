# Telegram Mini App & Dual-Bot runbook

Operational guide for configuring **Arcanum's** two dedicated Telegram bots without touching `@sun_priest_bot` («Жрец Солнца», reserved for `@digital_belarus_sun`).

## 1. Bot roster

| Role                      | Bot                                                    | Env Variable on Vercel        | Webhook Endpoint         |
| ------------------------- | ------------------------------------------------------ | ----------------------------- | ------------------------ |
| **Mini App Altar Bot**    | [Алтарь «Арканум»](https://t.me/arcanum_fate_bot)      | `ARCANUM_TELEGRAM_BOT_TOKEN`  | `/api/telegram/arcanum`  |
| **Stargazer Chat Wizard** | [Звездочёт Аурелий](https://t.me/arcanum_aurelium_bot) | `AURELIUM_TELEGRAM_BOT_TOKEN` | `/api/telegram/aurelium` |

Store raw BotFather HTTP API tokens strictly in Vercel Environment Variables (or local `~/.config/digital-belarus/`, `chmod 600`) — never inside the repository.

## 2. One-step live synchronization on Vercel

Once `ARCANUM_TELEGRAM_BOT_TOKEN` and `AURELIUM_TELEGRAM_BOT_TOKEN` are configured in Vercel production:

```bash
# Check health & configuration flags (never exposes secrets)
curl -sS "https://arcanum-fate.vercel.app/api/telegram"

# Sync localized commands, descriptions (@mentions), menu buttons, bot profile photos, and HMAC webhooks
curl -sS "https://arcanum-fate.vercel.app/api/telegram?sync=1&bot_photos=1"

# Also replace legacy external-URL buttons on inaugural channel/group posts with Telegram-only links
curl -sS "https://arcanum-fate.vercel.app/api/telegram?sync=1&clean_post_buttons=1"
```

You can also run the standalone CLI helper locally:

```bash
ARCANUM_TELEGRAM_BOT_TOKEN="<ARCANUM_TOKEN>" \
AURELIUM_TELEGRAM_BOT_TOKEN="<AURELIUM_TOKEN>" \
APP_URL="https://arcanum-fate.vercel.app" \
SET_WEBHOOK=1 \
node scripts/setup-telegram-bot.mjs
```

## 3. Group chat requirements for [Звездочёт Аурелий](https://t.me/arcanum_aurelium_bot)

To converse freely in [Гостиная](https://t.me/+mTKNNR-_xrk2OGQy) (`-1005908823714`), [Звездочёт Аурелий](https://t.me/arcanum_aurelium_bot) must either be promoted to **Administrator** in the discussion supergroup (already configured) or have **Group Privacy disabled** (`/setprivacy` → `Disable` in `@BotFather`) so Telegram delivers non-command messages to `/api/telegram/aurelium`.

## 4. Direct Mini App link (optional)

In `@BotFather`, send `/newapp`, pick [Алтарь «Арканум»](https://t.me/arcanum_fate_bot), provide `public/og/ru.png` (or a `640×360` banner) and set the Web App URL to `https://arcanum-fate.vercel.app/ru`. Users can then launch the Mini App directly via `https://t.me/arcanum_fate_bot/<app_short_name>?startapp=triad`.
