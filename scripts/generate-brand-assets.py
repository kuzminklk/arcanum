#!/usr/bin/env python3
"""Generate unified Amethyst & Gold pixel-art brand assets, animated Aurelius Magician frames,
bot icons, dedicated bot /start greeting banners, PWA icons, favicon, and mark.svg.

Directly incorporates the uploaded Nano Banana 3 "The Magician" plate (`scripts/sources/magician-nb3.jpg`).
"""

from __future__ import annotations

import math
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PUBLIC_DIR = ROOT / "public"
BRAND_DIR = PUBLIC_DIR / "brand"
CARDS_DIR = PUBLIC_DIR / "cards"
TYPE_DIR = PUBLIC_DIR / "type"
CACHE_FONTS = ROOT / ".cache" / "fonts"
MAGICIAN_SRC = ROOT / "scripts" / "sources" / "magician-nb3.jpg"

# Strictly TWO accents: Gold & Amethyst over Obsidian, Stone, and Parchment
OBSIDIAN = (18, 16, 23)        # #121017
SURFACE = (27, 23, 36)         # #1b1724
STONE = (88, 82, 92)           # #58525c
AMETHYST_DEEP = (83, 51, 95)   # #53335f
AMETHYST = (155, 99, 232)      # #9b63e8
AMETHYST_BRIGHT = (188, 150, 245)  # #bc96f5
GOLD = (240, 196, 62)          # #f0c43e
GOLD_BRIGHT = (255, 217, 102)  # #ffd966
GOLD_DIM = (128, 98, 32)       # #806220
PARCHMENT = (233, 226, 204)    # #e9e2cc


def draw_pixel_diamond(
    d: ImageDraw.ImageDraw, cx: int, cy: int, r: int, fill: tuple[int, int, int]
) -> None:
    for dy in range(-r, r + 1):
        span = r - abs(dy)
        d.line((cx - span, cy + dy, cx + span, cy + dy), fill=fill)


def load_font(path: Path, size: int, weight: int | None = None) -> ImageFont.FreeTypeFont:
    font = ImageFont.truetype(str(path), size=size)
    if weight is not None:
        try:
            axes = font.get_variation_axes()
            if axes:
                vals = []
                for ax in axes:
                    tag = ax.get("name", b"")
                    tag_s = tag.decode("utf-8", errors="ignore").lower() if isinstance(tag, bytes) else str(tag).lower()
                    if "weight" in tag_s or tag_s == "wght":
                        vals.append(max(ax["minimum"], min(ax["maximum"], weight)))
                    else:
                        vals.append(ax["default"])
                font.set_variation_by_axes(vals)
        except Exception:
            pass
    return font


# Border-free crops of scripts/sources/magician-nb3.jpg (1500x2000):
# Removes outer cream cardboard margin, starbursts, top "I" bar, and bottom text plaque!
MAGICIAN_FULL_CROP = (172, 198, 1328, 1742)   # 1156x1544 (exact 3:4 archway + pillars + altar)
MAGICIAN_PORTRAIT_CROP = (220, 270, 1280, 1330)  # 1060x1060 (tight arch, zero corner frame)


