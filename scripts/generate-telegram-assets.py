#!/usr/bin/env python3
"""Generate pixel-art Telegram icons (channel Night, group Vellum), 4 editorial post covers, and 78 card JPEGs."""

from __future__ import annotations

import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
CARDS_DIR = ROOT / "public" / "cards"
BRAND_DIR = ROOT / "public" / "brand"
TG_DIR = ROOT / "public" / "telegram"
TYPE_DIR = ROOT / "public" / "type"
CACHE_FONTS = ROOT / ".cache" / "fonts"

OBSIDIAN = (13, 11, 18)
VELVET = (20, 17, 27)
VELLUM = (237, 227, 208)
VELLUM_BG = (243, 235, 220)
STONE = (159, 149, 135)
INK = (20, 16, 25)
GOLD = (224, 179, 65)
GOLD_BRIGHT = (242, 203, 91)
GOLD_DIM = (118, 92, 38)
AZURE = (108, 166, 212)
CINNABAR = (212, 105, 82)
SAGE = (99, 176, 140)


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
    # Subtle pixel grid background dots
    for y in range(60, h - 50, 40):
        for x in range(60, w - 50, 40):
            d.point((x, y), fill=(46, 40, 58))
    d.rectangle([margin, margin, w - margin, h - margin], outline=GOLD, width=2)
    d.rectangle([margin + 8, margin + 8, w - margin - 8, h - margin - 8], outline=GOLD_DIM, width=1)
    for cx, cy, col in (
        (margin, margin, GOLD_BRIGHT),
        (w - margin - 10, margin, AZURE),
        (margin, h - margin - 10, CINNABAR),
        (w - margin - 10, h - margin - 10, SAGE),
    ):
        d.rectangle((cx, cy, cx + 10, cy + 10), fill=col)


def generate_channel_icon() -> None:
    """Night pixel-art observatory star & crescent icon (paired with Daylight Vellum group)."""
    G = 256
    img = Image.new("RGB", (G, G), OBSIDIAN)
    d = ImageDraw.Draw(img)
    cx = cy = G // 2

    # Subtle outer dot ring
    for i in range(32):
        ang = math.radians(i * 11.25)
        x = round(cx + math.cos(ang) * 104)
        y = round(cy + math.sin(ang) * 104)
        d.rectangle((x - 1, y - 1, x + 1, y + 1), fill=GOLD_BRIGHT if i % 4 == 0 else GOLD_DIM)

    d.ellipse((cx - 94, cy - 94, cx + 94, cy + 94), outline=GOLD, width=2)

    # Pixel octagram (square + rotated diamond)
    sq = 56
    d.rectangle((cx - sq, cy - sq, cx + sq, cy + sq), fill=VELVET, outline=GOLD, width=2)
    draw_pixel_diamond(d, cx, cy, 78, GOLD_BRIGHT)
    draw_pixel_diamond(d, cx, cy, 73, OBSIDIAN)
    draw_pixel_diamond(d, cx, cy, 56, VELVET)

    # 8-point pixel star
    for k in range(-64, 65):
        d.point((cx + k, cy), fill=GOLD_BRIGHT)
        d.point((cx, cy + k), fill=GOLD_BRIGHT)
        if abs(k) < 40:
            for o in (-2, -1, 1, 2):
                d.point((cx + k, cy + o), fill=GOLD_BRIGHT)
                d.point((cx + o, cy + k), fill=GOLD_BRIGHT)
    for k in range(-44, 45):
        d.point((cx + k, cy + k), fill=AZURE)
        d.point((cx + k, cy - k), fill=AZURE)
        if abs(k) < 28:
            d.point((cx + k + 1, cy + k), fill=AZURE)
            d.point((cx + k + 1, cy - k), fill=AZURE)

    # Central medallion + crescent moon + vellum diamond
    d.ellipse((cx - 28, cy - 28, cx + 28, cy + 28), fill=OBSIDIAN, outline=GOLD_BRIGHT, width=2)
    d.ellipse((cx - 16, cy - 14, cx + 16, cy + 18), fill=GOLD_BRIGHT)
    d.ellipse((cx - 12, cy - 22, cx + 12, cy + 8), fill=OBSIDIAN)
    draw_pixel_diamond(d, cx, cy - 8, 6, VELLUM)
    draw_pixel_diamond(d, cx, cy - 8, 2, AZURE)

    img.resize((1024, 1024), Image.Resampling.NEAREST).save(
        BRAND_DIR / "telegram-channel-icon.png", format="PNG", optimize=True
    )


