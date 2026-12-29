#!/usr/bin/env python3
"""Generate the Pixel-Art Arcanum App/Bot icon suite, Aurelius Wizard Bot avatar, and mark.svg.

Uses crisp pixel-grid construction upscaled with NEAREST neighbour sampling so both
circular Telegram avatar masks (safe zone r <= 425 on 1024x1024) and square PWA /
favicon surfaces look sharp and unmistakable.
"""

from __future__ import annotations

import math
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
PUBLIC_DIR = ROOT / "public"
BRAND_DIR = PUBLIC_DIR / "brand"
SRC_DIR = ROOT / "scripts" / "sources"

# Nocturnal Pixel Arcana tokens
OBSIDIAN = (13, 11, 18)
VELVET = (22, 18, 32)
UMBER = (54, 40, 27)
GOLD_DIM = (128, 96, 36)
GOLD = (224, 179, 65)
GOLD_BRIGHT = (242, 203, 91)
VELLUM = (237, 227, 208)
AZURE = (108, 166, 212)
CINNABAR = (212, 105, 82)
SAGE = (99, 176, 140)


def draw_pixel_diamond(
    d: ImageDraw.ImageDraw, cx: int, cy: int, r: int, fill: tuple[int, int, int]
) -> None:
    for dy in range(-r, r + 1):
        span = r - abs(dy)
        d.line((cx - span, cy + dy, cx + span, cy + dy), fill=fill)


def draw_pixel_ring_ticks(
    d: ImageDraw.ImageDraw,
    cx: int,
    cy: int,
    radius: int,
    outer_col: tuple[int, int, int],
    inner_col: tuple[int, int, int],
    ticks: int = 24,
) -> None:
    d.ellipse([cx - radius, cy - radius, cx + radius, cy + radius], outline=outer_col, width=2)
    d.ellipse(
        [cx - radius + 5, cy - radius + 5, cx + radius - 5, cy + radius - 5],
        outline=inner_col,
        width=1,
    )
    for i in range(ticks):
        ang = math.radians(i * (360.0 / ticks))
        major = i % 6 == 0
        t_len = 7 if major else 3
        x1 = round(cx + math.cos(ang) * (radius - t_len))
        y1 = round(cy + math.sin(ang) * (radius - t_len))
        x2 = round(cx + math.cos(ang) * (radius + (2 if major else 0)))
        y2 = round(cy + math.sin(ang) * (radius + (2 if major else 0)))
        d.line([(x1, y1), (x2, y2)], fill=GOLD_BRIGHT if major else GOLD_DIM, width=2 if major else 1)


