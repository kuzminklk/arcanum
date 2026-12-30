#!/usr/bin/env python3
"""Generate unified Amethyst & Gold pixel-art brand assets, 8-frame pixel-grid-aligned
Magician Aurelius sprite sheet (`aurelius-sheet.webp`), 4:5 altar portrait frames
(`aurelius-idle.webp`, `aurelius-casting.webp`, `magician-card.webp`), bot icons,
dedicated bot /start greeting banners, PWA icons, favicon, and mark.svg.

Anchored directly to the Nano Banana 3 "The Magician" plate (`scripts/sources/magician-nb3.jpg`).
"""

from __future__ import annotations

import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PUBLIC_DIR = ROOT / "public"
BRAND_DIR = PUBLIC_DIR / "brand"
TYPE_DIR = PUBLIC_DIR / "type"
CACHE_FONTS = ROOT / ".cache" / "fonts"
MAGICIAN_SRC = ROOT / "scripts" / "sources" / "magician-nb3.jpg"

# Unified Amethyst & Gold tokens
OBSIDIAN = (18, 16, 23)           # #121017
SURFACE = (27, 23, 36)            # #1b1724
HOOD_SHADOW = (26, 17, 38)        # #1a1126 — natural blink lid tone inside hood
AMETHYST_DEEP = (83, 51, 95)      # #53335f
AMETHYST = (155, 99, 232)         # #9b63e8
AMETHYST_BRIGHT = (198, 162, 248) # #c6a2f8
GOLD = (240, 196, 62)             # #f0c43e
GOLD_BRIGHT = (255, 222, 118)     # #ffde76
GOLD_DIM = (128, 98, 32)          # #806220
PARCHMENT = (233, 226, 204)       # #e9e2cc
PARCHMENT_BRIGHT = (252, 247, 232)

# Border-free crops of scripts/sources/magician-nb3.jpg (1500x2000; native art pixel ~7.2px):
# Full 4:5 observatory altar scene showcasing stone archway, carved rune pillars,
# crystal globe, flaming chalice, dagger, wand, star-map scroll, and armillary sphere.
MAGICIAN_ALTAR_CROP = (172, 224, 1328, 1664)     # 1156x1440 (exact 4:5 -> 160x200 native grid)
MAGICIAN_AVATAR_CROP = (220, 270, 1280, 1330)    # 1060x1060 (square circular-safe bot avatar)

SPRITE_W = 160
SPRITE_H = 200
SPRITE_FRAMES = 8  # 0..3 ambient idle (+ blink on frame 3); 4..7 arcane casting/speaking surge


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
    """Subtly levitate only the bright ∞ halo pixels (x=63..97, y=37..51) inside the dark night sky,
    keeping the stone archway and hood 100% locked with zero boiling."""
    if dy == 0:
        return base.copy()
    out = base.copy()
    src_px = base.load()
    dst_px = out.load()
    sky_fill = (20, 17, 29)

    halo_pixels: list[tuple[int, int, tuple[int, int, int]]] = []
    for y in range(37, 52):
        for x in range(63, 98):
            r, g, b = src_px[x, y]
            # Bright gold or purple pixels belonging to the lemniscate halo
            if (r + g + b) > 130 or (b - g > 24 and b > 65):
                halo_pixels.append((x, y, (r, g, b)))
                dst_px[x, y] = sky_fill
    for x, y, col in halo_pixels:
        ny = y + dy
        if 34 <= ny <= 53:
            dst_px[x, ny] = col
    return out


