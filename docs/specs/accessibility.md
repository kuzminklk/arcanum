# Accessibility

Status: updated for v5 Pixel Observatory (2026-12-30)  
Owner: Lead / Frontend  
Related: [visual language](../design/visual-language.md) | [ADR 0007](../decisions/0007-pixel-observatory-consolidation-and-design-system.md)

## Problem

A dual-theme pixel-art mystical grimoire interface with rasterized pixel display headings, interactive modals, 180° card reversals, and Telegram Mini App framing must remain operable, legible, and screen-reader accessible across desktop, mobile, and reduced-motion environments.

## Behaviour

1. **Landmarks & skip link:** Skip link (`a.skip-link`) is the first focusable element on every page and jumps to `#main`. Every page renders a single `h1`, semantic `<header>`, `<nav>`, `<main>` and `<footer>`. Anchored elements carry `scroll-margin-top` so sticky header chrome never clips scrolled targets.
2. **Accessible pixel display headings (`PixelType`):** Every rasterized pixel-font heading (`src/components/brand/PixelType.tsx`) sets `aria-label={text}` on its wrapper alongside `.sr-only` text while hiding the visual CSS mask span with `aria-hidden="true"`, guaranteeing clean heading announcements in screen readers and accessibility trees.
3. **Custom pixel icon kit (`PixelIcons`):** All UI chrome uses `crispEdges` inline SVGs marked `aria-hidden="true"` (with adjacent text labels or button `aria-label`s) rather than decorative glossy OS colour emojis. Zodiac symbols in localized astrology strings append Unicode text-presentation selector `\uFE0E`.
4. **Dual-theme WCAG 2.1 AA contrast & contrast bands:**
    - **Night Obsidian (`data-theme="dark"`):** Cream parchment `#ece4d4` on `#0a080f` (> 14:1), muted ink `#a69cb8` (> 6.5:1), astral gold `#d9ae54` (> 9.5:1). The `.section-contrast` Codex band renders in high-contrast Archival Vellum (`#f4edde` / `#130f1a`).
    - **Daylight Vellum (`data-theme="light"`):** Espresso ink `#130f1a` on `#f4edde` (> 14:1), muted `#534968` (> 6.8:1), burnished gold `#83580a` (≥ 5.4:1). The `.section-contrast` Codex band flips to Obsidian Night Sanctuary (`#15121c` / `#f4edde`), preserving dramatic visual separation and > 14:1 text contrast.
5. **Accessible preferences on every viewport:** Compact language (`RU/BE/EN`) and theme switchers appear directly in the top header on mobile (`≤ 860px`) and in a dedicated Telegram-only utility bar (`html[data-telegram='true']`), so users never scroll past the full landing page to switch theme or language. `ThemeSwitcher` includes visible state in `aria-label` and sets `aria-pressed`.
6. **Live regions & dialogs:** `aria-live="polite"` announces shuffle transitions, drawn card counts, Stargazer prophecies, and follow-up answers. `CardPeekModal` uses `role="dialog"`, `aria-modal="true"`, Escape-key dismissal, backdrop close, and body scroll lock.
7. **Reduced motion:** `prefers-reduced-motion: reduce` disables card flip animations, shuffle oscillation, and continuous decorative pixel sparkles.

## Acceptance criteria

- [x] Full ritual flow (spread selection, shuffle, fan draw with scroll nudges, plate reveal, `CardPeekModal` inspection, Stargazer Q&A) operable via keyboard alone.
- [x] Every `<h1>` and `<h2>` rendered via `PixelType` exposes a non-empty accessible name matching its localized text.
- [x] `CardPeekModal` closes via Escape key, close button, or backdrop without losing active reading state.
- [x] Reduced-motion mode reveals card faces cleanly without disorienting transforms.
- [x] Decorative pixel SVGs and artwork badges carry `aria-hidden="true"` or `alt=""`.
