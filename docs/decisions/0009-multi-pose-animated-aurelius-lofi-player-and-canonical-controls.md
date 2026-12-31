# ADR 0009: Multi-Pose Animated Magician Aurelius, Lo-Fi Observatory Audio Player & Canonical Top-Bar Controls

- **Status:** Accepted
- **Date:** 2026-12-31
- **Related:** [ADR 0007](0007-pixel-observatory-consolidation-and-design-system.md) | [ADR 0008](0008-archival-stipple-plates-living-aurelius-and-noctra-polish.md) | [visual language](../design/visual-language.md) | [image credits](../design/image-credits.md)

## Context

Following the v6 archival Tarot redesign ([ADR 0008](0008-archival-stipple-plates-living-aurelius-and-noctra-polish.md)), three opportunities remained to elevate character vitality, sensory atmosphere, and navigation clarity:

1. **Single-pose character choreography:** Aurelius previously cycled 8 pixel frames derived from a single bordered Magician image, meaning `idle`, `picking`, `shuffling`, `casting`, and `speaking` shared the exact same arm posture and lacked real motion spells.
2. **Ambient observatory atmosphere:** The README roadmap called for an optional, polite ambient soundscape (muted/paused by default) that complements late-night Tarot reflection without interrupting across routes or violating zero-cookie privacy.
3. **Duplicated Language & Theme controls:** `PreferencesControls` was mounted in both `Header.tsx` (web desktop, web mobile, and `.tgUtilityBar` inside Telegram Mini App) and duplicated in `Footer.tsx` (`.preferencesRow`) on mobile and Telegram screens, adding visual clutter without adding utility.

## Decision

### 1. Glitch-Free 20-Frame 5-Pose Sprite Sheet (`v7`)

- Imported five border-free, sub-pixel-locked (`arch_MAD < 1.03`) Magician pose masters into `scripts/sources/magician-{idle,picking,shuffling,casting,speaking}.jpg`.
- Upgraded `scripts/generate-brand-assets.py` to generate a **20-frame (`3200×240`) 5-pose × 4-frame** native pixel-grid sprite sheet (`public/brand/aurelius-sheet.webp?v=7`, exact `2:3` `160×240` per frame) giving every ritual state (`idle`, `picking`, `shuffling`, `casting`, `speaking`) distinct body choreography, natural blinks on calm poses, levitating `∞` halo, flickering chalice flame, and illuminated stone runes.
- Replaced dynamically mounted animated WebP video clips (which showed initial decode glitching on mobile Telegram WebViews) with pure preloaded sprite-sheet pose switching: tapping Aurelius cycles instantaneously (`0 ms`) across `casting → shuffling → speaking → picking` alongside SVG pixel starburst VFX, whispers, and Telegram haptics.

### 2. Persistent Singleton 4-Track Lo-Fi Observatory Music Player

- Encoded four original ambient lo-fi tracks (`Mystic Draw` `2:08`, `Golden Horizon` `2:51`, `Velvet Eclipse` `2:19`, `Starlight Drift` `2:24`) at clean `128 kbps` stereo MP3 (`public/audio/*.mp3`) with `Cache-Control: public, max-age=31536000, immutable` and `?v=1` query busting.
- Hosted the `HTMLAudioElement` on a browser-level singleton (`window.__arcanumAudioEngine`) subscribed via React 19 `useSyncExternalStore`, so playback continues uninterrupted across **theme switching** (`Night` ↔ `Vellum`), **language switching** (`ru` ↔ `be` ↔ `en`, even across Next.js `[locale]` layout remounts), and **route transitions** (`/`, `/deck`, `/deck/[slug]`, `/grimoire`, `/credits`, `/privacy`).
- Starts **paused** until explicit user interaction, auto-advances across all four tracks, updates Media Session metadata, and stores only `{trackIndex, volume, muted}` in browser `localStorage` (`arcanum-audio-v1`, zero cookies).
- Built `MusicPlayer` strictly in the Nocturnal Pixel Arcana grammar (`0px` sharp corners, `2px` gold frame, custom `crispEdges` pixel icons in `PixelIcons.tsx`, animated 3-bar gold pixel equalizer when playing, track picker, pixel seek bar, and volume/mute controls): split quick-play + console trigger on desktop, single icon/equalizer button on compact mobile/Telegram.

### 3. Single Canonical Top-Bar Controls & Spacious Mobile Dialogue Replies

- Consolidated **Music Player + Language + Theme** into **one single sticky top bar**: the desktop/mobile `Header` on the web and the sticky `.tgUtilityBar` inside Telegram Mini App (`html[data-telegram='true']`).
- Removed the duplicate `.preferencesRow` and `PreferencesControls` instance from `Footer.tsx`, along with the obsolete `footer` variant styles.
- Adjusted the compact theme button text hide breakpoint to `≤ 460px` (preserving full accessible `aria-label` and `title`) and added graceful ellipsis truncation to `.tgLunarText` so the entire observatory utility strip fits cleanly on one row at `390px` mobile/Telegram widths with zero overflow.
- Removed double-nested box framing around Direct Ask message threads (`.speechBubbleChat`), widened `.chatBubbleWizard` to full column width (`100%`) with an editorial `3px` gold left accent rule, and tightened narrow-viewport padding on `.oracleStage` and `.speechBubble` to recover `+80 px` of horizontal text width on `390px` phones.

## Consequences

- Aurelius delivers true multi-pose acting and real spell motion across every ritual phase and tap interaction while remaining lightweight on first paint and accessible under reduced motion.
- Visitors can enjoy unobtrusive, persistent lo-fi music across every page without leaving the Nocturnal Pixel Arcana visual system or compromising zero-cookie privacy.
- Preferences appear once in a predictable, always-reachable sticky top bar instead of being duplicated in the footer.
