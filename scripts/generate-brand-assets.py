#!/usr/bin/env python3
"""Generate unified Amethyst & Gold pixel-art brand assets, 20-frame 5-pose pixel-grid-aligned
Magician Aurelius sprite sheet (`aurelius-sheet.webp`), 2:3 altar portrait plates
(`aurelius-idle.webp`, `aurelius-casting.webp`), full 3:4 border-free `magician-card.webp`,
bot icons, dedicated bot /start greeting banners, PWA icons, favicon, and mark.svg.

Anchored directly to the 5 pixel-locked border-free Magician poses in `scripts/sources/`:
  - `magician-idle.jpg`       (frames  0..3  — classic "As above, so below" stance)
  - `magician-picking.jpg`    (frames  4..7  — attentive lowered wand, beckoning starlight)
  - `magician-shuffling.jpg`  (frames  8..11 — amethyst flame igniting in open palm)
  - `magician-casting.jpg`    (frames 12..15 — swirling purple galaxy vortex above palm)
  - `magician-speaking.jpg`   (frames 16..19 — cosmic galaxy orb & golden shooting stars)
"""

from __future__ import annotations

import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PUBLIC_DIR = ROOT / "public"
BRAND_DIR = PUBLIC_DIR / "brand"
TYPE_DIR = PUBLIC_DIR / "type"
SOURCES_DIR = ROOT / "scripts" / "sources"
CACHE_FONTS = ROOT / ".cache" / "fonts"

POSE_FILES: tuple[tuple[str, str], ...] = (
    ("idle", "magician-idle.jpg"),
    ("picking", "magician-picking.jpg"),
    ("shuffling", "magician-shuffling.jpg"),
    ("casting", "magician-casting.jpg"),
    ("speaking", "magician-speaking.jpg"),
)

# Unified Amethyst & Gold tokens
OBSIDIAN = (18, 16, 23)           # #121017
SURFACE = (27, 23, 36)            # #1b1724
HOOD_SHADOW = (24, 15, 36)        # #180f24 — natural blink lid tone inside hood
AMETHYST_DEEP = (83, 51, 95)      # #53335f
AMETHYST = (155, 99, 232)         # #9b63e8
AMETHYST_BRIGHT = (198, 162, 248) # #c6a2f8
GOLD = (240, 196, 62)             # #f0c43e
GOLD_BRIGHT = (255, 222, 118)     # #ffde76
GOLD_DIM = (128, 98, 32)          # #806220
PARCHMENT = (233, 226, 204)       # #e9e2cc
PARCHMENT_BRIGHT = (252, 247, 232)

# Exact 2:3 archway crop on 900×1200 pose masters — matches the 4 animated WebP clips (160×240)
# pixel-for-pixel so pose frames and live animations share the identical locked temple archway!
POSE_ALTAR_CROP = (98, 0, 802, 1056)    # 704×1056 (exact 2:3 -> 160×240 native grid)
MAGICIAN_AVATAR_CROP = (120, 110, 780, 770)  # 660×660 circular-safe avatar around hood, halo & wand

SPRITE_W = 160
SPRITE_H = 240
FRAMES_PER_POSE = 4
TOTAL_FRAMES = len(POSE_FILES) * FRAMES_PER_POSE  # 20 frames (3200×240)

POSE_EYES: dict[str, tuple[tuple[int, int], tuple[int, int]]] = {
    "idle": ((74, 93), (85, 93)),
    "picking": ((76, 95), (83, 94)),
    "shuffling": ((75, 95), (83, 93)),
    "casting": ((75, 93), (83, 93)),
    "speaking": ((74, 93), (84, 93)),
}


def draw_pixel_diamond(
    d: ImageDraw.ImageDraw, cx: int, cy: int, r: int, fill: tuple[int, ...]
) -> None:
    for dy in range(-r, r + 1):
        span = r - abs(dy)
        d.line((cx - span, cy + dy, cx + span, cy + dy), fill=fill)


def draw_pixel_plus(
    d: ImageDraw.ImageDraw,
    cx: int,
    cy: int,
    arm: int,
    col: tuple[int, ...],
    core: tuple[int, ...],
) -> None:
    for k in range(-arm, arm + 1):
        d.point((cx + k, cy), fill=col)
        d.point((cx, cy + k), fill=col)
    d.point((cx, cy), fill=core)


