#!/usr/bin/env python3
"""Generate unified Amethyst & Gold Telegram icons (Night channel / Parchment group),
4 editorial 1200x900 post covers, and 78 card JPEGs."""

from __future__ import annotations

import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
CARDS_DIR = ROOT / "public" / "cards"
BRAND_DIR = ROOT / "public" / "brand"
TG_DIR = ROOT / "public" / "telegram"
CACHE_FONTS = ROOT / ".cache" / "fonts"

OBSIDIAN = (18, 16, 23)
SURFACE = (27, 23, 36)
PARCHMENT = (233, 226, 204)
PARCHMENT_BG = (240, 231, 214)
STONE = (158, 148, 166)
GOLD = (240, 196, 62)
GOLD_BRIGHT = (255, 217, 102)
GOLD_DIM = (128, 98, 32)
AMETHYST_DEEP = (83, 51, 95)
AMETHYST = (155, 99, 232)
AMETHYST_BRIGHT = (188, 150, 245)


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


def wrap_text(draw: ImageDraw.ImageDraw, text: str, font: ImageFont.FreeTypeFont, max_w: int) -> list[str]:
    words = text.split()
    lines: list[str] = []
    cur = ""
    for w in words:
        cand = f"{cur} {w}".strip()
        bbox = draw.textbbox((0, 0), cand, font=font)
        if bbox[2] - bbox[0] <= max_w or not cur:
            cur = cand
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def draw_pixel_diamond(d: ImageDraw.ImageDraw, cx: int, cy: int, r: int, fill: tuple[int, int, int]) -> None:
    for dy in range(-r, r + 1):
        span = r - abs(dy)
        d.line((cx - span, cy + dy, cx + span, cy + dy), fill=fill)


def draw_frame(d: ImageDraw.ImageDraw, w: int, h: int, margin: int = 26) -> None:
    for y in range(60, h - 50, 40):
        for x in range(60, w - 50, 40):
            d.point((x, y), fill=(44, 34, 58))
    d.rectangle([margin, margin, w - margin, h - margin], outline=GOLD, width=2)
    d.rectangle([margin + 8, margin + 8, w - margin - 8, h - margin - 8], outline=AMETHYST_DEEP, width=1)
    for cx, cy, col in (
        (margin, margin, GOLD_BRIGHT),
        (w - margin - 10, margin, AMETHYST_BRIGHT),
        (margin, h - margin - 10, AMETHYST_BRIGHT),
        (w - margin - 10, h - margin - 10, GOLD_BRIGHT),
    ):
        d.rectangle((cx, cy, cx + 10, cy + 10), fill=col)


def generate_channel_icon() -> None:
    """Night Obsidian + Gold + Amethyst pixel octagram & crescent."""
    G = 256
    img = Image.new("RGB", (G, G), OBSIDIAN)
    d = ImageDraw.Draw(img)
    cx = cy = G // 2

    for i in range(32):
        ang = math.radians(i * 11.25)
        x = round(cx + math.cos(ang) * 104)
        y = round(cy + math.sin(ang) * 104)
        d.rectangle((x - 1, y - 1, x + 1, y + 1), fill=GOLD_BRIGHT if i % 4 == 0 else AMETHYST)

    d.ellipse((cx - 94, cy - 94, cx + 94, cy + 94), outline=GOLD, width=2)
    sq = 56
    d.rectangle((cx - sq, cy - sq, cx + sq, cy + sq), fill=SURFACE, outline=GOLD, width=2)
    draw_pixel_diamond(d, cx, cy, 78, GOLD_BRIGHT)
    draw_pixel_diamond(d, cx, cy, 73, OBSIDIAN)
    draw_pixel_diamond(d, cx, cy, 56, SURFACE)

    for k in range(-64, 65):
        d.point((cx + k, cy), fill=GOLD_BRIGHT)
        d.point((cx, cy + k), fill=GOLD_BRIGHT)
        if abs(k) < 40:
            for o in (-1, 1):
                d.point((cx + k, cy + o), fill=GOLD_BRIGHT)
                d.point((cx + o, cy + k), fill=GOLD_BRIGHT)
    for k in range(-44, 45):
        d.point((cx + k, cy + k), fill=AMETHYST_BRIGHT)
        d.point((cx + k, cy - k), fill=AMETHYST_BRIGHT)

    d.ellipse((cx - 28, cy - 28, cx + 28, cy + 28), fill=OBSIDIAN, outline=GOLD_BRIGHT, width=2)
    d.ellipse((cx - 16, cy - 14, cx + 16, cy + 18), fill=GOLD_BRIGHT)
    d.ellipse((cx - 12, cy - 22, cx + 12, cy + 8), fill=OBSIDIAN)
    draw_pixel_diamond(d, cx, cy - 8, 6, PARCHMENT)
    draw_pixel_diamond(d, cx, cy - 8, 2, AMETHYST_BRIGHT)

    img.resize((1024, 1024), Image.Resampling.NEAREST).save(
        BRAND_DIR / "telegram-channel-icon.png", format="PNG", optimize=True
    )


