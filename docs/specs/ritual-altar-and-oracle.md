# Ritual Altar and AI Stargazer

Status: updated for v3 two-ritual flow (2026-12-29)  
Owner: Lead / Core Developers  
Related: [ADR 0002](../decisions/0002-telegram-mini-app-framing-and-sdk.md) | [ADR 0004](../decisions/0004-hybrid-llm-and-symbolic-oracle-engine.md) | [ADR 0006](../decisions/0006-amethyst-gold-system-and-two-rituals.md)

## Problem

Seekers inside Telegram Mini Apps and web browsers need a tactile, atmospheric Tarot reading ritual with genuine 78-card randomness, upright/reversed nuance, intelligent multi-card interpretation and follow-up dialogue — without mandatory external accounts, cookies, server-stored personal data, or duplicated controls.

## Behaviour

The Altar chamber organizes interaction around **exactly two ritual tabs**:

1. **Card Spread (`spread`):** Choose `daily` (1 card), `triad` (3 cards), `crossroads` (5 cards) or `verdict` (1 card Yes/No/Conditional scales), enter an optional question (or pick one of 3 sample chips), and run a single primary CTA (`Shuffle & Draw`).
    - Shuffling uses `crypto.getRandomValues` Fisher–Yates permutation across all 78 cards with ~28% reversal probability.
    - Seekers draw manually from the 78-card face-down ribbon or auto-draw, then flip plates with Telegram `HapticFeedback`.
    - `POST /api/oracle` (`kind: 'reading'`) returns one unified monologue (`unifiedMessage`, `moodEmoji`, plus backward-compatible `invocation`, `positions`, `synthesis`, `counsel`, `elemental`, optional `verdict`) delivered through Magician Aurelius's typewriter bubble, with clickable card-reference tags and optional collapsed `<details>` notes.
    - Seekers may continue with follow-up Q&A (`kind: 'followup'`), save to `localStorage` (`arcanum-grimoire-v1`), export JSON, copy, or share to Telegram.
2. **Direct Question (`ask`):** A dedicated multi-turn conversational dialogue directly with Magician Aurelius (`POST /api/oracle`, `kind: 'ask'`, passing recent `history`), with 3 concise prompt chips and one-tap handoff (`Draw cards for this question`) into Card Spread mode.

## Acceptance criteria

- [x] Exactly two top-level ritual modes exist in the Altar chamber, with no redundant home spread grid.
- [x] All 4 spread sizes draw exact card counts without duplicates.
- [x] Reversed cards rotate 180° inside their plate frame while keeping captions upright.
- [x] `POST /api/oracle` returns localized readings, direct asks, and follow-ups in `ru`, `be` and `en` with zero external keys configured.
- [x] Saved readings persist in `localStorage` and can be exported or cleared on `/[locale]/grimoire`.
