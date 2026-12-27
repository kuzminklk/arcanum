#!/usr/bin/env python3
"""Generate 1024x1024 gilded Telegram icons (channel & group) and 1200x900 editorial post plates."""

from __future__ import annotations

import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
CARDS_DIR = ROOT / "public" / "cards"
BRAND_DIR = ROOT / "public" / "brand"
TG_DIR = ROOT / "public" / "telegram"
CACHE_FONTS = ROOT / ".cache" / "fonts"

OBSIDIAN = (11, 9, 14)
VELVET = (19, 15, 25)
GOLD = (212, 168, 56)
GOLD_BRIGHT = (226, 186, 82)
GOLD_DIM = (122, 93, 34)
VELLUM = (242, 233, 216)
VELLUM_DIM = (196, 182, 158)


def load_font(candidates: list[Path | str], size: int) -> ImageFont.FreeTypeFont:
    for cand in candidates:
        p = Path(cand)
        if p.exists():
            font = ImageFont.truetype(str(p), size=size)
            try:
                font.set_variation_by_axes([600])
            except Exception:
                pass
            return font
    return ImageFont.load_default()  # type: ignore[return-value]


PRATA_CANDIDATES = [
    CACHE_FONTS / "Prata-Regular.ttf",
    "/usr/share/fonts/truetype/noto/NotoSerif-Regular.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf",
]
CORMORANT_CANDIDATES = [
    CACHE_FONTS / "CormorantGaramond-Variable.ttf",
    "/usr/share/fonts/truetype/noto/NotoSerif-Italic.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf",
]
MONO_CANDIDATES = [
    CACHE_FONTS / "JetBrainsMono-Variable.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
]


def wrap_text(
    draw: ImageDraw.ImageDraw, text: str, font: ImageFont.FreeTypeFont, max_width: int
) -> list[str]:
    words = text.split()
    lines: list[str] = []
    cur = ""
    for w in words:
        test = f"{cur} {w}".strip()
        bbox = draw.textbbox((0, 0), test, font=font)
        if bbox[2] - bbox[0] <= max_width or not cur:
            cur = test
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def draw_frame(draw: ImageDraw.ImageDraw, w: int, h: int, margin: int = 28) -> None:
    draw.rectangle([margin, margin, w - margin, h - margin], outline=GOLD, width=2)
    inner = margin + 10
    draw.rectangle([inner, inner, w - inner, h - inner], outline=GOLD_DIM, width=1)
    tick = 22
    for x, dx in [(margin - 6, 1), (w - margin + 6, -1)]:
        for y, dy in [(margin - 6, 1), (h - margin + 6, -1)]:
            draw.line([(x, y), (x + dx * tick, y)], fill=GOLD_BRIGHT, width=2)
            draw.line([(x, y), (x, y + dy * tick)], fill=GOLD_BRIGHT, width=2)


def draw_degree_ring(
    draw: ImageDraw.ImageDraw, cx: int, cy: int, radius: int, ticks: int = 72
) -> None:
    draw.ellipse([cx - radius, cy - radius, cx + radius, cy + radius], outline=GOLD, width=2)
    draw.ellipse(
        [cx - radius + 16, cy - radius + 16, cx + radius - 16, cy + radius - 16],
        outline=GOLD_DIM,
        width=1,
    )
    for i in range(ticks):
        ang = math.radians(i * (360 / ticks))
        length = 16 if i % 6 == 0 else 8
        r_out = radius
        r_in = radius - length
        x1 = cx + math.cos(ang) * r_in
        y1 = cy + math.sin(ang) * r_in
        x2 = cx + math.cos(ang) * r_out
        y2 = cy + math.sin(ang) * r_out
        draw.line(
            [(x1, y1), (x2, y2)],
            fill=GOLD_BRIGHT if i % 6 == 0 else GOLD_DIM,
            width=2 if i % 6 == 0 else 1,
        )