def generate_group_icon() -> None:
    """Daylight Vellum companion pixel icon (twin dialogue orbits + watchful star-eye)."""
    G = 256
    img = Image.new("RGB", (G, G), VELLUM_BG)
    d = ImageDraw.Draw(img)
    cx = cy = G // 2

    d.ellipse((cx - 102, cy - 102, cx + 102, cy + 102), outline=INK, width=3)
    d.ellipse((cx - 94, cy - 94, cx + 94, cy + 94), outline=(122, 85, 0), width=1)

    # Twin intersecting dialogue orbits (Vesica Piscis)
    for ox, col in ((-28, (31, 81, 120)), (28, (146, 44, 29))):
        d.ellipse((cx + ox - 52, cy - 52, cx + ox + 52, cy + 52), outline=col, width=3)

    # Central dark pixel sanctuary eye
    d.rectangle((cx - 32, cy - 32, cx + 32, cy + 32), fill=INK, outline=GOLD, width=2)
    draw_pixel_diamond(d, cx, cy, 20, VELLUM_BG)
    d.ellipse((cx - 10, cy - 10, cx + 10, cy + 10), fill=GOLD_BRIGHT)
    d.rectangle((cx - 4, cy - 4, cx + 4, cy + 4), fill=INK)
    d.rectangle((cx - 1, cy - 1, cx + 1, cy + 1), fill=AZURE)

    # Four mineral corner diamonds
    for dx, dy, col in ((0, -76, GOLD), (0, 76, SAGE), (-76, 0, AZURE), (76, 0, CINNABAR)):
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
    f_body = load_font(CACHE_FONTS / "CormorantGaramond-Variable.ttf", 25, weight=500)
    f_small = load_font(CACHE_FONTS / "JetBrainsMono-Variable.ttf", 15, weight=500)

    # 1. post-1909-etching.png -> Pixel-Art RWS 1909 Showcase
    img1 = Image.new("RGB", (1200, 900), OBSIDIAN)
    d1 = ImageDraw.Draw(img1)
    draw_frame(d1, 1200, 900)
    d1.text((76, 66), "ARCANUM  ·  RWS 1909  ·  PIXEL BAYER EDITION", fill=GOLD_BRIGHT, font=f_eyebrow)
    d1.text((76, 102), "Пиксельные гравюры 1909 года", fill=VELLUM, font=f_title)
    d1.text((76, 178), "Памела Колман Смит · 4×4 Bayer · 78 карт и минеральные акценты", fill=STONE, font=f_sub)

    for idx, (slug, label, col) in enumerate(
        [
            ("00-the-fool", "0 · MAJOR / GOLD", GOLD_BRIGHT),
            ("cups-02-two", "II · CUPS / AZURE", AZURE),
            ("wands-01-ace", "I · WANDS / CINNABAR", CINNABAR),
            ("pentacles-01-ace", "I · PENTACLES / SAGE", SAGE),
        ]
    ):
        cx = 76 + idx * 270
        cy = 248 + (0 if idx % 2 == 0 else 22)
        h = paste_card(img1, slug, cx, cy, 232, col)
        d1.text((cx + 2, cy + h + 14), label, fill=col, font=f_small)

    swatches = [
        (OBSIDIAN, "#0D0B12 OBSIDIAN"),
        (GOLD_BRIGHT, "#F2CB5B GOLD"),
        (AZURE, "#6CA6D4 AZURE"),
        (CINNABAR, "#D46952 CINNABAR"),
        (SAGE, "#63B08C SAGE"),
    ]
    for idx, (col, text) in enumerate(swatches):
        sx = 76 + idx * 212
        sy = 812
        d1.rectangle([sx, sy, sx + 22, sy + 22], fill=col, outline=VELLUM, width=1)
        d1.text((sx + 30, sy + 3), text, fill=STONE, font=f_small)
    img1.save(TG_DIR / "post-1909-etching.png", format="PNG", optimize=True)

    # 2. post-aurelius-oracle.png -> Animated Pixel Wizard Aurelius
    img2 = Image.new("RGB", (1200, 900), OBSIDIAN)
    d2 = ImageDraw.Draw(img2)
    draw_frame(d2, 1200, 900)
    d2.text((76, 66), "STARGAZER AURELIUS  ·  UNIFIED PROPHECY  ·  LIVE CHAT", fill=AZURE, font=f_eyebrow)
    d2.text((76, 102), "Волшебник Аурелий", fill=VELLUM, font=f_title)
    d2.text((76, 178), "Живой пиксельный аватар, единый ответ и беседа о судьбе", fill=STONE, font=f_sub)

    idle = Image.open(BRAND_DIR / "aurelius-idle.webp").convert("RGB").resize((240, 240), Image.Resampling.NEAREST)
    cast = Image.open(BRAND_DIR / "aurelius-casting.webp").convert("RGB").resize((240, 240), Image.Resampling.NEAREST)
    img2.paste(idle, (76, 268))
    d2.rectangle((74, 266, 317, 509), outline=GOLD_BRIGHT, width=2)
    d2.text((76, 520), "IDLE · ГОТОВ К ВОПРОСУ", fill=GOLD_BRIGHT, font=f_small)

    img2.paste(cast, (336, 268))
    d2.rectangle((334, 266, 577, 509), outline=AZURE, width=2)
    d2.text((336, 520), "CASTING · ЧИТАЕТ АРКАНЫ", fill=AZURE, font=f_small)

    # Speech bubble across bottom left (with drawn pixel diamond instead of missing glyph)
    d2.rectangle((76, 574, 576, 756), fill=VELVET, outline=GOLD, width=2)
    draw_pixel_diamond(d2, 106, 610, 6, GOLD_BRIGHT)
    d2.text((124, 594), "«Задай мне вопрос о пути, выборе или дне —", fill=VELLUM, font=load_font(CACHE_FONTS / "CormorantGaramond-Variable.ttf", 22, weight=500))
    d2.text((98, 632), "я вытяну пиксельные гравюры 1909 года и", fill=VELLUM, font=f_body)
    d2.text((98, 668), "отвечу одним живым голосом.»", fill=VELLUM, font=f_body)
    d2.text((98, 712), "@arcanum_aurelium_bot  ·  @arcanum_fate_bot", fill=GOLD_BRIGHT, font=f_small)

    pillars = [
        ("01 · ONE UNIFIED ANSWER", "Цельный монолог Аурелия вместо четырёх разрозненных карточек", GOLD_BRIGHT),
        ("02 · ANIMATED CHARACTER", "Два пиксельных состояния, звёздные частицы и живой набор текста", AZURE),
        ("03 · LUNAR & ELEMENTAL", "Расчёт фазы Луны и баланса Огня, Воды, Воздуха и Земли", CINNABAR),
        ("04 · LOCAL GRIMOIRE", "Без куки и серверов: архив хранится строго на устройстве", SAGE),
    ]
    for idx, (head, desc, accent) in enumerate(pillars):
        py = 268 + idx * 126
        d2.rectangle([612, py, 1124, py + 108], fill=VELVET, outline=accent, width=2)
        d2.text((634, py + 16), head, fill=accent, font=f_small)
        for l_idx, line in enumerate(wrap_text(d2, desc, f_body, 466)[:2]):
            d2.text((634, py + 44 + l_idx * 27), line, fill=VELLUM, font=f_body)
    img2.save(TG_DIR / "post-aurelius-oracle.png", format="PNG", optimize=True)

    # 3. post-four-rituals.png -> Four Spreads
    img3 = Image.new("RGB", (1200, 900), OBSIDIAN)
    d3 = ImageDraw.Draw(img3)
    draw_frame(d3, 1200, 900)
    d3.text((76, 66), "FOUR RITUAL SPREADS  ·  CRYPTOGRAPHIC SHUFFLE  ·  HAPTICS", fill=SAGE, font=f_eyebrow)
    d3.text((76, 102), "Четыре расклада у зеркала", fill=VELLUM, font=f_title)
    d3.text((76, 178), "Карта Дня (I) · Триада Судьбы (III) · Перекрёсток (V) · Вердикт (Да/Нет)", fill=STONE, font=f_sub)

    five_cards = [
        ("wands-01-ace", "01 · CORE", CINNABAR),
        ("cups-02-two", "02 · WIND", AZURE),
        ("swords-01-ace", "03 · KNOT", VELLUM),
        ("10-wheel-of-fortune", "04 · KEY", GOLD_BRIGHT),
        ("19-the-sun", "05 · HORIZON", SAGE),
    ]
    for idx, (slug, slot, col) in enumerate(five_cards):
        cx = 76 + idx * 214
        cy = 276 + (0 if idx % 2 == 0 else 28)
        h = paste_card(img3, slug, cx, cy, 190, col)
        d3.text((cx + 2, cy + h + 14), slot, fill=col, font=f_small)
    d3.text((76, 816), "АЛТАРЬ «АРКАНУМ»  ·  T.ME/ARCANUM_FATE_BOT  ·  RU / BE / EN", fill=STONE, font=f_small)
    img3.save(TG_DIR / "post-four-rituals.png", format="PNG", optimize=True)

    # 4. post-arcana-star.png -> XVII The Star
    img4 = Image.new("RGB", (1200, 900), OBSIDIAN)
    d4 = ImageDraw.Draw(img4)
    draw_frame(d4, 1200, 900)
    # Pixel corner halo behind card
    d4.ellipse((78, 258, 452, 632), outline=AZURE, width=2)
    paste_card(img4, "17-the-star", 112, 184, 306, GOLD_BRIGHT)

    tx = 515
    d4.text((tx, 165), "ARCANA STUDY  ·  XVII  ·  AQUARIUS", fill=AZURE, font=f_eyebrow)
    d4.text((tx, 206), "XVII · Звезда", fill=VELLUM, font=load_font(CACHE_FONTS / "CormorantGaramond-Italic-Variable.ttf", 64, weight=600))
    d4.text((tx, 290), "Тихий путеводный свет после бури", fill=GOLD_BRIGHT, font=f_sub)

    paragraphs = [
        ("Стихия: Воздух и Эфир · Полярность: Да", SAGE),
        ("Прямая: исцеление, дальний ориентир, чистота замысла и доверие пути.", VELLUM),
        ("Перевёрнутая: усталость духа и сомнение, заслонившее живой родник.", CINNABAR),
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

    d4.line([(tx, 710), (1116, 710)], fill=GOLD_DIM, width=1)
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
    print("✔ Regenerated pixel-art Telegram channel/group icons, 1200x900 editorial covers, and 78 card JPEGs.")
