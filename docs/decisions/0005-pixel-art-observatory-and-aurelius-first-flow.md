# ADR 0005 — Pixel-Art Observatory Aesthetic and Aurelius-First Unified Oracle Flow

Status: accepted (2026-12-29)  
Deciders: founder, design & engineering team  
Related: [ADR 0003](0003-gilded-engraved-1909-rws-art-pipeline.md) | [ADR 0004](0004-hybrid-llm-and-symbolic-oracle-engine.md) | [visual language](../design/visual-language.md) | [Ritual Altar spec](../specs/ritual-altar-and-oracle.md)

## Context

Arcanum v1 shipped as a refined copperplate-engraved grimoire, but two user-experience gaps emerged:

1. **Visual identity:** The owner wanted a distinctive, playful, tactile **pixel-art** observatory aesthetic inspired by **NOCTRA Observatory** (italic pixel-serif mastheads, sharp architectural hairline grids, monumental footer wordmark, coordinate captions) and sibling **Digital Belarus** (self-hosted Handjet variable pixel font, 4×4 Bayer ordered dithering, 1-bit pixel-serif alpha masks, paired night/day Telegram icons), while preserving obsidian-and-vellum warmth and introducing restrained mineral pigment accents.
2. **UI & oracle fragmentation:** Stargazer Aurelius appeared only as a small 68×68 seal buried beneath the card spread, and his readings arrived as **four disconnected stacked blocks** (invocation, individual position boxes, synthesis, counsel). Users should meet an expressive, animated wizard character immediately above the fold, ask about fate directly, and read **one cohesive, flowing response** with tasteful emoji accents.

## Decision

1. **Nocturnal Pixel Arcana (v2 visual system):**
    - Retain deep obsidian-indigo (`#0d0b12`) and warm archival vellum (`#f3ebdc` / `#ede3d0`) with **Alchemical Gold** (`#e0b341` / `#f2cb5b`, `#7a5500` on light) and add three restrained antique mineral accents calibrated to WCAG AA+: **Astral Azure** (`#6ca6d4` / `#1f5178`), **Cinnabar Wax** (`#d46952` / `#922c1d`), and **Verdigris Sage** (`#63b08c` / `#225942`).
    - Enforce `0px` corners, crisp `2px` pixel bevel borders, pixel corner brackets, and `image-rendering: pixelated`.
    - Convert all 78 December 1909 _Rider–Waite–Smith_ plates to lossless `120×206` (×3 nearest-neighbour to `360×620`) 4×4 Bayer-dithered WebP plates tinted per suit (~0.56 MiB total, ~14× smaller than v1).
    - Adopt self-hosted **Handjet** (24 KB Cyrillic/Belarusian/Latin) for pixel UI labels alongside build-time **Cormorant Garamond italic 1-bit pixel-serif PNG alpha masks** (`PixelType`).
2. **Animated Wizard Aurelius center stage:**
    - Ship two pixel-aligned lossless `512×512` character frames (`public/brand/aurelius-idle.webp`, `public/brand/aurelius-casting.webp`) driven by `WizardStage` with discrete stepped bobbing, frame-switching while casting/speaking/shuffling, twinkling pixel stars, live status dot, contextual mood emoji badge, and interactive tap whispers with Telegram haptics.
    - Move Aurelius and his RPG-style dialogue box **to the hero center stage** with direct pre-spread chat (`POST /api/oracle` `kind: 'ask'`), compact spread-mode tabs, emoji prompt chips, and crisp typewriter reveal animations (respecting `prefers-reduced-motion`).
3. **Consolidated unified oracle responses:**
    - Extend `OracleReadingResponse` with `unifiedMessage`, `moodEmoji`, and `reactions` while keeping legacy structured fields (`invocation`, `positions`, `synthesis`, `counsel`) for Grimoire/API backward compatibility.
    - Render readings as **one unified speech monologue** with clickable card-reference tags and an optional collapsed `<details>` breakdown. Consolidate `@arcanum_aurelium_bot`'s `/fate` chat output into a single cohesive message as well.
4. **Telegram ecosystem refresh:**
    - Regenerate circular-safe pixel avatars for both bots (`arcanum-bot-icon.*`, `aurelium-bot-icon.*`), paired Night channel (`telegram-channel-icon.png`) and Daylight Vellum group (`telegram-group-icon.png`) icons, 3 localized pixel OG cards (`public/og/{ru,be,en}.png`), and 4 pixel-art channel post covers (`public/telegram/post-*.png`).
    - Add `?update_post_covers=1` to `GET /api/telegram` using `editMessageMedia` so live channel post covers sync idempotently alongside `?bot_photos=1&chat_photos=1`.

## Consequences

- Total card payload shrinks from `7.94 MiB` to **`0.56 MiB`** with zero lossy artifacts — markedly faster inside Telegram mobile WebViews.
- First-time visitors immediately see and connect with **Wizard Aurelius** instead of filling out a dry form before encountering the character.
- Old `localStorage` Grimoire entries continue rendering cleanly via fallback formatting when `unifiedMessage` is absent.
- Every asset remains reproducibly generated via Python 3 + Pillow scripts in `scripts/`.
