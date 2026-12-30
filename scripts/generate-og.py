#!/usr/bin/env python3
"""Generate unified Amethyst & Gold 1200x630 Open Graph plates (ru, be, en) for Arcanum v3."""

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

OBSIDIAN = (18, 16, 23)
SURFACE = (27, 23, 36)
GOLD = (240, 196, 62)
GOLD_BRIGHT = (255, 217, 102)
AMETHYST_DEEP = (83, 51, 95)
AMETHYST = (155, 99, 232)
AMETHYST_BRIGHT = (188, 150, 245)
PARCHMENT = (233, 226, 204)
STONE = (158, 148, 166)

LOCALES = {
    "ru": {
        "eyebrow": "ARCANUM · AMETHYST & GOLD",
        "sub1": "Волшебник Аурелий и 78 карт Таро",
        "sub2": "Два ритуала: Расклад и прямой вопрос",
        "footer": "RWS 1909 · PIXEL ARCANA · RU / BE / EN",
    },
    "be": {
        "eyebrow": "ARCANUM · AMETHYST & GOLD",
        "sub1": "Чараўнік Аўрэлій і 78 карт Таро",
        "sub2": "Два рытуалы: Расклад і прамое пытанне",
        "footer": "RWS 1909 · PIXEL ARCANA · BE / RU / EN",
    },
    "en": {
        "eyebrow": "ARCANUM · AMETHYST & GOLD",
        "sub1": "Stargazer Aurelius & 78 Tarot Plates",
        "sub2": "Two rituals: Spread draw or direct ask",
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

    for y in range(48, OG_H - 40, 32):
        for x in range(48, OG_W - 40, 32):
            d.point((x, y), fill=(44, 34, 58))

    d.rectangle((16, 16, OG_W - 17, OG_H - 17), outline=GOLD, width=2)
    d.rectangle((24, 24, OG_W - 25, OG_H - 25), outline=AMETHYST_DEEP, width=1)
    for cx, cy, col in (
        (16, 16, GOLD_BRIGHT),
        (OG_W - 25, 16, AMETHYST_BRIGHT),
        (16, OG_H - 25, AMETHYST_BRIGHT),
        (OG_W - 25, OG_H - 25, GOLD_BRIGHT),
    ):
        d.rectangle((cx, cy, cx + 9, cy + 9), fill=col)

    d.line((610, 48, 610, OG_H - 48), fill=AMETHYST_DEEP, width=1)
    draw_pixel_diamond(d, 610, OG_H // 2, 5, GOLD_BRIGHT)
    return img


def composite_showcase(img: Image.Image) -> None:
    d = ImageDraw.Draw(img)

    # Border-free Magician 4:5 scene on the right (cropped from Nano Banana 3 art)
    mag = Image.open(BRAND_DIR / "magician-card.webp").convert("RGB").resize((336, 420), Image.Resampling.NEAREST)
    mx, my = 644, 105
    d.rectangle((mx - 3, my - 3, mx + 338, my + 422), outline=GOLD_BRIGHT, width=2)
    img.paste(mag, (mx, my))

    # Two supporting unified Amethyst & Gold 1909 archival plates flanking right edge
    for filename, y, col in (("00-the-fool.webp", 105, AMETHYST), ("17-the-star.webp", 322, GOLD)):
        with Image.open(CARDS_DIR / filename) as cimg:
            resized = cimg.convert("RGB").resize((118, 203), Image.Resampling.LANCZOS)
        x = 1006
        d.rectangle((x - 2, y - 2, x + 119, y + 204), fill=OBSIDIAN, outline=col, width=2)
        img.paste(resized, (x, y))


def render_locale(locale: str, copy: dict[str, str], base: Image.Image) -> None:
    plate = base.copy()
    d = ImageDraw.Draw(plate)
    f_eyebrow = load_font(CACHE_FONTS / "JetBrainsMono-Variable.ttf", 14, weight=500)
    f_sub = load_font(CACHE_FONTS / "CormorantGaramond-Variable.ttf", 28, weight=600)
    f_meta = load_font(CACHE_FONTS / "JetBrainsMono-Variable.ttf", 13, weight=500)

    lx = 64
    d.rectangle((lx, 76, lx + 46, 122), fill=SURFACE, outline=GOLD_BRIGHT, width=2)
    draw_pixel_diamond(d, lx + 23, 99, 11, GOLD_BRIGHT)
    draw_pixel_diamond(d, lx + 23, 99, 6, OBSIDIAN)
    draw_pixel_diamond(d, lx + 23, 99, 3, AMETHYST_BRIGHT)
    d.line((lx + 62, 99, 570, 99), fill=AMETHYST_DEEP, width=1)
    draw_pixel_diamond(d, 570, 99, 4, AMETHYST_BRIGHT)

    d.text((lx, 158), copy["eyebrow"], font=f_eyebrow, fill=AMETHYST_BRIGHT)

    mask_img = Image.open(TYPE_DIR / locale / "hero-brand.png").convert("RGBA")
    mw, mh = mask_img.size
    tw = min(500, mw)
    th = round(mh * (tw / mw))
    m_res = mask_img.resize((tw, th), Image.Resampling.NEAREST)
    plate.paste(Image.new("RGB", (tw, th), PARCHMENT), (lx, 196), m_res.getchannel("A"))

    by = 196 + th + 28
    d.rectangle((lx, by, lx + 110, by + 6), fill=GOLD_BRIGHT)
    d.rectangle((lx + 120, by, lx + 230, by + 6), fill=AMETHYST)

    d.text((lx, by + 28), copy["sub1"], font=f_sub, fill=PARCHMENT)
    d.text((lx, by + 72), copy["sub2"], font=f_sub, fill=STONE)

    d.line((lx, 518, 570, 518), fill=AMETHYST_DEEP, width=1)
    d.text((lx, 536), copy["footer"], font=f_meta, fill=GOLD)

    out_path = OG_OUT_DIR / f"{locale}.png"
    plate.save(out_path, format="PNG", optimize=True)
    print(f"Wrote {out_path.relative_to(ROOT)} (1200x630, {out_path.stat().st_size // 1024} KiB)")


def main() -> None:
    OG_OUT_DIR.mkdir(parents=True, exist_ok=True)
    base = build_base_canvas()
    composite_showcase(base)
    for locale, copy in LOCALES.items():
        render_locale(locale, copy, base)


if __name__ == "__main__":
    main()