def render_arcanum_pixel_icon() -> Image.Image:
    """256x256 pixel-grid Tarot Triptych + Astrolabe -> upscaled x4 NEAREST to 1024x1024."""
    G = 256
    img = Image.new("RGB", (G, G), OBSIDIAN)
    d = ImageDraw.Draw(img)
    cx = cy = G // 2

    # Background starfield specks inside safe circle
    stars = [
        (48, 72, AZURE), (206, 68, GOLD_BRIGHT), (64, 196, VELLUM), (192, 190, AZURE),
        (128, 36, GOLD_BRIGHT), (40, 128, GOLD_DIM), (214, 134, SAGE), (82, 48, VELLUM),
        (178, 206, CINNABAR), (174, 46, AZURE), (76, 210, GOLD_BRIGHT),
    ]
    for sx, sy, col in stars:
        draw_pixel_diamond(d, sx, sy, 2 if col in (GOLD_BRIGHT, AZURE) else 1, col)

    # Outer circular-safe pixel astrolabe ring (r=106 => 424 on 1024x1024)
    draw_pixel_ring_ticks(d, cx, cy, 106, GOLD, GOLD_DIM, ticks=24)

    # Left & right tilted pixel Tarot cards (rotated slightly via NEAREST)
    def make_side_card(angle: float, jewel: tuple[int, int, int]) -> Image.Image:
        c = Image.new("RGBA", (110, 150), (0, 0, 0, 0))
        cd = ImageDraw.Draw(c)
        cd.rectangle((24, 18, 86, 132), fill=UMBER, outline=GOLD, width=2)
        cd.rectangle((28, 22, 82, 128), outline=GOLD_DIM, width=1)
        cd.rectangle((25, 19, 27, 21), fill=jewel)
        cd.rectangle((83, 19, 85, 21), fill=jewel)
        cd.rectangle((25, 129, 27, 131), fill=jewel)
        cd.rectangle((83, 129, 85, 131), fill=jewel)
        draw_pixel_diamond(cd, 55, 75, 14, OBSIDIAN)
        draw_pixel_diamond(cd, 55, 75, 10, GOLD)
        draw_pixel_diamond(cd, 55, 75, 6, UMBER)
        return c.rotate(angle, resample=Image.Resampling.NEAREST, expand=False)

    left = make_side_card(16, CINNABAR)
    right = make_side_card(-16, AZURE)
    rgba = img.convert("RGBA")
    rgba.alpha_composite(left, (cx - 55 - 30, cy - 75 + 4))
    rgba.alpha_composite(right, (cx - 55 + 30, cy - 75 + 4))

    # Central hero Tarot monolith card
    d = ImageDraw.Draw(rgba)
    x0, y0, x1, y1 = cx - 38, cy - 64, cx + 38, cy + 64
    d.rectangle((x0 + 3, y0 + 3, x1 + 3, y1 + 3), fill=(5, 4, 8, 255))
    d.rectangle((x0, y0, x1, y1), fill=VELVET, outline=GOLD_BRIGHT, width=3)
    d.rectangle((x0 + 5, y0 + 5, x1 - 5, y1 - 5), outline=GOLD, width=1)
    # 4 mineral corner jewels
    for bx, by, col in (
        (x0 + 2, y0 + 2, GOLD_BRIGHT),
        (x1 - 4, y0 + 2, AZURE),
        (x0 + 2, y1 - 4, CINNABAR),
        (x1 - 4, y1 - 4, SAGE),
    ):
        d.rectangle((bx, by, bx + 2, by + 2), fill=col)

    # Central 8-point pixel star + azure core
    for r in range(-22, 23):
        d.point((cx + r, cy - 4), fill=GOLD_BRIGHT)
        d.point((cx, cy - 4 + r), fill=GOLD_BRIGHT)
        if abs(r) < 12:
            d.point((cx + r, cy - 5), fill=GOLD_BRIGHT)
            d.point((cx + r, cy - 3), fill=GOLD_BRIGHT)
            d.point((cx - 1, cy - 4 + r), fill=GOLD_BRIGHT)
            d.point((cx + 1, cy - 4 + r), fill=GOLD_BRIGHT)
    for r in range(-14, 15):
        d.point((cx + r, cy - 4 + r), fill=GOLD_BRIGHT)
        d.point((cx + r, cy - 4 - r), fill=GOLD_BRIGHT)
    draw_pixel_diamond(d, cx, cy - 4, 10, GOLD_BRIGHT)
    draw_pixel_diamond(d, cx, cy - 4, 7, OBSIDIAN)
    draw_pixel_diamond(d, cx, cy - 4, 4, AZURE)
    draw_pixel_diamond(d, cx, cy - 4, 2, VELLUM)

    # Top bar & bottom three-dot cartouche
    d.line((cx - 14, y0 + 14, cx + 14, y0 + 14), fill=GOLD, width=2)
    draw_pixel_diamond(d, cx, y0 + 14, 3, VELLUM)
    d.rectangle((x0 + 12, y1 - 20, x1 - 12, y1 - 11), fill=OBSIDIAN, outline=GOLD, width=1)
    for dx, col in ((-10, CINNABAR), (0, VELLUM), (10, AZURE)):
        d.rectangle((cx + dx - 2, y1 - 17, cx + dx + 2, y1 - 13), fill=col)

    return rgba.convert("RGB").resize((1024, 1024), Image.Resampling.NEAREST)