def build_aurelius_frame(base_160: Image.Image, frame_idx: int) -> Image.Image:
    """Construct one crisp 160×200 native pixel-grid animation frame for Magician Aurelius.
      0..3: Ambient idle loop (gentle halo float, chalice fire flicker, star twinkles, natural blink on frame 3)
      4..7: Arcane casting/speaking surge (expanding wand starburst, glowing eyes, rising embers, lit runes)
    """
    is_casting = frame_idx >= 4
    phase = frame_idx % 4

    # Levitate ∞ halo gently inside the locked stone archway
    halo_dy = -1 if phase in (1, 2) else 0
    frame = shift_infinity_halo(base_160, halo_dy)

    if is_casting:
        # Subtle warmth/chroma lift during active spellcasting
        frame = ImageEnhance.Brightness(frame).enhance(1.03 if phase % 2 == 0 else 1.06)
        frame = ImageEnhance.Color(frame).enhance(1.08)

    overlay = Image.new("RGBA", (SPRITE_W, SPRITE_H), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)

    # 1. WAND TIP GOLDEN STARBURST at (56, 25)
    wx, wy = 56, 25
    if not is_casting:
        # Gentle living wand sparkle breathing across 4 idle frames
        arm = 4 if phase in (1, 2) else 3
        for r in range(-arm, arm + 1):
            a = 175 if abs(r) <= 2 else 110
            od.point((wx + r, wy), fill=(*GOLD_BRIGHT, a))
            od.point((wx, wy + r), fill=(*GOLD_BRIGHT, a))
        od.point((wx, wy), fill=(*PARCHMENT_BRIGHT, 230 if phase != 0 else 190))
        wand_sparks = [
            [(48, 19), (63, 21)],
            [(50, 17), (64, 29)],
            [(47, 23), (62, 18)],
            [(52, 32), (65, 24)],
        ][phase]
        for sx, sy in wand_sparks:
            od.point((sx, sy), fill=(*GOLD_BRIGHT, 195))
    else:
        # Dynamic 4-frame arcane starburst surge
        cardinal = (7, 9, 8, 10)[phase]
        diag = (4, 6, 5, 6)[phase]
        for r in range(-cardinal, cardinal + 1):
            fade = max(85, 235 - abs(r) * 18)
            od.point((wx + r, wy), fill=(*GOLD_BRIGHT, fade))
            od.point((wx, wy + r), fill=(*GOLD_BRIGHT, fade))
        for r in range(-diag, diag + 1):
            fade = max(75, 205 - abs(r) * 22)
            od.point((wx + r, wy + r), fill=(*GOLD, fade))
            od.point((wx + r, wy - r), fill=(*GOLD, fade))
        draw_pixel_diamond(od, wx, wy, 3 if phase % 2 == 1 else 2, (*GOLD_BRIGHT, 225))
        draw_pixel_diamond(od, wx, wy, 1, (*PARCHMENT_BRIGHT, 255))
        # Orbiting golden spark motes flaring off the wand
        for dx, dy in (
            [(-10, -5), (9, -7), (-7, 8), (11, 4)],
            [(-12, -2), (7, -10), (-9, 6), (8, 9)],
            [(-8, -9), (11, -3), (-5, 10), (10, 6)],
            [(-11, -7), (6, -9), (-10, 4), (12, 2)],
        )[phase]:
            od.point((wx + dx, wy + dy), fill=(*PARCHMENT_BRIGHT, 220))
            od.point((wx + dx, wy + dy + 1), fill=(*GOLD, 145))

    # 2. INFINITY LEMNISCATE ENERGY BEADS (travelling along ∞ at y=39..49 + halo_dy)
    lemniscate_pts = [
        (68, 41), (75, 42), (80, 44), (86, 46),
        (92, 44), (87, 40), (80, 44), (73, 47),
    ]
    p1 = lemniscate_pts[(phase * 2) % len(lemniscate_pts)]
    p2 = lemniscate_pts[(phase * 2 + 4) % len(lemniscate_pts)]
    od.point((p1[0], p1[1] + halo_dy), fill=(*PARCHMENT_BRIGHT, 235 if is_casting else 175))
    od.point((p2[0], p2[1] + halo_dy), fill=(*AMETHYST_BRIGHT, 225 if is_casting else 155))
    if is_casting:
        # Flanking arcane halo crosses
        for hx, hy, col in (
            (62, 44 + halo_dy, GOLD_BRIGHT),
            (98, 44 + halo_dy, AMETHYST_BRIGHT),
            (80, 35 + halo_dy, AMETHYST_BRIGHT if phase % 2 == 0 else GOLD_BRIGHT),
            (80, 52 + halo_dy, GOLD_BRIGHT if phase % 2 == 0 else AMETHYST_BRIGHT),
        ):
            draw_pixel_plus(od, hx, hy, 1, (*col, 200), (*PARCHMENT_BRIGHT, 240))

    # 3. LIVING EYES at (75, 68) and (84, 68) — natural blink on Frame 3, arcane gleam when casting
    eye_coords = ((75, 68), (84, 68))
    if frame_idx == 3:
        # Natural blink: softly dim glowing pupils into hood shadow for 1 beat
        for ex, ey in eye_coords:
            for ox in (-1, 0, 1):
                od.point((ex + ox, ey), fill=(*HOOD_SHADOW, 225))
                od.point((ex + ox, ey - 1), fill=(*HOOD_SHADOW, 130))
    elif not is_casting:
        if phase == 1:
            for ex, ey in eye_coords:
                od.point((ex, ey), fill=(*AMETHYST_BRIGHT, 165))
    else:
        for ex, ey in eye_coords:
            od.point((ex, ey), fill=(*PARCHMENT_BRIGHT, 245))
            od.point((ex - 1, ey), fill=(*AMETHYST_BRIGHT, 190 if phase % 2 == 0 else 150))
            od.point((ex + 1, ey), fill=(*AMETHYST_BRIGHT, 190 if phase % 2 == 0 else 150))
            od.point((ex, ey - 1), fill=(*AMETHYST, 115))

    # 4. LIVING AMETHYST CHALICE FLAME (x=53..65, y=108..131)
    # 4-frame curling pixel flame tongues + rising embers
    flame_cores = [
        [(58, 126), (59, 123), (57, 119), (60, 115), (56, 111)],
        [(59, 125), (57, 122), (60, 118), (58, 114), (61, 109)],
        [(57, 126), (60, 123), (58, 119), (56, 115), (59, 110)],
        [(59, 126), (58, 122), (56, 118), (59, 114), (57, 108)],
    ][phase]
    for idx_f, (fx, fy) in enumerate(flame_cores):
        if idx_f == 0:
            od.point((fx, fy), fill=(*PARCHMENT_BRIGHT, 235))
            od.point((fx + 1, fy), fill=(*AMETHYST_BRIGHT, 185))
        elif idx_f <= 2:
            od.point((fx, fy), fill=(*AMETHYST_BRIGHT, 220 if is_casting else 165))
            od.point((fx - 1, fy + 1), fill=(*AMETHYST, 145))
        else:
            col = GOLD_BRIGHT if (is_casting and idx_f == 4) else AMETHYST_BRIGHT
            od.point((fx, fy), fill=(*col, 210 if is_casting else 140))
    if is_casting:
        # Extra rising chalice embers climbing above the cup
        for mx, my, col in (
            (54, 113 - phase * 2, AMETHYST_BRIGHT),
            (63, 116 - phase * 2, GOLD_BRIGHT),
            (58, 106 - phase * 2, PARCHMENT_BRIGHT),
            (61, 109 - phase * 2, AMETHYST),
        ):
            od.point((mx, my), fill=(*col, 225))

    # 5. CRYSTAL CELESTIAL GLOBE INTERNAL SHIMMER (center ~(32, 140))
    globe_twinkles = [
        (26, 134), (36, 132), (39, 146), (24, 144),
    ]
    gx, gy = globe_twinkles[phase]
    od.point((gx, gy), fill=(*PARCHMENT_BRIGHT, 210 if is_casting else 155))
    gx2, gy2 = globe_twinkles[(phase + 2) % 4]
    od.point((gx2, gy2), fill=(*GOLD_BRIGHT, 195 if is_casting else 130))

    # 6. ASYNCHRONOUS CONSTELLATION TWINKLES inside the observatory night sky
    constellation_stars = [
        (114, 68, GOLD_BRIGHT),
        (131, 72, PARCHMENT_BRIGHT),
        (137, 82, GOLD_BRIGHT),
        (128, 56, AMETHYST_BRIGHT),
        (99, 25, AMETHYST_BRIGHT),
        (27, 102, GOLD_BRIGHT),
        (54, 52, AMETHYST_BRIGHT),
        (18, 83, GOLD_BRIGHT),
    ]
    for idx_s, (sx, sy, col) in enumerate(constellation_stars):
        active_star = (idx_s % 4) == phase or (is_casting and (idx_s % 2) == (phase % 2))
        if active_star:
            draw_pixel_plus(
                od,
                sx,
                sy,
                1,
                (*col, 210 if is_casting else 150),
                (*PARCHMENT_BRIGHT, 240 if is_casting else 195),
            )

    # 7. CARVED STONE PILLAR RUNES & ALTAR CRESCENT LUMINESCENCE during casting
    if is_casting:
        rune_alpha = 185 if phase % 2 == 0 else 125
        # Altar crescent highlight at (76..79, 188..194)
        for rx, ry in ((76, 188), (75, 190), (75, 192), (76, 194)):
            od.point((rx, ry), fill=(*GOLD_BRIGHT, rune_alpha))
        # Left & right stone pillar carved glyphs glowing softly in amethyst & gold
        for px_r, py_r, col in (
            (5, 76, AMETHYST_BRIGHT),
            (6, 98, GOLD_BRIGHT),
            (6, 120, AMETHYST_BRIGHT),
            (154, 76, GOLD_BRIGHT),
            (154, 98, AMETHYST_BRIGHT),
            (154, 120, GOLD_BRIGHT),
        ):
            od.point((px_r, py_r), fill=(*col, rune_alpha))
            od.point((px_r, py_r + 1), fill=(*col, rune_alpha // 2))

    return Image.alpha_composite(frame.convert("RGBA"), overlay).convert("RGB")


def render_animated_magician_frames() -> None:
    """Save 4:5 Magician archway scene, 8-frame pixel-grid sprite sheet (`aurelius-sheet.webp`),
    and crisp idle/casting hero plates."""
    raw = Image.open(MAGICIAN_SRC).convert("RGB")

    # Exact 160×200 native pixel grid of the complete 4:5 altar archway scene
    base_160 = raw.crop(MAGICIAN_ALTAR_CROP).resize((SPRITE_W, SPRITE_H), Image.Resampling.LANCZOS)

    # 1. Border-free Magician archway scene WebP (`480×600`, 4:5)
    full_480 = base_160.resize((480, 600), Image.Resampling.NEAREST)
    full_480.save(BRAND_DIR / "magician-card.webp", format="WEBP", lossless=True, method=6)

    # 2. 8-frame horizontal sprite sheet (`1280×200`, native 160×200 pixel grid, lossless WebP)
    sheet = Image.new("RGB", (SPRITE_W * SPRITE_FRAMES, SPRITE_H), OBSIDIAN)
    frames: list[Image.Image] = []
    for idx in range(SPRITE_FRAMES):
        fr = build_aurelius_frame(base_160, idx)
        frames.append(fr)
        sheet.paste(fr, (idx * SPRITE_W, 0))
    sheet.save(BRAND_DIR / "aurelius-sheet.webp", format="WEBP", lossless=True, method=6)

    # 3. Companion static 4:5 portraits (`320×400` ×2 NEAREST) for fallback & Telegram banners
    frames[0].resize((320, 400), Image.Resampling.NEAREST).save(
        BRAND_DIR / "aurelius-idle.webp", format="WEBP", lossless=True, method=6
    )
    frames[5].resize((320, 400), Image.Resampling.NEAREST).save(
        BRAND_DIR / "aurelius-casting.webp", format="WEBP", lossless=True, method=6
    )

    legacy = BRAND_DIR / "wizard-aurelius.webp"
    if legacy.exists():
        legacy.unlink()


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
    raw = Image.open(MAGICIAN_SRC).convert("RGB")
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

    # 1. @arcanum_fate_bot greeting banner
    g1 = base_banner()
    d1 = ImageDraw.Draw(g1)
    mag = Image.open(BRAND_DIR / "magician-card.webp").convert("RGB").resize((416, 520), Image.Resampling.NEAREST)
    g1.paste(mag, (716, 78))
    d1.rectangle((714, 76, 1133, 599), outline=GOLD_BRIGHT, width=2)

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

    d1.line((lx, 560, 668, 560), fill=AMETHYST_DEEP, width=1)
    d1.text((lx, 578), "@ARCANUM_FATE_BOT  ·  @ARCANUM_AURELIUM_BOT  ·  RU / BE / EN", font=f_meta, fill=GOLD)
    g1.save(BRAND_DIR / "arcanum-greeting.jpg", format="JPEG", quality=92, optimize=True)

    # 2. @arcanum_aurelium_bot greeting banner
    g2 = base_banner()
    d2 = ImageDraw.Draw(g2)
    aur = Image.open(BRAND_DIR / "aurelius-casting.webp").convert("RGB").resize((400, 500), Image.Resampling.NEAREST)
    g2.paste(aur, (78, 88))
    d2.rectangle((76, 86, 479, 589), outline=AMETHYST_BRIGHT, width=2)
    for cx, cy, col in (
        (72, 82, GOLD_BRIGHT),
        (475, 82, GOLD_BRIGHT),
        (72, 585, AMETHYST_BRIGHT),
        (475, 585, AMETHYST_BRIGHT),
    ):
        d2.rectangle((cx, cy, cx + 8, cy + 8), fill=col)

    rx = 548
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
    print(
        "✔ Generated 8-frame pixel-grid Aurelius sprite sheet (1280×200), 4:5 altar frames, "
        "bot icons, greeting banners, favicons, and mark.svg."
    )


if __name__ == "__main__":
    main()
