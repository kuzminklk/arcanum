# 0002 — Telegram Mini App iframe CSP, safe areas and bot isolation

Status: accepted  
Date: 2026-12-25

## Context

Sibling static sites send `X-Frame-Options: DENY`. However, Telegram Web (`https://web.telegram.org`) renders Mini Apps inside an `<iframe>`, whereas Telegram iOS and Android render inside native WebViews with hardware notches and floating header bars (`safeAreaInset`, `contentSafeAreaInset`). Additionally, the workstation's active Telegram Bot credential (`@sun_priest_bot`, «Жрец Солнца») is the production administrator for the `@digital_belarus_sun` channel.

## Decision

1. Replace `X-Frame-Options: DENY` in `next.config.ts` with `Content-Security-Policy: frame-ancestors 'self' https://web.telegram.org https://*.telegram.org;` so Telegram Web embeds the Mini App cleanly while third-party clickjacking remains blocked.
2. Load Telegram's official `telegram-web-app.js` bridge before interaction, call `ready()` and `expand()`, map `safeAreaInset` and `contentSafeAreaInset` to CSS custom properties, and choreograph native `HapticFeedback` and `BackButton` events.
3. Leave `@sun_priest_bot` untouched and ship `/api/telegram` plus `scripts/setup-telegram-bot.mjs` so a dedicated Tarot bot created via `@BotFather` can be bound in one command.

## Consequences

- Works identically inside Telegram iOS, Android, Desktop, Telegram Web and regular desktop/mobile browsers.
- Zero risk of disrupting scheduled channel publications on `@digital_belarus_sun`.

## Alternatives considered

- Binding the Mini App directly to `@sun_priest_bot` — rejected by the repository owner to keep channel administration cleanly separated from standalone product demos.
