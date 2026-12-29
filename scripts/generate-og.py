#!/usr/bin/env python3
"""Generate pixel-art 1200x630 Open Graph plates (ru, be, en) for Arcanum («Арканум»).

NOCTRA Observatory x Digital Belarus aesthetic:
  - Deep obsidian night grid (#0d0b12) with pixel double-hairline frame & mineral corner jewels
  - Italic 1-bit pixel-serif masthead (`АРКАНУМ` / `ARCANUM`) painted directly from generated masks
  - Pixel-art Wizard Aurelius portrait + 3 pixel-art Tarot plates (`00`, `17`, `19`)
  - Crisp Handjet / JetBrains Mono telemetry & subtitle
"""

from __future__ import annotations

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
CARDS_DIR = ROOT / "public" / "cards"
BRAND_DIR = ROOT / "public" / "brand"
TYPE_DIR = ROOT / "public" / "type"
OG_OUT_DIR = ROOT / "public" / "og"
CACHE_FONTS = ROOT / ".cache" / "fonts"

OG_W = 1200
OG_H = 630

OBSIDIAN = (13, 11, 18)
VELVET = (20, 17, 27)
GOLD = (224, 179, 65)
GOLD_BRIGHT = (242, 203, 91)
GOLD_DIM = (118, 92, 38)
VELLUM = (237, 227, 208)
STONE = (159, 149, 135)
AZURE = (108, 166, 212)
CINNABAR = (212, 105, 82)
SAGE = (99, 176, 140)

LOCALES = {
    "ru": {
        "eyebrow": "ARCANUM · PIXEL OBSERVATORY",
        "sub1": "Звездочёт Аурелий и 78 карт Таро",
        "sub2": "Живой диалог, расклады и Личный Гримуар",
        "footer": "RWS 1909 · PIXEL ARCANA · RU / BE / EN",
    },
    "be": {
        "eyebrow": "ARCANUM · PIXEL OBSERVATORY",
        "sub1": "Звездар Аўрэлій і 78 карт Таро",
        "sub2": "Жывы дыялог, расклады і Асабісты Грымуар",
        "footer": "RWS 1909 · PIXEL ARCANA · BE / RU / EN",
    },
    "en": {
        "eyebrow": "ARCANUM · PIXEL OBSERVATORY",
        "sub1": "Stargazer Aurelius & 78 Tarot Plates",
        "sub2": "Live oracle chat, spreads & local Grimoire",
        "footer": "RWS 1909 · PIXEL ARCANA · EN / RU / BE",
    },
}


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


def draw_pixel_diamond(d: ImageDraw.ImageDraw, cx: int, cy: int, r: int, fill: tuple[int, int, int]) -> None:
    for dy in range(-r, r + 1):
        span = r - abs(dy)
        d.line((cx - span, cy + dy, cx + span, cy + dy), fill=fill)


