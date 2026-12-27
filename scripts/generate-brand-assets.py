#!/usr/bin/env python3
"""Generate the Arcanum Application & Bot icon suite, Aurelius Wizard Bot icon, and mark.svg.

Designed for both circular Telegram avatar masks (safe zone r <= 440 on 1024x1024)
and square PWA / browser favicons (16..512 px) in the Nocturnal Arcana palette.
"""

from __future__ import annotations

import math
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
PUBLIC_DIR = ROOT / "public"
BRAND_DIR = PUBLIC_DIR / "brand"

OBSIDIAN = (11, 9, 14, 255)
VELVET = (20, 16, 28, 255)
UMBER = (48, 36, 23, 255)
GOLD_DIM = (132, 100, 38, 255)
GOLD = (212, 168, 56, 255)
GOLD_BRIGHT = (232, 194, 92, 255)
VELLUM = (244, 234, 213, 255)


def draw_degree_ring(
    draw: ImageDraw.ImageDraw, cx: int, cy: int, r_outer: int, ticks: int = 72, stroke: int = 5
) -> None:
    draw.ellipse(
        [cx - r_outer, cy - r_outer, cx + r_outer, cy + r_outer], outline=GOLD, width=stroke
    )
    r_inner = r_outer - 34
    draw.ellipse(
        [cx - r_inner, cy - r_inner, cx + r_inner, cy + r_inner],
        outline=GOLD_DIM,
        width=max(2, stroke // 2),
    )
    for i in range(ticks):
        ang = math.radians(i * (360.0 / ticks))
        is_major = i % 6 == 0
        t_len = 30 if is_major else 15
        x1 = cx + math.cos(ang) * (r_outer - t_len)
        y1 = cy + math.sin(ang) * (r_outer - t_len)
        x2 = cx + math.cos(ang) * r_outer
        y2 = cy + math.sin(ang) * r_outer
        draw.line(
            [(x1, y1), (x2, y2)],
            fill=GOLD_BRIGHT if is_major else GOLD_DIM,
            width=stroke if is_major else max(2, stroke // 2),
        )


def make_rotated_card(
    w: int,
    h: int,
    angle_deg: float,
    fill_rgba: tuple[int, int, int, int],
    border_rgba: tuple[int, int, int, int],
    inner_rgba: tuple[int, int, int, int],
    hero: bool = False,
) -> Image.Image:
    pad = 260
    cw, ch = w + pad * 2, h + pad * 2
    card = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    d = ImageDraw.Draw(card)
    x0, y0 = pad, pad
    x1, y1 = pad + w, pad + h

    # Outer engraved plate
    d.rectangle([x0, y0, x1, y1], fill=fill_rgba, outline=border_rgba, width=10 if hero else 7)
    # Inner double hairline
    ins = 24
    d.rectangle([x0 + ins, y0 + ins, x1 - ins, y1 - ins], outline=inner_rgba, width=4)

    # Corner ticks inside plate
    ct = 34
    c_ins = 40
    for px, dx in [(x0 + c_ins, 1), (x1 - c_ins, -1)]:
        for py, dy in [(y0 + c_ins, 1), (y1 - c_ins, -1)]:
            d.line([(px, py), (px + dx * ct, py)], fill=border_rgba, width=5)
            d.line([(px, py), (px, py + dy * ct)], fill=border_rgba, width=5)

    mx = (x0 + x1) // 2
    my = (y0 + y1) // 2

    if hero:
        # Radiant 8-pointed Arcana Star on central monolith card
        pts: list[tuple[float, float]] = []
        for i in range(16):
            ang = math.radians(i * 22.5 - 90)
            r = 165 if i % 2 == 0 else 56
            pts.append((mx + math.cos(ang) * r, my - 18 + math.sin(ang) * r))
        d.polygon(pts, fill=GOLD_BRIGHT, outline=VELLUM, width=4)

        # Obsidian medallion with upward golden lunar crescent & vellum spark
        d.ellipse([mx - 64, my - 82, mx + 64, my + 46], fill=OBSIDIAN, outline=GOLD_BRIGHT, width=5)

        moon_mask = Image.new("L", (cw, ch), 0)
        md = ImageDraw.Draw(moon_mask)
        md.ellipse([mx - 42, my - 56, mx + 42, my + 28], fill=255)
        md.ellipse([mx - 33, my - 72, mx + 33, my + 8], fill=0)
        gold_layer = Image.new("RGBA", (cw, ch), VELLUM)
        card = Image.composite(gold_layer, card, moon_mask)
        d = ImageDraw.Draw(card)

        # Vellum diamond spark above crescent
        dr = 16
        cy_d = my - 34
        d.polygon([(mx, cy_d - dr), (mx + dr, cy_d), (mx, cy_d + dr), (mx - dr, cy_d)], fill=VELLUM)

        # Top & bottom Roman/alchemical bars on the Tarot plate
        d.line([(mx - 75, y0 + 78), (mx + 75, y0 + 78)], fill=GOLD_BRIGHT, width=4)
        d.polygon(
            [(mx, y0 + 62), (mx + 14, y0 + 78), (mx, y0 + 94), (mx - 14, y0 + 78)],
            fill=VELLUM,
        )
        d.rectangle([x0 + 56, y1 - 112, x1 - 56, y1 - 58], fill=OBSIDIAN, outline=GOLD, width=4)
        # Three miniature dots inside bottom cartouche
        for dx in (-44, 0, 44):
            r_dot = 9 if dx == 0 else 6
            d.ellipse(
                [mx + dx - r_dot, y1 - 85 - r_dot, mx + dx + r_dot, y1 - 85 + r_dot],
                fill=VELLUM if dx == 0 else GOLD_BRIGHT,
            )
    else:
        # Side fanned cards: subtle geometric lattice & diamond core
        d.ellipse([mx - 90, my - 90, mx + 90, my + 90], outline=inner_rgba, width=4)
        d.polygon([(mx, my - 70), (mx + 50, my), (mx, my + 70), (mx - 50, my)], outline=border_rgba, width=4)

    if abs(angle_deg) > 0.01:
        card = card.rotate(angle_deg, resample=Image.Resampling.BICUBIC, expand=False)
    return card


def render_arcanum_master_icon() -> Image.Image:
    """2048x2048 supersampled Gilded Tarot Triptych & Astrolabe master icon."""
    S = 2048
    canvas = Image.new("RGBA", (S, S), OBSIDIAN)
    d = ImageDraw.Draw(canvas)
    cx = cy = S // 2

    # Circular-safe astrolabe ring (r=850 => r=425 on 1024x1024, safely inside circle)
    draw_degree_ring(d, cx, cy, 850, ticks=72, stroke=7)

    # Subtle cardinal compass needles behind triptych
    for deg in (0, 90, 180, 270):
        ang = math.radians(deg)
        d.line(
            [
                (cx + math.cos(ang) * 580, cy + math.sin(ang) * 580),
                (cx + math.cos(ang) * 805, cy + math.sin(ang) * 805),
            ],
            fill=GOLD_BRIGHT,
            width=6,
        )

    # Left & right fanned Tarot plates
    side_w, side_h = 540, 880
    left_card = make_rotated_card(side_w, side_h, 15.5, UMBER, GOLD, GOLD_DIM, hero=False)
    right_card = make_rotated_card(side_w, side_h, -15.5, UMBER, GOLD, GOLD_DIM, hero=False)

    lw, lh = left_card.size
    canvas.alpha_composite(left_card, (cx - lw // 2 - 210, cy - lh // 2 + 28))
    canvas.alpha_composite(right_card, (cx - lw // 2 + 210, cy - lh // 2 + 28))

    # Central hero Tarot monolith plate
    hero_w, hero_h = 590, 960
    hero_card = make_rotated_card(hero_w, hero_h, 0.0, VELVET, GOLD_BRIGHT, GOLD, hero=True)
    hw, hh = hero_card.size
    canvas.alpha_composite(hero_card, (cx - hw // 2, cy - hh // 2))

    return canvas.convert("RGB")


def render_aurelium_wizard_icon() -> Image.Image:
    """2048x2048 supersampled circular-safe Stargazer Aurelius Bot avatar."""
    S = 2048
    canvas = Image.new("RGBA", (S, S), OBSIDIAN)
    d = ImageDraw.Draw(canvas)
    cx = cy = S // 2

    draw_degree_ring(d, cx, cy, 850, ticks=96, stroke=7)

    # Tilted armillary sphere orbits
    for rx, ry in [(730, 320), (320, 730)]:
        d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], outline=GOLD_DIM, width=5)

    # Bold 12-ray Stargazer Sun-Compass
    pts: list[tuple[float, float]] = []
    for i in range(24):
        ang = math.radians(i * 15 - 90)
        if i % 2 == 0:
            r = 740 if i % 6 == 0 else 590
        else:
            r = 285
        pts.append((cx + math.cos(ang) * r, cy + math.sin(ang) * r))
    d.polygon(pts, fill=VELVET, outline=GOLD_BRIGHT, width=8)

    # Crown crescent moon at north pole
    d.ellipse([cx - 125, cy - 680, cx + 125, cy - 430], fill=OBSIDIAN, outline=GOLD, width=6)
    moon_mask = Image.new("L", (S, S), 0)
    md = ImageDraw.Draw(moon_mask)
    md.ellipse([cx - 82, cy - 635, cx + 82, cy - 471], fill=255)
    md.ellipse([cx - 66, cy - 668, cx + 66, cy - 504], fill=0)
    canvas = Image.composite(Image.new("RGBA", (S, S), VELLUM), canvas, moon_mask)
    d = ImageDraw.Draw(canvas)

    # Central All-Seeing Seer Medallion
    d.ellipse([cx - 295, cy - 295, cx + 295, cy + 295], fill=OBSIDIAN, outline=GOLD_BRIGHT, width=10)
    d.ellipse([cx - 260, cy - 260, cx + 260, cy + 260], outline=GOLD_DIM, width=4)

    # Luminous Vesica eye
    top_arc = []
    bot_arc = []
    for step in range(-195, 196, 10):
        t = step / 195.0
        y_off = (1.0 - t * t) * 112
        top_arc.append((cx + step, cy - y_off))
        bot_arc.append((cx - step, cy + y_off))
    d.polygon(top_arc + bot_arc, fill=VELVET, outline=VELLUM, width=9)
    d.ellipse([cx - 94, cy - 94, cx + 94, cy + 94], fill=GOLD_BRIGHT)
    d.ellipse([cx - 44, cy - 44, cx + 44, cy + 44], fill=OBSIDIAN)
    # 4-point star pupil
    d.polygon(
        [
            (cx, cy - 28),
            (cx + 9, cy - 9),
            (cx + 28, cy),
            (cx + 9, cy + 9),
            (cx, cy + 28),
            (cx - 9, cy + 9),
            (cx - 28, cy),
            (cx - 9, cy - 9),
        ],
        fill=VELLUM,
    )

    return canvas.convert("RGB")


def write_mark_svg() -> None:
    """Crisp vector mark matching the Tarot Monolith & Arcana Star identity."""
    svg = """<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128" fill="none">
  <rect width="128" height="128" fill="#0b090e"/>
  <circle cx="64" cy="64" r="54" stroke="#d4a838" stroke-width="2"/>
  <circle cx="64" cy="64" r="49" stroke="#7a5d22" stroke-width="1"/>
  <g transform="rotate(-14 64 68)">
    <rect x="37" y="24" width="54" height="84" fill="#2c2115" stroke="#d4a838" stroke-width="2"/>
  </g>
  <g transform="rotate(14 64 68)">
    <rect x="37" y="24" width="54" height="84" fill="#2c2115" stroke="#d4a838" stroke-width="2"/>
  </g>
  <rect x="35" y="18" width="58" height="92" fill="#14101c" stroke="#e8c25c" stroke-width="2.5"/>
  <rect x="40" y="23" width="48" height="82" stroke="#d4a838" stroke-width="1"/>
  <path d="M64 38L69 55L86 60L69 65L64 82L59 65L42 60L59 55L64 38Z" fill="#e8c25c"/>
  <circle cx="64" cy="60" r="8.5" fill="#0b090e" stroke="#f4ead5" stroke-width="1.4"/>
  <path d="M64 55.5L67.2 60L64 64.5L60.8 60L64 55.5Z" fill="#f4ead5"/>
</svg>
"""
    (BRAND_DIR / "mark.svg").write_text(svg, encoding="utf-8")


def main() -> None:
    BRAND_DIR.mkdir(parents=True, exist_ok=True)
    arcanum_hi = render_arcanum_master_icon()
    aurelium_hi = render_aurelium_wizard_icon()

    # Bot avatars (1024x1024 PNG + JPG for Telegram setMyProfilePhoto & BotFather)
    arcanum_1024 = arcanum_hi.resize((1024, 1024), Image.Resampling.LANCZOS)
    arcanum_1024.save(BRAND_DIR / "arcanum-bot-icon.png", format="PNG", optimize=True)
    arcanum_1024.save(BRAND_DIR / "arcanum-bot-icon.jpg", format="JPEG", quality=93, optimize=True)

    aurelium_1024 = aurelium_hi.resize((1024, 1024), Image.Resampling.LANCZOS)
    aurelium_1024.save(BRAND_DIR / "aurelium-bot-icon.png", format="PNG", optimize=True)
    aurelium_1024.save(BRAND_DIR / "aurelium-bot-icon.jpg", format="JPEG", quality=93, optimize=True)

    # Application PWA, Apple Touch, and Multi-size Favicon
    arcanum_hi.resize((512, 512), Image.Resampling.LANCZOS).save(
        PUBLIC_DIR / "icon-512.png", format="PNG", optimize=True
    )
    arcanum_hi.resize((192, 192), Image.Resampling.LANCZOS).save(
        PUBLIC_DIR / "icon-192.png", format="PNG", optimize=True
    )
    arcanum_hi.resize((180, 180), Image.Resampling.LANCZOS).save(
        PUBLIC_DIR / "apple-touch-icon.png", format="PNG", optimize=True
    )

    ico_base = arcanum_hi.resize((256, 256), Image.Resampling.LANCZOS)
    ico_base.save(PUBLIC_DIR / "favicon.ico", format="ICO", sizes=[(16, 16), (32, 32), (48, 48)])

    write_mark_svg()
    print("✔ Generated Arcanum Bot & Application icon suite, Aurelius Bot avatar, and mark.svg.")


if __name__ == "__main__":
    main()
