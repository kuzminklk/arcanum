# Ritual Altar and AI Stargazer

Status: updated for v5 modular Pixel Observatory Altar (2026-12-30)  
Owner: Lead / Core Developers  
Related: [ADR 0002](../decisions/0002-telegram-mini-app-framing-and-sdk.md) | [ADR 0004](../decisions/0004-hybrid-llm-and-symbolic-oracle-engine.md) | [ADR 0006](../decisions/0006-amethyst-gold-system-and-two-rituals.md) | [ADR 0007](../decisions/0007-pixel-observatory-consolidation-and-design-system.md)

## Problem

Seekers inside Telegram Mini Apps and web browsers need a tactile, atmospheric Tarot reading ritual with genuine 78-card randomness, upright/reversed nuance, intelligent multi-card interpretation and follow-up dialogue — without mandatory external accounts, cookies, server-stored personal data, duplicated controls, or accidental context loss when inspecting drawn cards.

## Behaviour

The Altar chamber (`src/components/altar/RitualAltar.tsx`, decomposed into modular subcomponents under `src/components/altar/`) organizes interaction around **exactly two ritual tabs**:

1. **Card Spread (`spread`):**
    - **3-step progress stepper:** Displays live ritual phase (`Setup` → `Draw` → `Oracle`) with tabular step indices.
    - **Spread setup & blueprint preview (`SpreadSetupPanel`):** Choose `daily` (1 card), `triad` (3 cards), `crossroads` (5 cards) or `verdict` (1 card Yes/No/Conditional scales). Selecting any spread displays its slot names and layout preview right beneath the chooser, plus an optional question input with 3 sample chips and a single primary CTA (`Shuffle & Draw`).
    - **Scroll-safe shuffle & 78-card fan ribbon (`DeckFanRibbon`):** Shuffling uses `crypto.getRandomValues` Fisher–Yates permutation across all 78 cards with ~28% reversal probability. Smooth scrolling aligns safely below the sticky header via `scroll-margin-top`. Seekers draw manually from the localized 78-card face-down ribbon (with keyboard-accessible left/right scroll nudges and an inline `Trust fate` auto-draw button), then flip plates with Telegram `HapticFeedback`.
    - **Artifact-free reveal & in-place inspection (`SpreadBoard` + `CardPeekModal`):** Card faces render cleanly on reveal without blank transition flicker. Clicking any revealed card (or its reference pill in Aurelius's monologue) opens `CardPeekModal` in place — showing the upright/reversed 120×206 pixel plate, localized astrology, element, keywords, and full upright/reversed meanings without navigating away or risking an unsaved reading.
    - **Unified Stargazer reading & Elemental Balance Meter (`OracleReadingView`):** `POST /api/oracle` (`kind: 'reading'`) returns one unified monologue (`unifiedMessage`, `moodEmoji` mapped to crisp SVG pixel mood badges, plus backward-compatible `invocation`, `positions`, `synthesis`, `counsel`, `elemental`, optional `verdict`) delivered through Magician Aurelius's typewriter bubble (`WizardStage` + `useTypewriter`). A visual 4-segment pixel Elemental Balance Meter (`Fire`, `Water`, `Air`, `Earth`) summarizes spread composition. Failed oracle requests display an inline pixel alert with one-click retry without losing the drawn spread.
    - **Follow-up dialogue & Grimoire persistence:** Follow-up Q&A (`kind: 'followup'`) prunes already-used suggested chips automatically. Readings save to `localStorage` (`arcanum-grimoire-v1`) with full follow-up Q&A transcripts, JSON export and validated JSON import (`importGrimoireEntries`), copy, and Telegram sharing.
2. **Direct Question (`ask` — `DirectAskPanel`):**
    - A dedicated multi-turn conversational dialogue directly with Magician Aurelius (`POST /api/oracle`, `kind: 'ask'`, passing recent `history`).
    - Prompt chips collapse cleanly behind a disclosure toggle once the first question is sent so the dialogue stays above the fold, with one-tap handoff (`Draw cards for this question`) into Card Spread mode carrying the question over.

## Acceptance criteria

- [x] Exactly two top-level ritual modes exist in the Altar chamber, with no redundant home spread grid.
- [x] All 4 spread sizes draw exact card counts without duplicates and preview their slot positions before shuffling.
- [x] Reversed cards rotate 180° inside their plate frame while keeping captions upright.
- [x] Clicking any drawn card opens `CardPeekModal` in place (with Escape/backdrop dismissal and link to the full Codex entry) without discarding an unsaved reading.
- [x] `POST /api/oracle` returns localized readings, direct asks, and follow-ups in `ru`, `be` and `en` with zero external keys configured, and handles transient failures via inline retry.
- [x] Saved readings (including follow-up transcripts) persist in `localStorage` and can be filtered, copied, shared, exported, imported, or cleared on `/[locale]/grimoire`.
