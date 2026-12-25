# 0004 — Stateless hybrid LLM and neuro-symbolic Arcana Wizard engine

Status: accepted  
Date: 2026-12-25

## Context

The application requires an artificial-intelligence-driven Stargazer ("guess the fate") capable of interpreting arbitrary spreads, custom questions and multi-turn follow-up inquiries in Russian, Belarusian and English — while remaining 100% functional out-of-the-box on Vercel even when no paid external LLM API key is configured, and storing zero personal data on the server.

## Decision

Implement a dual-tier stateless engine in `src/lib/oracle-engine.ts` exposed via `POST /api/oracle`:

1. **Live LLM Tier**: Automatically activates when server env vars (`ORACLE_API_KEY`, `GEMINI_API_KEY`, `DEEPSEEK_API_KEY`, `OPENAI_API_KEY`) or an optional user-stored `localStorage` key are present, enforcing structured JSON schemas and literary locale instructions with a 14 s timeout.
2. **Symbolic Arcana Synthesis Tier**: Always-on deterministic-combinatorial fallback computing astronomical lunar phase, question domain intent, Hermetic elemental dignities (Fire/Water/Air/Earth/Spirit harmonies & tensions), Major/Minor weight, Yes/No polarity scores and card-specific follow-up answers across `ru`, `be` and `en`.

## Consequences

- Zero-configuration deployments on Vercel always deliver thoughtful, card-accurate prophecies and follow-up dialogue, and clearly badge whether `Live LLM` or `Symbolic Arcana Engine` produced the reading.
- Adding a server API key upgrades readings transparently with zero code changes.
- Stateless execution preserves strict privacy (no database, no prompt logs).

## Alternatives considered

- Hard dependency on a single paid LLM API — breaks deployments whenever quota expires or keys are absent.
- Static single-card canned blurbs — fails to synthesize multi-card interactions, question domains, lunar phase or follow-up questions.