def render_animated_magician_frames() -> None:
    """Save border-free Magician artwork + pixel-aligned idle/casting animated frames."""
    raw = Image.open(MAGICIAN_SRC).convert("RGB")

    # Border-free Magician scene WebP (exact 3:4, zero Nano Banana decorative frame/text)
    full = raw.crop(MAGICIAN_FULL_CROP).resize((480, 640), Image.Resampling.NEAREST)
    full.save(BRAND_DIR / "magician-card.webp", format="WEBP", quality=92, method=6)

    # Tight border-free square crop strictly inside the carved stone arch
    base_240 = raw.crop(MAGICIAN_PORTRAIT_CROP).resize((240, 240), Image.Resampling.LANCZOS)
    idle_480 = base_240.resize((480, 480), Image.Resampling.NEAREST)
    idle_480.save(BRAND_DIR / "aurelius-idle.webp", format="WEBP", lossless=True, method=6)

    # Pixel-aligned CASTING animation frame: coordinates measured directly on 240x240 crop
    cast = base_240.copy()
    glow = Image.new("RGBA", (240, 240), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)

    # 1. Wand tip golden starburst at (83, 33)
    wx, wy = 83, 33
    for r in range(-18, 19):
        if abs(r) <= 16:
            gd.point((wx + r, wy), fill=(*GOLD_BRIGHT, 235))
            gd.point((wx, wy + r), fill=(*GOLD_BRIGHT, 235))
        if abs(r) <= 11:
            gd.point((wx + r, wy + r), fill=(*GOLD, 210))
            gd.point((wx + r, wy - r), fill=(*GOLD, 210))
    draw_pixel_diamond(gd, wx, wy, 6, (*GOLD_BRIGHT, 215))  # type: ignore[arg-type]
    draw_pixel_diamond(gd, wx, wy, 3, (255, 252, 232, 255))  # type: ignore[arg-type]

    # 2. Infinity halo violet-gold pulse around (119, 66)
    for lx, ly in ((109, 66), (130, 66)):
        gd.ellipse((lx - 13, ly - 9, lx + 13, ly + 9), outline=(*AMETHYST_BRIGHT, 220), width=1)
    gd.point((99, 55), fill=(*GOLD_BRIGHT, 255))
    gd.point((140, 55), fill=(*GOLD_BRIGHT, 255))
    gd.point((119, 53), fill=(*AMETHYST_BRIGHT, 255))

    # 3. Amethyst eye glints at (113, 100) and (126, 100)
    for ex, ey in ((113, 100), (126, 100)):
        gd.rectangle((ex - 1, ey - 1, ex + 1, ey + 1), fill=(*AMETHYST_BRIGHT, 255))
        gd.point((ex, ey), fill=(255, 252, 240, 255))

    # 4. Rising chalice flame motes above (86, 195)
    for fx, fy, col in (
        (86, 180, AMETHYST_BRIGHT),
        (91, 174, GOLD_BRIGHT),
        (82, 187, AMETHYST),
        (90, 184, AMETHYST_BRIGHT),
        (87, 192, PARCHMENT),
        (94, 191, GOLD),
    ):
        draw_pixel_diamond(gd, fx, fy, 1, (*col, 245))  # type: ignore[arg-type]

    # 5. Constellation sparkle pulses
    for sx, sy, col in (
        (181, 106, GOLD_BRIGHT),
        (198, 114, AMETHYST_BRIGHT),
        (213, 119, GOLD_BRIGHT),
        (32, 148, GOLD_BRIGHT),
        (150, 26, AMETHYST_BRIGHT),
        (166, 78, GOLD_BRIGHT),
        (78, 76, AMETHYST_BRIGHT),
    ):
        draw_pixel_diamond(gd, sx, sy, 2, (*col, 240))  # type: ignore[arg-type]
        gd.point((sx, sy), fill=(255, 252, 238, 255))

    # Slight contrast/luminance lift on the purple/gold highlights
    cast_rgb = Image.alpha_composite(
        ImageEnhance.Brightness(cast).enhance(1.06).convert("RGBA"),
        glow,
    ).convert("RGB")
    cast_480 = cast_rgb.resize((480, 480), Image.Resampling.NEAREST)
    cast_480.save(BRAND_DIR / "aurelius-casting.webp", format="WEBP", lossless=True, method=6)

    # Framed portrait for editorial /about section
    framed = base_240.copy()
    fd = ImageDraw.Draw(framed)
    fd.rectangle((0, 0, 239, 239), outline=GOLD, width=2)
    fd.rectangle((3, 3, 236, 236), outline=AMETHYST, width=1)
    for bx, by in ((1, 1), (236, 1), (1, 236), (236, 236)):
        fd.rectangle((bx, by, bx + 2, by + 2), fill=PARCHMENT)
    framed.resize((480, 480), Image.Resampling.NEAREST).save(
        BRAND_DIR / "wizard-aurelius.webp", format="WEBP", lossless=True, method=6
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

    # Central 8-point Gold & Amethyst star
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
    portrait = raw.crop(MAGICIAN_PORTRAIT_CROP).resize((198, 198), Image.Resampling.LANCZOS)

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
        for cx, cy, col in ((18, 18, GOLD_BRIGHT), (1171, 18, AMETHYST_BRIGHT), (18, 646, AMETHYST_BRIGHT), (1171, 646, GOLD_BRIGHT)):
            d.rectangle((cx, cy, cx + 10, cy + 10), fill=col)
        return img

    # 1. @arcanum_fate_bot greeting banner featuring border-free Magician artwork!
    g1 = base_banner()
    d1 = ImageDraw.Draw(g1)
    mag = Image.open(MAGICIAN_SRC).convert("RGB").crop(MAGICIAN_FULL_CROP).resize((390, 520), Image.Resampling.NEAREST)
    g1.paste(mag, (736, 78))
    d1.rectangle((734, 76, 1127, 599), outline=GOLD_BRIGHT, width=2)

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

    d1.text((lx, by + 32), "78 пиксельных карт Таро 1909 года", font=f_sub, fill=PARCHMENT)
    d1.text((lx, by + 76), "Два ритуала: Расклад и прямой вопрос", font=f_sub, fill=PARCHMENT)
    d1.text((lx, by + 120), "Личный Гримуар без куки и трекеров", font=f_sub, fill=(192, 182, 200))

    d1.line((lx, 560, 668, 560), fill=AMETHYST_DEEP, width=1)
    d1.text((lx, 578), "@ARCANUM_FATE_BOT  ·  @ARCANUM_AURELIUM_BOT  ·  RU / BE / EN", font=f_meta, fill=GOLD)
    g1.save(BRAND_DIR / "arcanum-greeting.jpg", format="JPEG", quality=92, optimize=True)

    # 2. @arcanum_aurelium_bot greeting banner featuring hooded Aurelius Magician
    g2 = base_banner()
    d2 = ImageDraw.Draw(g2)
    aur = Image.open(BRAND_DIR / "aurelius-casting.webp").convert("RGB").resize((460, 460), Image.Resampling.NEAREST)
    g2.paste(aur, (68, 108))
    d2.rectangle((66, 106, 529, 569), outline=AMETHYST_BRIGHT, width=2)
    d2.rectangle((62, 102, 70, 110), fill=GOLD_BRIGHT)
    d2.rectangle((525, 102, 533, 110), fill=GOLD_BRIGHT)
    d2.rectangle((62, 565, 70, 573), fill=AMETHYST_BRIGHT)
    d2.rectangle((525, 565, 533, 573), fill=AMETHYST_BRIGHT)

    rx = 584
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
    print("✔ Generated Amethyst & Gold Magician frames, bot icons, greeting banners, favicons, and mark.svg.")


if __name__ == "__main__":
    main()