def load_font(path: Path, size: int, weight: int | None = None) -> ImageFont.FreeTypeFont:
    font = ImageFont.truetype(str(path), size=size)
    if weight is not None:
        try:
            axes = font.get_variation_axes()
            if axes:
                vals = []
                for ax in axes:
                    tag = ax.get("name", b"")
                    tag_s = (
                        tag.decode("utf-8", errors="ignore").lower()
                        if isinstance(tag, bytes)
                        else str(tag).lower()
                    )
                    if "weight" in tag_s or tag_s == "wght":
                        vals.append(max(ax["minimum"], min(ax["maximum"], weight)))
                    else:
                        vals.append(ax["default"])
                font.set_variation_by_axes(vals)
        except Exception:
            pass
    return font


def shift_infinity_halo(base: Image.Image, dy: int) -> Image.Image:
    """Subtly levitate only the bright ∞ halo pixels (x=62..97, y=62..78) inside the dark night sky,
    keeping the stone archway, hood, and altar 100% locked with zero boiling."""
    if dy == 0:
        return base.copy()
    out = base.copy()
    src_px = base.load()
    dst_px = out.load()
    sky_fill = (19, 16, 28)

    halo_pixels: list[tuple[int, int, tuple[int, int, int]]] = []
    for y in range(62, 79):
        for x in range(62, 98):
            r, g, b = src_px[x, y]
            if (r + g + b) > 140 or (b - g > 24 and b > 70):
                halo_pixels.append((x, y, (r, g, b)))
                dst_px[x, y] = sky_fill
    for x, y, col in halo_pixels:
        ny = y + dy
        if 59 <= ny <= 80:
            dst_px[x, ny] = col
    return out


