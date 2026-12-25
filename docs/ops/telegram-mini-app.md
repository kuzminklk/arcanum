# Telegram Mini App & BotFather runbook

Operational guide for connecting **Arcanum** to a dedicated Telegram Bot without touching `@sun_priest_bot` («Жрец Солнца», reserved for `@digital_belarus_sun`).

## 1. Create a dedicated Tarot Bot in `@BotFather`

1. Open [@BotFather](https://t.me/BotFather) in Telegram and send `/newbot`.
2. Choose a display name (e.g. `Арканум · Зеркало Судьбы`) and username (e.g. `arcanum_tarot_bot`).
3. Copy the issued Bot HTTP API token and store it **outside** the repository (e.g. `~/.config/digital-belarus/arcanum-bot.env` with `chmod 600`). Never commit it.

## 2. Configure commands, Menu Button and Webhook in one command

Run the included setup script against your deployed Vercel HTTPS URL:

```bash
TELEGRAM_BOT_TOKEN="<PASTE_DEDICATED_TOKEN>" \
APP_URL="https://tarot-kuzminklk-projects.vercel.app" \
SET_WEBHOOK=1 \
node scripts/setup-telegram-bot.mjs
```

This configures:

- Localized `/start`, `/daily`, `/fate` and `/help` commands across `ru`, `be` and default `en`.
- The persistent **Menu Button** (`✦ Arcanum`) opening the Mini App directly inside Telegram.
- Optional `/api/telegram` webhook (ensure `TELEGRAM_BOT_TOKEN` is also added to Vercel Environment Variables if `SET_WEBHOOK=1` is used).

## 3. Direct Mini App link (optional)

In `@BotFather`, send `/newapp`, pick your new Tarot bot, provide `public/og/ru.png` (or a `640×360` banner) and set the Web App URL to `https://<production-domain>/ru`. Users can then launch the Mini App directly via `https://t.me/<bot_username>/<app_short_name>?startapp=triad`.