def generate_channel_icon() -> None:
    size = 2048
    img = Image.new("RGB", (size, size), OBSIDIAN)
    draw = ImageDraw.Draw(img)
    cx = cy = size // 2

    draw_degree_ring(draw, cx, cy, 820, ticks=96)

    sq = 510
    draw.rectangle([cx - sq, cy - sq, cx + sq, cy + sq], outline=GOLD, width=6)
    diag = int(sq * math.sqrt(2))
    draw.polygon(
        [(cx, cy - diag), (cx + diag, cy), (cx, cy + diag), (cx - diag, cy)],
        outline=GOLD_BRIGHT,
        width=6,
    )

    pts: list[tuple[float, float]] = []
    for i in range(16):
        ang = math.radians(i * 22.5 - 90)
        r = 660 if i % 2 == 0 else 235
        pts.append((cx + math.cos(ang) * r, cy + math.sin(ang) * r))
    draw.polygon(pts, fill=VELVET, outline=GOLD_BRIGHT, width=6)

    draw.ellipse([cx - 210, cy - 210, cx + 210, cy + 210], fill=OBSIDIAN, outline=GOLD, width=5)
    moon = Image.new("L", (size, size), 0)
    md = ImageDraw.Draw(moon)
    md.ellipse([cx - 135, cy - 120, cx + 135, cy + 150], fill=255)
    md.ellipse([cx - 110, cy - 165, cx + 110, cy + 85], fill=0)
    img.paste(GOLD_BRIGHT, (0, 0), moon)

    d_r = 46
    draw.polygon(
        [(cx, cy - 55 - d_r), (cx + d_r, cy - 55), (cx, cy - 55 + d_r), (cx - d_r, cy - 55)],
        fill=VELLUM,
    )

    out = img.resize((1024, 1024), Image.Resampling.LANCZOS)
    out.save(BRAND_DIR / "telegram-channel-icon.png", format="PNG", optimize=True)


def generate_group_icon() -> None:
    size = 2048
    img = Image.new("RGB", (size, size), OBSIDIAN)
    draw = ImageDraw.Draw(img)
    cx = cy = size // 2

    draw_degree_ring(draw, cx, cy, 820, ticks=72)

    offset = 190
    r_orb = 430
    draw.ellipse(
        [cx - offset - r_orb, cy - r_orb, cx - offset + r_orb, cy + r_orb],
        outline=GOLD,
        width=6,
    )
    draw.ellipse(
        [cx + offset - r_orb, cy - r_orb, cx + offset + r_orb, cy + r_orb],
        outline=GOLD_BRIGHT,
        width=6,
    )

    for ang_deg in (0, 90, 180, 270):
        ang = math.radians(ang_deg)
        draw.line(
            [
                (cx + math.cos(ang) * 260, cy + math.sin(ang) * 260),
                (cx + math.cos(ang) * 760, cy + math.sin(ang) * 760),
            ],
            fill=GOLD,
            width=5,
        )

    draw.ellipse(
        [cx - 230, cy - 230, cx + 230, cy + 230], fill=OBSIDIAN, outline=GOLD_BRIGHT, width=7
    )
    eye_pts_top = []
    eye_pts_bot = []
    for step in range(-150, 151, 10):
        t = step / 150.0
        y_off = (1 - t * t) * 86
        eye_pts_top.append((cx + step, cy - y_off))
        eye_pts_bot.append((cx - step, cy + y_off))
    draw.polygon(eye_pts_top + eye_pts_bot, fill=VELVET, outline=VELLUM, width=6)
    draw.ellipse([cx - 66, cy - 66, cx + 66, cy + 66], fill=GOLD_BRIGHT)
    draw.ellipse([cx - 28, cy - 28, cx + 28, cy + 28], fill=OBSIDIAN)
    draw.polygon([(cx, cy - 16), (cx + 16, cy), (cx, cy + 16), (cx - 16, cy)], fill=VELLUM)

    out = img.resize((1024, 1024), Image.Resampling.LANCZOS)
    out.save(BRAND_DIR / "telegram-group-icon.png", format="PNG", optimize=True)


def paste_card(canvas: Image.Image, slug: str, x: int, y: int, target_w: int) -> tuple[int, int]:
    card = Image.open(CARDS_DIR / f"{slug}.webp").convert("RGB")
    target_h = int(card.height * (target_w / card.width))
    resized = card.resize((target_w, target_h), Image.Resampling.LANCZOS)
    canvas.paste(resized, (x, y))
    d = ImageDraw.Draw(canvas)
    d.rectangle([x - 1, y - 1, x + target_w, y + target_h], outline=GOLD_BRIGHT, width=2)
    return target_w, target_h


