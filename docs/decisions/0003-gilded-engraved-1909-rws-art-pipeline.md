# 0003 — Gilded nocturnal etching over public-domain 1909 RWS scans

Status: accepted  
Date: 2026-12-25

## Context

A 78-card Tarot application needs authentic, recognizable iconography across Major and Minor Arcana without uncredited stock art, modern copyrighted recolorings, or heavy multi-megabyte downloads on mobile networks.

## Decision

Source the December 1909 first-edition _Rider–Waite–Smith_ ("Roses & Lilies" / Pam-A) scans by Pamela Colman Smith and Arthur Edward Waite from Wikimedia Commons (`Public Domain` / `PD-1909`), and process all 78 cards reproducibly via `scripts/generate-tarot-art.py` through a 4-stop obsidian–umber–gold–vellum etching LUT with double engraved plate borders into compact `360×620` `.webp` assets (`public/cards/<slug>.webp`), paired with studio-generated astrolabe and card-back engravings.

## Consequences

- Every card integrates harmoniously with the **Nocturnal Arcana** (`#0b090e` / `#f2e9d8` / `#d4a838`) design tokens rather than clashing with raw yellow-blue CMYK scans.
- Full legal clarity and public attribution on `/[locale]/credits` and `docs/design/image-credits.md`.
- Fast mobile loading (~25–45 KB per `.webp` plate).

## Alternatives considered

- Unmodified raw scans — inconsistent scan borders and bright primary inks break the nocturnal grimoire palette.
- AI-generated raster cards — inconsistent symbolism across 78 traditional RWS emblems and bloated repository size.
