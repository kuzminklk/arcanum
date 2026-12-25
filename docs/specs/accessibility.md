# Accessibility

Status: implemented (2026-12-25)  
Owner: Lead / Frontend  
Related: [visual language](../design/visual-language.md)

## Problem

A dark mystical grimoire interface with 3D card flips and gilded accents must remain operable and legible for keyboard users, screen-reader users and people preferring reduced motion.

## Behaviour

1. Skip link (`a.skip-link`) is the first focusable element on every page and jumps to `#main`.
2. Every page renders a single `h1`, semantic `<header>`, `<nav>`, `<main>` and `<footer>`.
3. `ThemeSwitcher` includes its visible text inside its accessible name (`aria-label="${visible} — ${action}"`) and sets `aria-pressed`.
4. Night Ink (`#efe6d5` on `#0b090e`, > 14:1; `#e2ba52` on `#0b090e`, > 10:1) and Daylight Vellum (`#120f16` on `#f4ecdd`, > 14:1; `#7a5600` burnished gold on `#f4ecdd`, ≥ 5.2:1) satisfy WCAG 2.1 AA contrast.
5. `aria-live="polite"` announces shuffle transitions, drawn card counts, Stargazer prophecies and follow-up answers.
6. `prefers-reduced-motion: reduce` disables 3D Y-axis card rotations, riffle oscillation and the fixed film-grain overlay.

## Acceptance criteria

- [x] Full ritual flow (spread selection, shuffle, fan draw, plate reveal, Stargazer Q&A) operable via keyboard alone.
- [x] Reduced-motion mode reveals card faces without 3D transforms or hidden back-faces.
- [x] Decorative SVGs and companion thumbnails carry `aria-hidden="true"` or `alt=""`.