def generate_editorial_plates() -> None:
    TG_DIR.mkdir(parents=True, exist_ok=True)
    f_eyebrow = load_font(MONO_CANDIDATES, 19)
    f_title = load_font(PRATA_CANDIDATES, 48)
    f_sub = load_font(CORMORANT_CANDIDATES, 30)
    f_body = load_font(CORMORANT_CANDIDATES, 24)
    f_small = load_font(MONO_CANDIDATES, 16)

    # 1. post-1909-etching.png
    img1 = Image.new("RGB", (1200, 900), OBSIDIAN)
    d1 = ImageDraw.Draw(img1)
    draw_frame(d1, 1200, 900)
    d1.text(
        (76, 68),
        "ARCANUM  ·  RWS DECEMBER 1909  ·  NOCTURNAL ARCANA",
        fill=GOLD_BRIGHT,
        font=f_eyebrow,
    )
    d1.text((76, 108), "Золочёный офорт 1909 года", fill=VELLUM, font=f_title)
    d1.text(
        (76, 174),
        "Памела Колман Смит · Издание «Roses & Lilies» · 78 гравюр",
        fill=VELLUM_DIM,
        font=f_sub,
    )
    for idx, (slug, label) in enumerate(
        [
            ("00-the-fool", "0 · THE FOOL"),
            ("02-the-high-priestess", "II · HIGH PRIESTESS"),
            ("09-the-hermit", "IX · THE HERMIT"),
        ]
    ):
        cx = 105 + idx * 355
        cy = 248
        _, h = paste_card(img1, slug, cx, cy, 280)
        d1.text((cx + 8, cy + h + 16), label, fill=GOLD_BRIGHT, font=f_small)

    swatches = [
        (OBSIDIAN, "#0B090E OBSIDIAN"),
        ((58, 43, 28), "#3A2B1C UMBER"),
        ((186, 145, 68), "#BA9144 GILDED"),
        ((244, 234, 213), "#F4EAD5 VELLUM"),
    ]
    for idx, (col, text) in enumerate(swatches):
        sx = 105 + idx * 260
        sy = 812
        d1.rectangle([sx, sy, sx + 28, sy + 22], fill=col, outline=GOLD, width=1)
        d1.text((sx + 38, sy + 2), text, fill=VELLUM_DIM, font=f_small)
    img1.save(TG_DIR / "post-1909-etching.png", format="PNG", optimize=True)

    # 2. post-aurelius-oracle.png
    img2 = Image.new("RGB", (1200, 900), OBSIDIAN)
    d2 = ImageDraw.Draw(img2)
    draw_frame(d2, 1200, 900)
    d2.text(
        (76, 68),
        "HYBRID AI STARGAZER  ·  ELEMENTAL DIGNITIES  ·  LUNAR PHASE",
        fill=GOLD_BRIGHT,
        font=f_eyebrow,
    )
    d2.text((76, 108), "Звездочёт Аурелий", fill=VELLUM, font=f_title)
    d2.text(
        (76, 174),
        "Живой диалог в чате, расчёт фазы Луны и герменевтика стихий",
        fill=VELLUM_DIM,
        font=f_sub,
    )
    seal = (
        Image.open(BRAND_DIR / "wizard-aurelius.webp")
        .convert("RGB")
        .resize((480, 480), Image.Resampling.LANCZOS)
    )
    img2.paste(seal, (76, 276))
    d2.rectangle([75, 275, 556, 756], outline=GOLD, width=2)

    pillars = [
        ("I · ASTRONOMICAL TELEMETRY", "Расчёт синодического возраста и освещённости Луны"),
        ("II · ELEMENTAL DIGNITIES", "Согласие и напряжение Огня, Воды, Воздуха и Земли"),
        ("III · LIVE DIALOGUE IN CHAT", "Беседы о Таро и устройстве проекта в @arcanum_fate_bot"),
        ("IV · ZERO-TRACKER GRIMOIRE", "Без куки и баз данных: архив живёт только на устройстве"),
    ]
    for idx, (head, desc) in enumerate(pillars):
        py = 276 + idx * 124
        d2.rectangle([592, py, 1124, py + 108], fill=VELVET, outline=GOLD_DIM, width=1)
        d2.text((614, py + 16), head, fill=GOLD_BRIGHT, font=f_small)
        wrapped = wrap_text(d2, desc, f_body, 490)
        for l_idx, line in enumerate(wrapped[:2]):
            d2.text((614, py + 46 + l_idx * 27), line, fill=VELLUM, font=f_body)
    img2.save(TG_DIR / "post-aurelius-oracle.png", format="PNG", optimize=True)

    # 3. post-four-rituals.png
    img3 = Image.new("RGB", (1200, 900), OBSIDIAN)
    d3 = ImageDraw.Draw(img3)
    draw_frame(d3, 1200, 900)
    d3.text(
        (76, 68),
        "FOUR RITUAL SPREADS  ·  CRYPTOGRAPHIC SHUFFLE  ·  HAPTICS",
        fill=GOLD_BRIGHT,
        font=f_eyebrow,
    )
    d3.text((76, 108), "Четыре расклада у зеркала", fill=VELLUM, font=f_title)
    d3.text(
        (76, 174),
        "Карта Дня (I) · Триада Судьбы (III) · Перекрёсток (V) · Вердикт (Да/Нет)",
        fill=VELLUM_DIM,
        font=f_sub,
    )
    five_cards = [
        ("wands-01-ace", "01 · CORE"),
        ("cups-02-two", "02 · WIND"),
        ("swords-01-ace", "03 · KNOT"),
        ("10-wheel-of-fortune", "04 · KEY"),
        ("19-the-sun", "05 · HORIZON"),
    ]
    for idx, (slug, slot) in enumerate(five_cards):
        cx = 76 + idx * 214
        cy = 278 + (0 if idx % 2 == 0 else 28)
        _, h = paste_card(img3, slug, cx, cy, 192)
        d3.text((cx + 4, cy + h + 14), slot, fill=GOLD_BRIGHT, font=f_small)
    d3.text(
        (76, 815),
        "TELEGRAM MINI APP  ·  @ARCANUM_FATE_BOT  ·  RU / BE / EN",
        fill=VELLUM_DIM,
        font=f_small,
    )
    img3.save(TG_DIR / "post-four-rituals.png", format="PNG", optimize=True)

    # 4. post-arcana-star.png
    img4 = Image.new("RGB", (1200, 900), OBSIDIAN)
    d4 = ImageDraw.Draw(img4)
    draw_frame(d4, 1200, 900)
    draw_degree_ring(d4, 265, 450, 210, ticks=72)
    paste_card(img4, "17-the-star", 115, 192, 300)

    tx = 515
    max_tw = 1120 - tx
    d4.text((tx, 165), "ARCANA STUDY  ·  XVII  ·  AQUARIUS", fill=GOLD_BRIGHT, font=f_eyebrow)
    d4.text((tx, 210), "XVII · Звезда", fill=VELLUM, font=load_font(PRATA_CANDIDATES, 54))
    d4.text(
        (tx, 286),
        "Тихий путеводный свет после бури",
        fill=GOLD_BRIGHT,
        font=load_font(CORMORANT_CANDIDATES, 32),
    )

    paragraphs = [
        ("Стихия: Воздух и Эфир · Полярность: Да", VELLUM),
        ("Прямая: исцеление, дальний ориентир, чистота замысла и доверие пути.", VELLUM),
        ("Перевёрнутая: усталость духа и сомнение, заслонившее живой родник.", VELLUM),
        (
            "Иконография 1909: восьмилучевая звезда надежды, два кувшина живой воды над прудом и сушей, священная птица мысли на кроне вдали.",
            VELLUM_DIM,
        ),
    ]
    cur_y = 362
    f_study = load_font(CORMORANT_CANDIDATES, 26)
    for para, color in paragraphs:
        for line in wrap_text(d4, para, f_study, max_tw):
            d4.text((tx, cur_y), line, fill=color, font=f_study)
            cur_y += 33
        cur_y += 14

    d4.line([(tx, 710), (1116, 710)], fill=GOLD_DIM, width=1)
    d4.text(
        (tx, 736),
        "ОБСУЖДЕНИЕ АРКАНА · В КОММЕНТАРИЯХ И «ЧАТЕ АРКАНУМ»",
        fill=GOLD_BRIGHT,
        font=f_small,
    )
    img4.save(TG_DIR / "post-arcana-star.png", format="PNG", optimize=True)


def generate_card_jpegs() -> None:
    out_dir = ROOT / "public" / "cards-jpg"
    out_dir.mkdir(parents=True, exist_ok=True)
    for webp_file in sorted(CARDS_DIR.glob("*.webp")):
        if webp_file.stem == "card-back":
            continue
        im = Image.open(webp_file).convert("RGB")
        im.save(out_dir / f"{webp_file.stem}.jpg", format="JPEG", quality=85, optimize=True)


if __name__ == "__main__":
    generate_channel_icon()
    generate_group_icon()
    generate_editorial_plates()
    generate_card_jpegs()
    print("✔ Regenerated Telegram channel/group icons, 1200x900 editorial plates, and 78 card JPEGs.")