def generate_group_icon() -> None:
    """Daylight Parchment companion pixel icon with Gold & Amethyst dialogue orbits."""
    G = 256
    img = Image.new("RGB", (G, G), PARCHMENT_BG)
    d = ImageDraw.Draw(img)
    cx = cy = G // 2

    d.ellipse((cx - 102, cy - 102, cx + 102, cy + 102), outline=OBSIDIAN, width=3)
    d.ellipse((cx - 94, cy - 94, cx + 94, cy + 94), outline=GOLD_DIM, width=1)

    for ox, col in ((-28, (91, 46, 150)), (28, (124, 88, 0))):
        d.ellipse((cx + ox - 52, cy - 52, cx + ox + 52, cy + 52), outline=col, width=3)

    d.rectangle((cx - 32, cy - 32, cx + 32, cy + 32), fill=OBSIDIAN, outline=GOLD, width=2)
    draw_pixel_diamond(d, cx, cy, 20, PARCHMENT_BG)
    d.ellipse((cx - 10, cy - 10, cx + 10, cy + 10), fill=GOLD_BRIGHT)
    d.rectangle((cx - 4, cy - 4, cx + 4, cy + 4), fill=OBSIDIAN)
    d.rectangle((cx - 1, cy - 1, cx + 1, cy + 1), fill=AMETHYST_BRIGHT)

    for dx, dy, col in ((0, -76, GOLD_DIM), (0, 76, GOLD_DIM), (-76, 0, (91, 46, 150)), (76, 0, (91, 46, 150))):
        draw_pixel_diamond(d, cx + dx, cy + dy, 6, col)

    img.resize((1024, 1024), Image.Resampling.NEAREST).save(
        BRAND_DIR / "telegram-group-icon.png", format="PNG", optimize=True
    )


def paste_card(canvas: Image.Image, slug: str, x: int, y: int, target_w: int, border_col: tuple[int, int, int]) -> int:
    with Image.open(CARDS_DIR / f"{slug}.webp") as c:
        target_h = round(target_w * (620 / 360))
        resized = c.convert("RGB").resize((target_w, target_h), Image.Resampling.NEAREST)
    d = ImageDraw.Draw(canvas)
    d.rectangle((x - 2, y - 2, x + target_w + 1, y + target_h + 1), fill=OBSIDIAN, outline=border_col, width=2)
    canvas.paste(resized, (x, y))
    return target_h