def build_base_canvas() -> Image.Image:
    img = Image.new("RGB", (OG_W, OG_H), OBSIDIAN)
    d = ImageDraw.Draw(img)

    # Subtle 24px pixel observatory grid dots
    for y in range(48, OG_H - 40, 32):
        for x in range(48, OG_W - 40, 32):
            d.point((x, y), fill=(46, 40, 58))

    # Scattered mineral pixel stars (kept clear of text bands)
    for sx, sy, col, r in [
        (560, 62, AZURE, 3), (1152, 68, GOLD_BRIGHT, 2), (1120, 488, SAGE, 3),
        (556, 474, CINNABAR, 2), (558, 566, AZURE, 2), (1012, 560, GOLD_BRIGHT, 2),
        (850, 568, VELLUM, 2), (1142, 412, AZURE, 2),
    ]:
        draw_pixel_diamond(d, sx, sy, r, col)

    # Crisp 2px outer frame & inner 1px hairline + mineral corner jewels
    d.rectangle((16, 16, OG_W - 17, OG_H - 17), outline=GOLD, width=2)
    d.rectangle((24, 24, OG_W - 25, OG_H - 25), outline=GOLD_DIM, width=1)
    for cx, cy, col in (
        (16, 16, GOLD_BRIGHT), (OG_W - 23, 16, AZURE),
        (16, OG_H - 23, CINNABAR), (OG_W - 23, OG_H - 23, SAGE),
    ):
        d.rectangle((cx - 2, cy - 2, cx + 6, cy + 6), fill=col)

    # Vertical hairline separating masthead & showcase
    d.line((598, 48, 598, OG_H - 48), fill=GOLD_DIM, width=1)
    draw_pixel_diamond(d, 598, OG_H // 2, 5, GOLD_BRIGHT)
    return img


def composite_showcase(img: Image.Image, font_mono: ImageFont.FreeTypeFont) -> None:
    d = ImageDraw.Draw(img)

    # Top-right: Aurelius pixel wizard badge framed in gilded observatory box
    wiz = Image.open(BRAND_DIR / "aurelius-idle.webp").convert("RGB").resize((196, 196), Image.Resampling.NEAREST)
    wx, wy = 636, 74
    d.rectangle((wx - 4, wy - 4, wx + 199, wy + 199), fill=VELVET, outline=GOLD_BRIGHT, width=2)
    img.paste(wiz, (wx, wy))
    d.rectangle((wx - 6, wy - 6, wx - 1, wy - 1), fill=AZURE)
    d.rectangle((wx + 197, wy - 6, wx + 202, wy - 1), fill=SAGE)

    # 3 staggered pixel Tarot plates alongside / below Aurelius
    cards = [
        ("00-the-fool.webp", "0 · FOOL", 864, 74, 138, GOLD_BRIGHT),
        ("17-the-star.webp", "XVII · STAR", 1018, 128, 138, AZURE),
        ("19-the-sun.webp", "XIX · SUN", 648, 306, 138, CINNABAR),
        ("pentacles-01-ace.webp", "ACE · EARTH", 802, 306, 138, SAGE),
    ]
    for filename, label, x, y, w, accent in cards:
        with Image.open(CARDS_DIR / filename) as cimg:
            h = round(w * (620 / 360))
            resized = cimg.convert("RGB").resize((w, h), Image.Resampling.NEAREST)
        d.rectangle((x - 2, y - 2, x + w + 1, y + h + 1), fill=OBSIDIAN, outline=accent, width=2)
        img.paste(resized, (x, y))
        d.text((x + 2, y + h + 8), label, font=font_mono, fill=VELLUM)


def render_locale(locale: str, copy: dict[str, str], base: Image.Image) -> None:
    plate = base.copy()
    d = ImageDraw.Draw(plate)
    f_eyebrow = load_font(CACHE_FONTS / "JetBrainsMono-Variable.ttf", 14, weight=500)
    f_sub = load_font(CACHE_FONTS / "CormorantGaramond-Variable.ttf", 26, weight=600)
    f_meta = load_font(CACHE_FONTS / "JetBrainsMono-Variable.ttf", 13, weight=500)

    lx = 64

    # Small square brand badge
    d.rectangle((lx, 74, lx + 48, 122), fill=VELVET, outline=GOLD_BRIGHT, width=2)
    draw_pixel_diamond(d, lx + 24, 98, 12, GOLD_BRIGHT)
    draw_pixel_diamond(d, lx + 24, 98, 6, OBSIDIAN)
    draw_pixel_diamond(d, lx + 24, 98, 3, AZURE)
    d.line((lx + 64, 98, 558, 98), fill=GOLD_DIM, width=1)
    draw_pixel_diamond(d, 558, 98, 4, AZURE)

    d.text((lx, 158), copy["eyebrow"], font=f_eyebrow, fill=GOLD_BRIGHT)

    # Italic pixel-serif wordmark mask
    mask_img = Image.open(TYPE_DIR / locale / "hero-brand.png").convert("RGBA")
    mw, mh = mask_img.size
    target_w = min(490, mw)
    target_h = round(mh * (target_w / mw))
    mask_resized = mask_img.resize((target_w, target_h), Image.Resampling.NEAREST)
    alpha = mask_resized.getchannel("A")
    fill_layer = Image.new("RGB", (target_w, target_h), VELLUM)
    plate.paste(fill_layer, (lx, 198), alpha)

    # Color pigment bar (Gold · Azure · Cinnabar · Sage)
    bar_y = 198 + target_h + 28
    for idx, col in enumerate((GOLD_BRIGHT, AZURE, CINNABAR, SAGE)):
        bx = lx + idx * 46
        d.rectangle((bx, bar_y, bx + 38, bar_y + 6), fill=col)

    d.text((lx, bar_y + 28), copy["sub1"], font=f_sub, fill=VELLUM)
    d.text((lx, bar_y + 70), copy["sub2"], font=f_sub, fill=STONE)

    # Bottom footer telemetry
    d.line((lx, 520, 558, 520), fill=GOLD_DIM, width=1)
    d.text((lx, 536), copy["footer"], font=f_meta, fill=STONE)

    out_path = OG_OUT_DIR / f"{locale}.png"
    plate.save(out_path, format="PNG", optimize=True)
    print(f"Wrote {out_path.relative_to(ROOT)} (1200x630, {out_path.stat().st_size // 1024} KiB)")


def main() -> None:
    OG_OUT_DIR.mkdir(parents=True, exist_ok=True)
    f_mono = load_font(CACHE_FONTS / "JetBrainsMono-Variable.ttf", 12, weight=500)
    base = build_base_canvas()
    composite_showcase(base, f_mono)
    for locale, copy in LOCALES.items():
        render_locale(locale, copy, base)


if __name__ == "__main__":
    main()