def render_aurelium_pixel_avatar() -> Image.Image:
    """256x256 circular-safe pixel portrait of Wizard Aurelius inside gilded pixel ring."""
    G = 256
    idle = Image.open(SRC_DIR / "aurelius-idle-src.png").convert("RGB")
    # Crop slightly tighter and scale into safe inner circle
    portrait = idle.crop((14, 6, 242, 246)).resize((196, 206), Image.Resampling.NEAREST)

    canvas = Image.new("RGB", (G, G), OBSIDIAN)
    d = ImageDraw.Draw(canvas)
    cx = cy = G // 2

    # Soft inner celestial backdrop disk
    d.ellipse((cx - 102, cy - 102, cx + 102, cy + 102), fill=(18, 15, 28))

    # Mask portrait smoothly inside r=96 circle
    mask = Image.new("L", (G, G), 0)
    ImageDraw.Draw(mask).ellipse((cx - 98, cy - 98, cx + 98, cy + 98), fill=255)
    temp = Image.new("RGB", (G, G), OBSIDIAN)
    temp.paste(portrait, (cx - portrait.width // 2, cy - portrait.height // 2 + 2))
    canvas = Image.composite(temp, canvas, mask)
    d = ImageDraw.Draw(canvas)

    # Pixel astrolabe ring + 4 cardinal star jewels around Aurelius
    draw_pixel_ring_ticks(d, cx, cy, 106, GOLD, GOLD_DIM, ticks=24)
    draw_pixel_diamond(d, cx, cy - 106, 4, AZURE)
    draw_pixel_diamond(d, cx, cy - 106, 2, VELLUM)
    draw_pixel_diamond(d, cx, cy + 106, 3, CINNABAR)
    draw_pixel_diamond(d, cx - 106, cy, 3, GOLD_BRIGHT)
    draw_pixel_diamond(d, cx + 106, cy, 3, SAGE)

    return canvas.resize((1024, 1024), Image.Resampling.NEAREST)


def render_web_wizard_frames() -> None:
    """Save clean 512x512 lossless pixel-art animation frames for the web/Mini App stage."""
    for state in ("idle", "casting"):
        im = Image.open(SRC_DIR / f"aurelius-{state}-src.png").convert("RGB")
        # Snap near-obsidian edge noise cleanly to exact --bg #0d0b12
        px = im.load()
        for y in range(im.height):
            for x in range(im.width):
                r, g, b = px[x, y]
                if r < 18 and g < 18 and b < 26:
                    px[x, y] = OBSIDIAN
        out = im.resize((512, 512), Image.Resampling.NEAREST)
        out.save(BRAND_DIR / f"aurelius-{state}.webp", format="WEBP", lossless=True, method=6)

    # Legacy wizard-aurelius.webp updated to match the new pixel-art character inside a gilded frame
    framed = Image.open(SRC_DIR / "aurelius-idle-src.png").convert("RGB")
    fd = ImageDraw.Draw(framed)
    fd.rectangle((0, 0, 255, 255), outline=GOLD, width=2)
    fd.rectangle((4, 4, 251, 251), outline=(92, 74, 42), width=1)
    for bx, by, col in ((2, 2, GOLD_BRIGHT), (251, 2, AZURE), (2, 251, CINNABAR), (251, 251, SAGE)):
        fd.rectangle((bx, by, bx + 2, by + 2), fill=col)
    framed.resize((512, 512), Image.Resampling.NEAREST).save(
        BRAND_DIR / "wizard-aurelius.webp", format="WEBP", lossless=True, method=6
    )


def write_pixel_mark_svg() -> None:
    """Crisp 16x16 integer-rect pixel-art Tarot + Star emblem matching NOCTRA x Digital Belarus."""
    grid = [
        "................",
        "..gggggggggggg..",
        ".gddddddddddddg.",
        ".gda...yy...adg.",
        ".gd....yy....dg.",
        ".gd...yyyy...dg.",
        ".gd..yybbvy..dg.",
        ".gdyyybvvbyyydg.",
        ".gd..yybbvy..dg.",
        ".gd...yyyy...dg.",
        ".gd....yy....dg.",
        ".gd..y.yy.y..dg.",
        ".gdc..vvvv..cdg.",
        ".gddddddddddddg.",
        "..gggggggggggg..",
        "................",
    ]
    colors = {
        ".": None,
        "g": "#e0b341",
        "d": "#14111b",
        "y": "#f2cb5b",
        "b": "#6ca6d4",
        "v": "#ede3d0",
        "a": "#63b08c",
        "c": "#d46952",
    }
    rects = []
    for y, row in enumerate(grid):
        for x, ch in enumerate(row):
            col = colors[ch]
            if col:
                rects.append(f'  <rect x="{x}" y="{y}" width="1" height="1" fill="{col}"/>')
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" '
        'viewBox="0 0 16 16" shape-rendering="crispEdges">\n'
        '  <rect width="16" height="16" fill="#0d0b12"/>\n'
        + "\n".join(rects)
        + "\n</svg>\n"
    )
    (BRAND_DIR / "mark.svg").write_text(svg, encoding="utf-8")


def main() -> None:
    BRAND_DIR.mkdir(parents=True, exist_ok=True)
    render_web_wizard_frames()

    arcanum_1024 = render_arcanum_pixel_icon()
    arcanum_1024.save(BRAND_DIR / "arcanum-bot-icon.png", format="PNG", optimize=True)
    arcanum_1024.save(BRAND_DIR / "arcanum-bot-icon.jpg", format="JPEG", quality=93, optimize=True)

    aurelium_1024 = render_aurelium_pixel_avatar()
    aurelium_1024.save(BRAND_DIR / "aurelium-bot-icon.png", format="PNG", optimize=True)
    aurelium_1024.save(BRAND_DIR / "aurelium-bot-icon.jpg", format="JPEG", quality=93, optimize=True)

    # PWA, Apple Touch, and multi-size favicon (NEAREST keeps pixel edges razor-sharp)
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
    print("✔ Generated pixel-art Aurelius animation frames, bot/app icons, favicon, and mark.svg.")


if __name__ == "__main__":
    main()