def generate_editorial_plates() -> None:
    TG_DIR.mkdir(parents=True, exist_ok=True)
    f_eyebrow = load_font(CACHE_FONTS / "JetBrainsMono-Variable.ttf", 17, weight=500)
    f_title = load_font(CACHE_FONTS / "CormorantGaramond-Italic-Variable.ttf", 58, weight=600)
    f_sub = load_font(CACHE_FONTS / "CormorantGaramond-Variable.ttf", 30, weight=500)
    f_body = load_font(CACHE_FONTS / "CormorantGaramond-Variable.ttf", 24, weight=500)
    f_small = load_font(CACHE_FONTS / "JetBrainsMono-Variable.ttf", 15, weight=500)

    # 1. post-1909-etching.png -> Unified Amethyst & Gold 1909 Pixel System
    img1 = Image.new("RGB", (1200, 900), OBSIDIAN)
    d1 = ImageDraw.Draw(img1)
    draw_frame(d1, 1200, 900)
    d1.text((76, 66), "ARCANUM  ·  RWS 1909  ·  AMETHYST & GOLD", fill=AMETHYST_BRIGHT, font=f_eyebrow)
    d1.text((76, 102), "Единый пиксельный гримуар", fill=PARCHMENT, font=f_title)
    d1.text((76, 178), "Памела Колман Смит · 4×4 Bayer · Обсидиан, аметист, золото и пергамент", fill=STONE, font=f_sub)

    for idx, (slug, label, col) in enumerate(
        [
            ("00-the-fool", "0 · THE FOOL", GOLD_BRIGHT),
            ("02-the-high-priestess", "II · HIGH PRIESTESS", AMETHYST_BRIGHT),
            ("09-the-hermit", "IX · THE HERMIT", GOLD_BRIGHT),
        ]
    ):
        cx = 104 + idx * 356
        cy = 248
        h = paste_card(img1, slug, cx, cy, 276, col)
        d1.text((cx + 2, cy + h + 16), label, fill=col, font=f_small)

    swatches = [
        (OBSIDIAN, "#121017 OBSIDIAN"),
        (AMETHYST_DEEP, "#53335F AMETHYST"),
        (GOLD, "#F0C43E GOLD"),
        (PARCHMENT, "#E9E2CC PARCHMENT"),
    ]
    for idx, (col, text) in enumerate(swatches):
        sx = 104 + idx * 256
        sy = 812
        d1.rectangle([sx, sy, sx + 24, sy + 24], fill=col, outline=PARCHMENT, width=1)
        d1.text((sx + 34, sy + 4), text, fill=STONE, font=f_small)
    img1.save(TG_DIR / "post-1909-etching.png", format="PNG", optimize=True)

    # 2. post-aurelius-oracle.png -> Animated Magician Aurelius
    img2 = Image.new("RGB", (1200, 900), OBSIDIAN)
    d2 = ImageDraw.Draw(img2)
    draw_frame(d2, 1200, 900)
    d2.text((76, 66), "STARGAZER AURELIUS  ·  LIVE DIALOGUE  ·  ONE VOICE", fill=GOLD_BRIGHT, font=f_eyebrow)
    d2.text((76, 102), "Маг и Звездочёт Аурелий", fill=PARCHMENT, font=f_title)
    d2.text((76, 178), "Живая анимация, единый ответ и беседа о судьбе без лишнего шума", fill=STONE, font=f_sub)

    idle = Image.open(BRAND_DIR / "aurelius-idle.webp").convert("RGB").resize((240, 240), Image.Resampling.NEAREST)
    cast = Image.open(BRAND_DIR / "aurelius-casting.webp").convert("RGB").resize((240, 240), Image.Resampling.NEAREST)
    img2.paste(idle, (76, 268))
    d2.rectangle((74, 266, 317, 509), outline=GOLD_BRIGHT, width=2)
    d2.text((76, 520), "IDLE · ПОКОЙ", fill=GOLD_BRIGHT, font=f_small)

    img2.paste(cast, (336, 268))
    d2.rectangle((334, 266, 577, 509), outline=AMETHYST_BRIGHT, width=2)
    d2.text((336, 520), "CASTING · ЧТЕНИЕ АРКАНОВ", fill=AMETHYST_BRIGHT, font=f_small)

    d2.rectangle((76, 576, 576, 756), fill=SURFACE, outline=GOLD, width=2)
    draw_pixel_diamond(d2, 106, 610, 6, AMETHYST_BRIGHT)
    d2.text((124, 594), "«Как наверху, так и внизу — спроси о", fill=PARCHMENT, font=f_body)
    d2.text((98, 632), "своём пути, и я соберу карты в один", fill=PARCHMENT, font=f_body)
    d2.text((98, 670), "цельный и честный ответ.»", fill=PARCHMENT, font=f_body)
    d2.text((98, 714), "@arcanum_aurelium_bot  ·  @arcanum_fate_bot", fill=GOLD_BRIGHT, font=f_small)

    pillars = [
        ("01 · UNIFIED MONOLOGUE", "Цельный ответ Аурелия вместо четырёх разрозненных карточек", GOLD_BRIGHT),
        ("02 · TWO CLEAR RITUALS", "Выберите форму: Расклад карт или прямой вопрос Аурелию", AMETHYST_BRIGHT),
        ("03 · AMETHYST & GOLD", "Единая палитра с портретом Мага (Nano Banana 3)", GOLD_BRIGHT),
        ("04 · ZERO-TRACKER PRIVACY", "Без куки и серверов: Гримуар хранится только на устройстве", AMETHYST_BRIGHT),
    ]
    for idx, (head, desc, accent) in enumerate(pillars):
        py = 268 + idx * 126
        d2.rectangle([612, py, 1124, py + 108], fill=SURFACE, outline=accent, width=2)
        d2.text((634, py + 16), head, fill=accent, font=f_small)
        for l_idx, line in enumerate(wrap_text(d2, desc, f_body, 466)[:2]):
            d2.text((634, py + 44 + l_idx * 27), line, fill=PARCHMENT, font=f_body)
    img2.save(TG_DIR / "post-aurelius-oracle.png", format="PNG", optimize=True)

    # 3. post-four-rituals.png -> Two Ritual Forms & Spread Sizes
    img3 = Image.new("RGB", (1200, 900), OBSIDIAN)
    d3 = ImageDraw.Draw(img3)
    draw_frame(d3, 1200, 900)
    d3.text((76, 66), "TWO RITUAL FORMS  ·  SPREAD OR DIRECT QUESTION", fill=GOLD_BRIGHT, font=f_eyebrow)
    d3.text((76, 102), "Два ритуала на Алтаре", fill=PARCHMENT, font=f_title)
    d3.text((76, 178), "01 · Расклад карт (I · III · V · ±)    02 · Прямой вопрос Аурелию", fill=STONE, font=f_sub)

    five_cards = [
        ("wands-01-ace", "01 · CORE", GOLD_BRIGHT),
        ("cups-02-two", "02 · WIND", AMETHYST_BRIGHT),
        ("swords-01-ace", "03 · KNOT", GOLD_BRIGHT),
        ("10-wheel-of-fortune", "04 · KEY", AMETHYST_BRIGHT),
        ("19-the-sun", "05 · HORIZON", GOLD_BRIGHT),
    ]
    for idx, (slug, slot, col) in enumerate(five_cards):
        cx = 76 + idx * 214
        cy = 276 + (0 if idx % 2 == 0 else 28)
        h = paste_card(img3, slug, cx, cy, 190, col)
        d3.text((cx + 2, cy + h + 14), slot, fill=col, font=f_small)
    d3.text((76, 816), "АЛТАРЬ «АРКАНУМ»  ·  @ARCANUM_FATE_BOT  ·  RU / BE / EN", fill=STONE, font=f_small)
    img3.save(TG_DIR / "post-four-rituals.png", format="PNG", optimize=True)

    # 4. post-arcana-star.png -> XVII The Star in Amethyst & Gold
    img4 = Image.new("RGB", (1200, 900), OBSIDIAN)
    d4 = ImageDraw.Draw(img4)
    draw_frame(d4, 1200, 900)
    d4.ellipse((78, 258, 452, 632), outline=AMETHYST, width=2)
    paste_card(img4, "17-the-star", 112, 184, 306, GOLD_BRIGHT)

    tx = 515
    d4.text((tx, 165), "ARCANA STUDY  ·  XVII  ·  AQUARIUS", fill=AMETHYST_BRIGHT, font=f_eyebrow)
    d4.text((tx, 206), "XVII · Звезда", fill=PARCHMENT, font=load_font(CACHE_FONTS / "CormorantGaramond-Italic-Variable.ttf", 64, weight=600))
    d4.text((tx, 290), "Тихий путеводный свет после бури", fill=GOLD_BRIGHT, font=f_sub)

    paragraphs = [
        ("Стихия: Воздух и Эфир · Полярность: Да", GOLD_BRIGHT),
        ("Прямая: исцеление, дальний ориентир, чистота замысла и доверие пути.", PARCHMENT),
        ("Перевёрнутая: усталость духа и сомнение, заслонившее живой родник.", AMETHYST_BRIGHT),
        (
            "Иконография 1909: восьмилучевая звезда надежды, два кувшина живой воды над прудом и сушей, священная птица мысли на кроне вдали.",
            STONE,
        ),
    ]
    cur_y = 368
    for para, col in paragraphs:
        for line in wrap_text(d4, para, f_body, 596):
            d4.text((tx, cur_y), line, fill=col, font=f_body)
            cur_y += 33
        cur_y += 14

    d4.line([(tx, 710), (1116, 710)], fill=AMETHYST_DEEP, width=1)
    d4.text((tx, 736), "ОБСУЖДЕНИЕ АРКАНА · В КОММЕНТАРИЯХ И «ГОСТИНОЙ»", fill=GOLD_BRIGHT, font=f_small)
    img4.save(TG_DIR / "post-arcana-star.png", format="PNG", optimize=True)


def generate_card_jpegs() -> None:
    out_dir = ROOT / "public" / "cards-jpg"
    out_dir.mkdir(parents=True, exist_ok=True)
    for webp_file in sorted(CARDS_DIR.glob("*.webp")):
        if webp_file.stem == "card-back":
            continue
        im = Image.open(webp_file).convert("RGB")
        im.save(out_dir / f"{webp_file.stem}.jpg", format="JPEG", quality=92, optimize=True)


if __name__ == "__main__":
    generate_channel_icon()
    generate_group_icon()
    generate_editorial_plates()
    generate_card_jpegs()
    print("✔ Regenerated Amethyst & Gold Telegram icons, 4 editorial post covers, and 78 card JPEGs.")
