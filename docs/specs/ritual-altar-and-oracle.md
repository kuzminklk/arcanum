# Ritual Altar and AI Stargazer

Status: implemented (2026-12-25)  
Owner: Lead / Core Developers  
Related: [ADR 0002](../decisions/0002-telegram-mini-app-framing-and-sdk.md) | [ADR 0004](../decisions/0004-hybrid-llm-and-symbolic-oracle-engine.md)

## Problem

Seekers inside Telegram Mini Apps and web browsers need a tactile, atmospheric Tarot reading ritual with genuine 78-card randomness, upright/reversed nuance, intelligent multi-card interpretation and follow-up dialogue — without mandatory external accounts, cookies or server-stored personal data.

## Behaviour

1. The Ritual Altar offers four spreads: `daily` (1 card), `triad` (3 cards), `crossroads` (5 cards) and `verdict` (1 card with Yes/No/Conditional scales).
2. Shuffling uses `crypto.getRandomValues` Fisher–Yates permutation across all 78 cards with ~28% reversal probability.
3. Users either draw manually from the 78-card face-down fan ribbon or tap one-click automatic draw, then reveal plates individually or all at once with contextual Telegram `HapticFeedback` (`heavy` for Major Arcana, `light` for Minor Arcana, `success` when the prophecy arrives).
4. Once all plates are revealed, `POST /api/oracle` generates a **unified, flowing prophecy monologue** (`unifiedMessage`, `moodEmoji`, `reactions`, plus backward-compatible `invocation`, `positions`, `synthesis`, `counsel`, `elemental`, optional `verdict`) delivered through Wizard Aurelius's typewriter dialogue box. Seekers can also chat with Aurelius **before drawing cards** via `kind: 'ask'`.
5. Users may ask multi-turn follow-up questions in the Stargazer chat, save readings to `localStorage` (`arcanum-grimoire-v1`), export their Grimoire as JSON, copy the prophecy or share it to Telegram.

## Acceptance criteria

- [x] All 4 spreads draw exact card counts without duplicates.
- [x] Reversed cards rotate 180° inside their plate frame while keeping captions upright.
- [x] `POST /api/oracle` returns localized readings and follow-ups in `ru`, `be` and `en` with zero external keys configured.
- [x] Saved readings persist in `localStorage` and can be exported or cleared on `/[locale]/grimoire`.