def build_pose_frame(base_160: Image.Image, pose: str, phase: int) -> Image.Image:
    """Construct one crisp 160×240 native pixel-grid living frame for a given Magician pose.
    `phase` in 0..3:
      - Gentle ∞ halo levitation (phases 1, 2)
      - Natural blink on phase 3 for calm poses (`idle`, `picking`)
      - Flickering amethyst chalice flame, celestial globe shimmer, twinkling night stars
      - Pose-tuned energy highlights (wand starburst, palm fire, galaxy sparkle, carved pillar runes)
    """
    is_energized = pose in ("shuffling", "casting")
    is_speaking = pose == "speaking"

    halo_dy = -1 if phase in (1, 2) else 0
    frame = shift_infinity_halo(base_160, halo_dy)

    if is_energized:
        frame = ImageEnhance.Brightness(frame).enhance(1.02 if phase % 2 == 0 else 1.05)
        frame = ImageEnhance.Color(frame).enhance(1.06)

    overlay = Image.new("RGBA", (SPRITE_W, SPRITE_H), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)

    # 1. INFINITY LEMNISCATE ENERGY BEADS travelling along ∞ (x=66..94, y=67..73 + halo_dy)
    lemniscate_pts = [
        (68, 68), (74, 69), (80, 70), (86, 72),
        (92, 70), (86, 67), (80, 70), (74, 72),
    ]
    p1 = lemniscate_pts[(phase * 2) % len(lemniscate_pts)]
    p2 = lemniscate_pts[(phase * 2 + 4) % len(lemniscate_pts)]
    od.point((p1[0], p1[1] + halo_dy), fill=(*PARCHMENT_BRIGHT, 235 if is_energized else 175))
    od.point((p2[0], p2[1] + halo_dy), fill=(*AMETHYST_BRIGHT, 225 if is_energized else 155))
    if is_energized:
        for hx, hy, col in (
            (61, 70 + halo_dy, GOLD_BRIGHT),
            (98, 70 + halo_dy, AMETHYST_BRIGHT),
            (80, 61 + halo_dy, AMETHYST_BRIGHT if phase % 2 == 0 else GOLD_BRIGHT),
        ):
            draw_pixel_plus(od, hx, hy, 1, (*col, 195), (*PARCHMENT_BRIGHT, 235))

    # 2. LIVING EYES — natural blink on phase 3 for calm states, arcane gleam during spells
    eye_coords = POSE_EYES[pose]
    if pose in ("idle", "picking") and phase == 3:
        for ex, ey in eye_coords:
            for ox in (-1, 0, 1):
                od.point((ex + ox, ey), fill=(*HOOD_SHADOW, 225))
                od.point((ex + ox, ey - 1), fill=(*HOOD_SHADOW, 140))
    elif is_energized:
        for ex, ey in eye_coords:
            od.point((ex, ey), fill=(*PARCHMENT_BRIGHT, 240))
            od.point((ex - 1, ey), fill=(*AMETHYST_BRIGHT, 180 if phase % 2 == 0 else 135))
            od.point((ex + 1, ey), fill=(*AMETHYST_BRIGHT, 180 if phase % 2 == 0 else 135))
    elif is_speaking and phase % 2 == 1:
        for ex, ey in eye_coords:
            od.point((ex, ey), fill=(*PARCHMENT_BRIGHT, 210))
    elif phase == 1:
        for ex, ey in eye_coords:
            od.point((ex, ey), fill=(*AMETHYST_BRIGHT, 150))

    # 3. POSE-SPECIFIC FOCAL ENERGY (wand tip / palm flame / galaxy orb)
    if pose == "idle":
        wx, wy = 57, 56
        arm = 4 if phase in (1, 2) else 3
        for r in range(-arm, arm + 1):
            a = 175 if abs(r) <= 2 else 105
            od.point((wx + r, wy), fill=(*GOLD_BRIGHT, a))
            od.point((wx, wy + r), fill=(*GOLD_BRIGHT, a))
        od.point((wx, wy), fill=(*PARCHMENT_BRIGHT, 235 if phase != 0 else 190))
        for sx, sy in (
            [(50, 50), (64, 52)],
            [(52, 48), (65, 59)],
            [(49, 54), (63, 49)],
            [(53, 62), (66, 55)],
        )[phase]:
            od.point((sx, sy), fill=(*GOLD_BRIGHT, 190))
    elif pose == "picking":
        # Twinkling starlight wisps rising from his raised right/viewer-right beckoning hand
        for sx, sy, col in (
            [(122, 108, GOLD_BRIGHT), (132, 98, AMETHYST_BRIGHT)],
            [(125, 104, PARCHMENT_BRIGHT), (135, 102, GOLD_BRIGHT)],
            [(120, 102, AMETHYST_BRIGHT), (129, 94, PARCHMENT_BRIGHT)],
            [(127, 106, GOLD_BRIGHT), (133, 96, AMETHYST_BRIGHT)],
        )[phase]:
            draw_pixel_plus(od, sx, sy, 1, (*col, 190), (*PARCHMENT_BRIGHT, 230))
    elif pose == "shuffling":
        # Rising amethyst fire sparks above his blazing open palm (~x=124, y=104..136)
        palm_sparks = [
            [(124, 128), (126, 118), (121, 108), (128, 100)],
            [(125, 125), (122, 115), (127, 105), (123, 96)],
            [(123, 127), (127, 117), (122, 107), (126, 98)],
            [(126, 124), (123, 114), (128, 104), (122, 95)],
        ][phase]
        for i_sp, (fx, fy) in enumerate(palm_sparks):
            col = PARCHMENT_BRIGHT if i_sp == 0 else (GOLD_BRIGHT if i_sp == 3 else AMETHYST_BRIGHT)
            od.point((fx, fy), fill=(*col, 230))
            od.point((fx + 1, fy - 1), fill=(*AMETHYST, 160))
    elif pose in ("casting", "speaking"):
        # Swirling pixel galaxy stars hovering above viewer-right palm (~x=124, y=96)
        orbit = [
            (116, 92), (124, 86), (134, 92), (126, 102),
            (118, 100), (132, 88), (122, 95), (130, 99),
        ]
        for k in range(3):
            gx, gy = orbit[(phase * 2 + k * 2) % len(orbit)]
            col = GOLD_BRIGHT if (k == 0 and is_speaking) else AMETHYST_BRIGHT
            draw_pixel_plus(od, gx, gy, 1, (*col, 200), (*PARCHMENT_BRIGHT, 240))
        # Blazing wand pulse on viewer-left (~x=44, y=58)
        draw_pixel_plus(
            od,
            45,
            58,
            3 if phase % 2 == 1 else 2,
            (*GOLD_BRIGHT, 210),
            (*PARCHMENT_BRIGHT, 250),
        )

    # 4. LIVING AMETHYST CHALICE FLAME (x=54..66, y=132..158)
    flame_cores = [
        [(60, 152), (61, 148), (59, 143), (62, 138), (58, 133)],
        [(61, 151), (59, 147), (62, 142), (60, 137), (63, 131)],
        [(59, 152), (62, 148), (60, 143), (58, 138), (61, 132)],
        [(61, 152), (60, 147), (58, 142), (61, 137), (59, 130)],
    ][phase]
    for idx_f, (fx, fy) in enumerate(flame_cores):
        if idx_f == 0:
            od.point((fx, fy), fill=(*PARCHMENT_BRIGHT, 235))
            od.point((fx + 1, fy), fill=(*AMETHYST_BRIGHT, 185))
        elif idx_f <= 2:
            od.point((fx, fy), fill=(*AMETHYST_BRIGHT, 220 if is_energized else 165))
            od.point((fx - 1, fy + 1), fill=(*AMETHYST, 140))
        else:
            col = GOLD_BRIGHT if (is_energized and idx_f == 4) else AMETHYST_BRIGHT
            od.point((fx, fy), fill=(*col, 205 if is_energized else 135))

    # 5. CRYSTAL CELESTIAL GLOBE INTERNAL SHIMMER (~center (36, 166))
    globe_twinkles = [(30, 160), (41, 158), (44, 172), (28, 170)]
    gx, gy = globe_twinkles[phase]
    od.point((gx, gy), fill=(*PARCHMENT_BRIGHT, 210 if is_energized else 155))
    gx2, gy2 = globe_twinkles[(phase + 2) % 4]
    od.point((gx2, gy2), fill=(*GOLD_BRIGHT, 195 if is_energized else 130))

    # 6. ASYNCHRONOUS CONSTELLATION TWINKLES inside the observatory night sky
    constellation_stars = [
        (110, 82, GOLD_BRIGHT),
        (124, 86, PARCHMENT_BRIGHT),
        (98, 48, AMETHYST_BRIGHT),
        (118, 60, GOLD_BRIGHT),
        (30, 122, GOLD_BRIGHT),
        (52, 74, AMETHYST_BRIGHT),
        (24, 100, GOLD_BRIGHT),
        (84, 44, PARCHMENT_BRIGHT),
    ]
    for idx_s, (sx, sy, col) in enumerate(constellation_stars):
        if (idx_s % 4) == phase or (is_energized and (idx_s % 2) == (phase % 2)):
            draw_pixel_plus(
                od,
                sx,
                sy,
                1,
                (*col, 205 if is_energized else 145),
                (*PARCHMENT_BRIGHT, 235 if is_energized else 190),
            )

    # 7. CARVED STONE PILLAR RUNES & ALTAR CRESCENT LUMINESCENCE during casting/shuffling
    if is_energized:
        rune_alpha = 190 if phase % 2 == 0 else 125
        for rx, ry in ((76, 218), (75, 221), (75, 224), (76, 227)):
            od.point((rx, ry), fill=(*GOLD_BRIGHT, rune_alpha))
        for px_r, py_r, col in (
            (4, 102, AMETHYST_BRIGHT),
            (5, 124, GOLD_BRIGHT),
            (5, 146, AMETHYST_BRIGHT),
            (155, 102, GOLD_BRIGHT),
            (155, 124, AMETHYST_BRIGHT),
            (155, 146, GOLD_BRIGHT),
        ):
            od.point((px_r, py_r), fill=(*col, rune_alpha))
            od.point((px_r, py_r + 1), fill=(*col, rune_alpha // 2))

    return Image.alpha_composite(frame.convert("RGBA"), overlay).convert("RGB")


def render_animated_magician_frames() -> None:
    """Save complete border-free 3:4 `magician-card.webp`, 20-frame 5-pose pixel-grid sprite sheet
    (`aurelius-sheet.webp`), and crisp 2:3 idle/casting plates."""
    idle_src = Image.open(SOURCES_DIR / "magician-idle.jpg").convert("RGB")

    # 1. Complete border-free 3:4 Magician temple scene (`480×640`, 160×213 pixel grid ×3)
    full_160 = idle_src.resize((160, 213), Image.Resampling.LANCZOS)
    full_480 = full_160.resize((480, 640), Image.Resampling.NEAREST)
    full_480.save(BRAND_DIR / "magician-card.webp", format="WEBP", quality=92, method=6)

    # 2. 20-frame horizontal sprite sheet (`3200×240` = 5 poses × 4 frames @ 160×240 exact 2:3)
    sheet = Image.new("RGB", (SPRITE_W * TOTAL_FRAMES, SPRITE_H), OBSIDIAN)
    idle_frame_0: Image.Image | None = None
    casting_frame_1: Image.Image | None = None

    frame_cursor = 0
    for pose_name, filename in POSE_FILES:
        raw_pose = Image.open(SOURCES_DIR / filename).convert("RGB")
        base_160 = raw_pose.crop(POSE_ALTAR_CROP).resize(
            (SPRITE_W, SPRITE_H), Image.Resampling.LANCZOS
        )
        for phase in range(FRAMES_PER_POSE):
            fr = build_pose_frame(base_160, pose_name, phase)
            sheet.paste(fr, (frame_cursor * SPRITE_W, 0))
            if pose_name == "idle" and phase == 0:
                idle_frame_0 = fr
            if pose_name == "casting" and phase == 1:
                casting_frame_1 = fr
            frame_cursor += 1

    sheet.save(BRAND_DIR / "aurelius-sheet.webp", format="WEBP", quality=92, method=6)

    # 3. Companion static 2:3 portraits (`320×480` ×2 NEAREST) for fallback & Telegram banners
    assert idle_frame_0 is not None and casting_frame_1 is not None
    idle_frame_0.resize((320, 480), Image.Resampling.NEAREST).save(
        BRAND_DIR / "aurelius-idle.webp", format="WEBP", quality=92, method=6
    )
    casting_frame_1.resize((320, 480), Image.Resampling.NEAREST).save(
        BRAND_DIR / "aurelius-casting.webp", format="WEBP", quality=92, method=6
    )


def draw_pixel_ring(d: ImageDraw.ImageDraw, cx: int, cy: int, r: int) -> None:
    d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=GOLD, width=2)
    d.ellipse((cx - r + 5, cy - r + 5, cx + r - 5, cy + r - 5), outline=AMETHYST_DEEP, width=1)
    for i in range(24):
        ang = math.radians(i * 15.0)
        major = i % 6 == 0
        t = 6 if major else 3
        d.line(
            (
                round(cx + math.cos(ang) * (r - t)),
                round(cy + math.sin(ang) * (r - t)),
                round(cx + math.cos(ang) * (r + (2 if major else 0))),
                round(cy + math.sin(ang) * (r + (2 if major else 0))),
            ),
            fill=GOLD_BRIGHT if major else GOLD_DIM,
            width=2 if major else 1,
        )


def render_arcanum_bot_icon() -> Image.Image:
    """256x256 circular-safe Gold & Amethyst Tarot Triptych -> 1024x1024."""
    G = 256
    img = Image.new("RGB", (G, G), OBSIDIAN)
    d = ImageDraw.Draw(img)
    cx = cy = G // 2

    for sx, sy, col in (
        (50, 74, AMETHYST_BRIGHT),
        (206, 70, GOLD_BRIGHT),
        (68, 196, PARCHMENT),
        (190, 192, AMETHYST),
        (128, 36, GOLD_BRIGHT),
    ):
        draw_pixel_diamond(d, sx, sy, 2, col)

    draw_pixel_ring(d, cx, cy, 106)

    def side_card(angle: float, fill: tuple[int, int, int]) -> Image.Image:
        c = Image.new("RGBA", (110, 150), (0, 0, 0, 0))
        cd = ImageDraw.Draw(c)
        cd.rectangle((24, 18, 86, 132), fill=fill, outline=GOLD, width=2)
        cd.rectangle((28, 22, 82, 128), outline=AMETHYST, width=1)
        draw_pixel_diamond(cd, 55, 75, 11, OBSIDIAN)
        draw_pixel_diamond(cd, 55, 75, 7, GOLD)
        return c.rotate(angle, resample=Image.Resampling.NEAREST, expand=False)

    rgba = img.convert("RGBA")
    rgba.alpha_composite(side_card(16, (44, 28, 60)), (cx - 55 - 30, cy - 75 + 4))
    rgba.alpha_composite(side_card(-16, (44, 28, 60)), (cx - 55 + 30, cy - 75 + 4))

    d = ImageDraw.Draw(rgba)
    x0, y0, x1, y1 = cx - 38, cy - 64, cx + 38, cy + 64
    d.rectangle((x0 + 3, y0 + 3, x1 + 3, y1 + 3), fill=(8, 6, 12, 255))
    d.rectangle((x0, y0, x1, y1), fill=SURFACE, outline=GOLD_BRIGHT, width=3)
    d.rectangle((x0 + 5, y0 + 5, x1 - 5, y1 - 5), outline=AMETHYST, width=1)
    for bx, by in ((x0 + 2, y0 + 2), (x1 - 4, y0 + 2), (x0 + 2, y1 - 4), (x1 - 4, y1 - 4)):
        d.rectangle((bx, by, bx + 2, by + 2), fill=PARCHMENT)

    for r in range(-22, 23):
        d.point((cx + r, cy - 4), fill=GOLD_BRIGHT)
        d.point((cx, cy - 4 + r), fill=GOLD_BRIGHT)
    for r in range(-14, 15):
        d.point((cx + r, cy - 4 + r), fill=AMETHYST_BRIGHT)
        d.point((cx + r, cy - 4 - r), fill=AMETHYST_BRIGHT)
    draw_pixel_diamond(d, cx, cy - 4, 10, GOLD_BRIGHT)
    draw_pixel_diamond(d, cx, cy - 4, 7, OBSIDIAN)
    draw_pixel_diamond(d, cx, cy - 4, 4, AMETHYST_BRIGHT)
    draw_pixel_diamond(d, cx, cy - 4, 2, PARCHMENT)

    d.line((cx - 14, y0 + 14, cx + 14, y0 + 14), fill=GOLD, width=2)
    draw_pixel_diamond(d, cx, y0 + 14, 3, PARCHMENT)
    d.rectangle((x0 + 12, y1 - 20, x1 - 12, y1 - 11), fill=OBSIDIAN, outline=GOLD, width=1)
    for dx, col in ((-10, AMETHYST_BRIGHT), (0, PARCHMENT), (10, GOLD_BRIGHT)):
        d.rectangle((cx + dx - 2, y1 - 17, cx + dx + 2, y1 - 13), fill=col)

    return rgba.convert("RGB").resize((1024, 1024), Image.Resampling.NEAREST)


def render_aurelium_bot_icon() -> Image.Image:
    """256x256 circular-safe Magician Aurelius icon framed in Gold & Amethyst -> 1024x1024."""
    G = 256
    raw = Image.open(SOURCES_DIR / "magician-idle.jpg").convert("RGB")
    portrait = raw.crop(MAGICIAN_AVATAR_CROP).resize((198, 198), Image.Resampling.LANCZOS)

    canvas = Image.new("RGB", (G, G), OBSIDIAN)
    mask = Image.new("L", (G, G), 0)
    ImageDraw.Draw(mask).ellipse((29, 29, 227, 227), fill=255)
    temp = Image.new("RGB", (G, G), OBSIDIAN)
    temp.paste(portrait, (29, 29))
    canvas = Image.composite(temp, canvas, mask)

    d = ImageDraw.Draw(canvas)
    draw_pixel_ring(d, 128, 128, 106)
    draw_pixel_diamond(d, 128, 22, 4, AMETHYST_BRIGHT)
    draw_pixel_diamond(d, 128, 22, 2, PARCHMENT)
    draw_pixel_diamond(d, 128, 234, 4, GOLD_BRIGHT)
    draw_pixel_diamond(d, 22, 128, 3, GOLD)
    draw_pixel_diamond(d, 234, 128, 3, AMETHYST)
    return canvas.resize((1024, 1024), Image.Resampling.NEAREST)


def render_bot_greeting_banners() -> None:
    """Dedicated 1200x675 greeting photos for @arcanum_fate_bot and @arcanum_aurelium_bot /start."""
    f_eyebrow = load_font(CACHE_FONTS / "JetBrainsMono-Variable.ttf", 16, weight=500)
    f_sub = load_font(CACHE_FONTS / "CormorantGaramond-Variable.ttf", 30, weight=600)
    f_meta = load_font(CACHE_FONTS / "JetBrainsMono-Variable.ttf", 14, weight=500)

    def base_banner() -> Image.Image:
        img = Image.new("RGB", (1200, 675), OBSIDIAN)
        d = ImageDraw.Draw(img)
        for y in range(48, 630, 32):
            for x in range(48, 1152, 32):
                d.point((x, y), fill=(44, 34, 58))
        d.rectangle((18, 18, 1181, 656), outline=GOLD, width=2)
        d.rectangle((26, 26, 1173, 648), outline=AMETHYST_DEEP, width=1)
        for cx, cy, col in (
            (18, 18, GOLD_BRIGHT),
            (1171, 18, AMETHYST_BRIGHT),
            (18, 646, AMETHYST_BRIGHT),
            (1171, 646, GOLD_BRIGHT),
        ):
            d.rectangle((cx, cy, cx + 10, cy + 10), fill=col)
        return img

    # 1. @arcanum_fate_bot greeting banner (exact 3:4 Magician plate on right)
    g1 = base_banner()
    d1 = ImageDraw.Draw(g1)
    mag = Image.open(BRAND_DIR / "magician-card.webp").convert("RGB").resize((390, 520), Image.Resampling.NEAREST)
    g1.paste(mag, (738, 78))
    d1.rectangle((736, 76, 1129, 599), outline=GOLD_BRIGHT, width=2)

    lx = 72
    d1.text((lx, 128), "ARCANUM · TELEGRAM MINI APP", font=f_eyebrow, fill=AMETHYST_BRIGHT)
    mask = Image.open(TYPE_DIR / "ru" / "hero-brand.png").convert("RGBA")
    mw, mh = mask.size
    tw = min(560, mw)
    th = round(mh * (tw / mw))
    m_res = mask.resize((tw, th), Image.Resampling.NEAREST)
    g1.paste(Image.new("RGB", (tw, th), PARCHMENT), (lx, 174), m_res.getchannel("A"))

    by = 174 + th + 28
    d1.rectangle((lx, by, lx + 120, by + 6), fill=GOLD_BRIGHT)
    d1.rectangle((lx + 130, by, lx + 250, by + 6), fill=AMETHYST)

    d1.text((lx, by + 32), "78 архивных гравюр Таро 1909 года", font=f_sub, fill=PARCHMENT)
    d1.text((lx, by + 76), "Два ритуала: Расклад и прямой вопрос", font=f_sub, fill=PARCHMENT)
    d1.text((lx, by + 120), "Личный Гримуар без куки и трекеров", font=f_sub, fill=(192, 182, 200))

    d1.line((lx, 560, 686, 560), fill=AMETHYST_DEEP, width=1)
    d1.text((lx, 578), "@ARCANUM_FATE_BOT  ·  @ARCANUM_AURELIUM_BOT  ·  RU / BE / EN", font=f_meta, fill=GOLD)
    g1.save(BRAND_DIR / "arcanum-greeting.jpg", format="JPEG", quality=92, optimize=True)

    # 2. @arcanum_aurelium_bot greeting banner (exact 2:3 casting galaxy pose on left)
    g2 = base_banner()
    d2 = ImageDraw.Draw(g2)
    aur = Image.open(BRAND_DIR / "aurelius-casting.webp").convert("RGB").resize((336, 504), Image.Resampling.NEAREST)
    g2.paste(aur, (92, 86))
    d2.rectangle((90, 84, 429, 591), outline=AMETHYST_BRIGHT, width=2)
    for cx, cy, col in (
        (86, 80, GOLD_BRIGHT),
        (425, 80, GOLD_BRIGHT),
        (86, 587, AMETHYST_BRIGHT),
        (425, 587, AMETHYST_BRIGHT),
    ):
        d2.rectangle((cx, cy, cx + 8, cy + 8), fill=col)

    rx = 500
    d2.text((rx, 134), "STARGAZER AURELIUS · AI WIZARD", font=f_eyebrow, fill=GOLD_BRIGHT)
    f_h = load_font(CACHE_FONTS / "CormorantGaramond-Italic-Variable.ttf", 76, weight=600)
    d2.text((rx, 172), "Аурелий", font=f_h, fill=PARCHMENT)
    d2.rectangle((rx, 276, rx + 120, 282), fill=AMETHYST)
    d2.rectangle((rx + 130, 276, rx + 250, 282), fill=GOLD_BRIGHT)

    d2.text((rx, 314), "Спроси о судьбе, выборе или дне —", font=f_sub, fill=PARCHMENT)
    d2.text((rx, 358), "я отвечу одним живым голосом", font=f_sub, fill=PARCHMENT)
    d2.text((rx, 402), "или вытяну карту прямо в чате.", font=f_sub, fill=(192, 182, 200))

    d2.rectangle((rx, 468, 1126, 532), fill=SURFACE, outline=GOLD, width=2)
    d2.text((rx + 22, 490), "/card  ·  /fate [вопрос]  ·  /topic", font=f_meta, fill=GOLD_BRIGHT)
    d2.text((rx, 578), "@ARCANUM_AURELIUM_BOT  ·  @ARCANUM_FATE", font=f_meta, fill=AMETHYST_BRIGHT)
    g2.save(BRAND_DIR / "aurelius-greeting.jpg", format="JPEG", quality=92, optimize=True)


def write_pixel_mark_svg() -> None:
    """Crisp 16x16 Gold & Amethyst pixel-art Tarot emblem."""
    grid = [
        "................",
        "..gggggggggggg..",
        ".gddddddddddddg.",
        ".gdp...yy...pdg.",
        ".gd....yy....dg.",
        ".gd...yyyy...dg.",
        ".gd..yyppvy..dg.",
        ".gdyyypvvpyyydg.",
        ".gd..yyppvy..dg.",
        ".gd...yyyy...dg.",
        ".gd....yy....dg.",
        ".gd..y.yy.y..dg.",
        ".gdp..vvvv..pdg.",
        ".gddddddddddddg.",
        "..gggggggggggg..",
        "................",
    ]
    colors = {
        ".": None,
        "g": "#f0c43e",
        "d": "#121017",
        "y": "#ffd966",
        "p": "#9b63e8",
        "v": "#e9e2cc",
    }
    rects = [
        f'  <rect x="{x}" y="{y}" width="1" height="1" fill="{colors[ch]}"/>'
        for y, row in enumerate(grid)
        for x, ch in enumerate(row)
        if colors[ch]
    ]
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" '
        'viewBox="0 0 16 16" shape-rendering="crispEdges">\n'
        '  <rect width="16" height="16" fill="#121017"/>\n'
        + "\n".join(rects)
        + "\n</svg>\n"
    )
    (BRAND_DIR / "mark.svg").write_text(svg, encoding="utf-8")


def main() -> None:
    BRAND_DIR.mkdir(parents=True, exist_ok=True)
    render_animated_magician_frames()

    arcanum_1024 = render_arcanum_bot_icon()
    arcanum_1024.save(BRAND_DIR / "arcanum-bot-icon.png", format="PNG", optimize=True)
    arcanum_1024.save(BRAND_DIR / "arcanum-bot-icon.jpg", format="JPEG", quality=93, optimize=True)

    aurelium_1024 = render_aurelium_bot_icon()
    aurelium_1024.save(BRAND_DIR / "aurelium-bot-icon.png", format="PNG", optimize=True)
    aurelium_1024.save(BRAND_DIR / "aurelium-bot-icon.jpg", format="JPEG", quality=93, optimize=True)

    render_bot_greeting_banners()

    arcanum_1024.resize((512, 512), Image.Resampling.NEAREST).save(
        PUBLIC_DIR / "icon-512.png", format="PNG", optimize=True
    )
    arcanum_1024.resize((192, 192), Image.Resampling.NEAREST).save(
        PUBLIC_DIR / "icon-192.png", format="PNG", optimize=True
    )
    arcanum_1024.resize((180, 180), Image.Resampling.NEAREST).save(
        PUBLIC_DIR / "apple-touch-icon.png", format="PNG", optimize=True
    )
    arcanum_1024.resize((64, 64), Image.Resampling.NEAREST).save(
        PUBLIC_DIR / "favicon.ico", format="ICO", sizes=[(16, 16), (32, 32), (48, 48)]
    )

    write_pixel_mark_svg()
    sheet_kib = (BRAND_DIR / "aurelius-sheet.webp").stat().st_size // 1024
    print(
        f"✔ Generated 20-frame 5-pose pixel-grid Aurelius sprite sheet (3200×240, {sheet_kib} KiB), "
        "3:4 magician-card, 2:3 altar plates, bot icons, greeting banners, favicons, and mark.svg."
    )


if __name__ == "__main__":
    main()
