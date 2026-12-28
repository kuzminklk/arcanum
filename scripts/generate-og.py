#!/usr/bin/env python3
"""
Deterministic Open Graph plate generator (1200x630) for Arcanum («Арканум»).

Renders localized social preview plates:
- public/og/ru.png
- public/og/be.png
- public/og/en.png

Features:
- Obsidian #0b090e nocturnal field with double #d4a838 gold hairline frame,
  #e2ba52 corner astrolabe ticks, and supersampled star-chart arcs
- Right showcase: 3 gilded Tarot cards (`00-the-fool.webp`, `17-the-star.webp`,
  `19-the-sun.webp`) subtly staggered with crisp 1px gold borders
- Left editorial masthead: alchemical octagram mark, tracked coordinate eyebrow
  `ARCANUM · TELEGRAM MINI APP`, localized Prata display heading, and localized
  Cormorant Garamond subtitle with verified Cyrillic & Belarusian (`ў`, `і`, `ё`)
  glyph coverage.
"""

from __future__ import annotations

import math
import urllib.request
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
FONT_CACHE_DIR = ROOT / ".cache" / "fonts"
CARDS_DIR = ROOT / "public" / "cards"
OG_OUT_DIR = ROOT / "public" / "og"

OG_W = 1200
OG_H = 630

USER_AGENT = (
    "DigitalBelarusArcanum/1.0 "
    "(https://github.com/kuzminklk/arcanum; kuzminkdk@gmail.com)"
)

# Nocturnal Arcana palette
INK_950 = (11, 9, 14)        # #0b090e
INK_900 = (18, 15, 24)       # #120f18
VELLUM_100 = (250, 244, 232) # #faf4e8
VELLUM_200 = (242, 233, 216) # #f2e9d8
VELLUM_300 = (227, 213, 188) # #e3d5bc
FG_DIM = (202, 189, 166)     # #cabda6
GOLD_400 = (226, 186, 82)    # #e2ba52
GOLD_500 = (212, 168, 56)    # #d4a838

FONT_SPECS: dict[str, tuple[str, list[str]]] = {
    "display": (
        "https://raw.githubusercontent.com/google/fonts/main/ofl/prata/Prata-Regular.ttf",
        [
            "/usr/share/fonts/truetype/noto/NotoSerifDisplay-Regular.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf",
        ],
    ),
    "serif": (
        "https://raw.githubusercontent.com/google/fonts/main/ofl/cormorantgaramond/CormorantGaramond%5Bwght%5D.ttf",
        [
            "/usr/share/fonts/truetype/noto/NotoSerif-Regular.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf",
        ],
    ),
    "mono": (
        "https://raw.githubusercontent.com/google/fonts/main/ofl/jetbrainsmono/JetBrainsMono%5Bwght%5D.ttf",
        [
            "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationMono-Regular.ttf",
        ],
    ),
}

LOCALES: dict[str, dict[str, str]] = {
    "ru": {
        "heading": "АРКАНУМ",
        "subtitle": "Таро и ИИ-Звездочёт Аурелий · 78 гравированных Арканов",
        "footer": "RWS 1909 · NOCTURNAL ARCANA · RU / BE / EN",
    },
    "be": {
        "heading": "АРКАНУМ",
        "subtitle": "Таро і ШІ-Звездар Аўрэлій · 78 гравіраваных Арканаў",
        "footer": "RWS 1909 · NOCTURNAL ARCANA · BE / RU / EN",
    },
    "en": {
        "heading": "ARCANUM",
        "subtitle": "Tarot & AI Stargazer Aurelius · 78 Engraved Arcana",
        "footer": "RWS 1909 · NOCTURNAL ARCANA · EN / RU / BE",
    },
}

SHOWCASE_CARDS: list[tuple[str, str, int]] = [
    ("00-the-fool.webp", "0", 170),
    ("17-the-star.webp", "XVII", 142),
    ("19-the-sun.webp", "XIX", 170),
]


def resolve_font_file(role: str, filename: str) -> Path:
    FONT_CACHE_DIR.mkdir(parents=True, exist_ok=True)
    cached = FONT_CACHE_DIR / filename
    if cached.exists() and cached.stat().st_size > 0:
        return cached

    url, fallbacks = FONT_SPECS[role]
    try:
        req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
        with urllib.request.urlopen(req, timeout=15) as resp:
            payload = resp.read()
        if payload:
            tmp = cached.with_suffix(".tmp")
            tmp.write_bytes(payload)
            tmp.replace(cached)
            print(f"Cached font {cached.relative_to(ROOT)} ({len(payload) // 1024} KiB)")
            return cached
    except Exception as err:  # noqa: BLE001
        print(f"Warning: could not download {url} ({err}); using system fallback.")

    for fb in fallbacks:
        fb_path = Path(fb)
        if fb_path.exists():
            return fb_path
    raise RuntimeError(f"No font available for role '{role}'")


def load_font(path: Path, size: int, weight: int | None = None) -> ImageFont.FreeTypeFont:
    font = ImageFont.truetype(str(path), size=size)
    if weight is not None:
        try:
            axes = font.get_variation_axes()
            if axes:
                values = []
                for ax in axes:
                    name = ax.get("name", b"")
                    tag = name.decode("utf-8", errors="ignore").lower() if isinstance(name, bytes) else str(name).lower()
                    if "weight" in tag or tag == "wght":
                        clamped = max(ax["minimum"], min(ax["maximum"], weight))
                        values.append(clamped)
                    else:
                        values.append(ax["default"])
                font.set_variation_by_axes(values)
        except Exception:  # noqa: BLE001
            pass
    return font


def verify_glyphs(font: ImageFont.FreeTypeFont, sample: str, label: str) -> None:
    notdef_mask = font.getmask("\uffff")
    notdef_bytes = bytes(notdef_mask)
    notdef_size = notdef_mask.size
    for ch in sample:
        if ch.isspace():
            continue
        m = font.getmask(ch)
        if m.size == notdef_size and bytes(m) == notdef_bytes:
            raise RuntimeError(f"Font '{label}' is missing required glyph {ch!r} (U+{ord(ch):04X})")


def draw_tracked_text(
    draw: ImageDraw.ImageDraw,
    xy: tuple[float, float],
    text: str,
    font: ImageFont.FreeTypeFont,
    fill: tuple[int, ...],
    tracking_px: float = 0.0,
) -> float:
    x, y = xy
    for ch in text:
        draw.text((x, y), ch, font=font, fill=fill)
        adv = font.getlength(ch)
        x += adv + tracking_px
    return x


def render_brand_mark_badge(size_px: int) -> Image.Image:
    """Render the crisp alchemical octagram + crescent + diamond mark for the OG masthead."""
    ss = 4
    cs = size_px * ss
    scale = cs / 128.0
    cx = cy = cs / 2.0

    badge = Image.new("RGBA", (cs, cs), (*INK_950, 255))
    draw = ImageDraw.Draw(badge)

    gold = (*GOLD_500, 255)
    gold_mid = (*GOLD_500, 180)
    gold_bright = (*GOLD_400, 255)
    vellum = (*VELLUM_200, 255)
    obsidian = (*INK_950, 255)

    def sc(v: float) -> float:
        return v * scale

    pad = sc(6.0)
    draw.rectangle((pad, pad, cs - pad, cs - pad), outline=gold_mid, width=max(ss, round(sc(2.0))))
    tick = sc(14.0)
    for bx, by, dx, dy in [
        (pad, pad, 1, 1),
        (cs - pad, pad, -1, 1),
        (pad, cs - pad, 1, -1),
        (cs - pad, cs - pad, -1, -1),
    ]:
        draw.line((bx, by, bx + dx * tick, by), fill=gold_bright, width=max(ss, round(sc(2.8))))
        draw.line((bx, by, bx, by + dy * tick), fill=gold_bright, width=max(ss, round(sc(2.8))))

    for rot in (0.0, 45.0):
        pts = [
            (
                cx + sc(42.0) * math.cos(math.radians(rot + i * 90.0)),
                cy + sc(42.0) * math.sin(math.radians(rot + i * 90.0)),
            )
            for i in range(4)
        ]
        draw.line(pts + [pts[0]], fill=gold_mid, width=max(ss, round(sc(1.8))))

    star_pts: list[tuple[float, float]] = []
    for i in range(16):
        ang = math.radians(-90.0 + i * 22.5)
        r = sc(51.0 if i % 2 == 0 else 20.0)
        star_pts.append((cx + r * math.cos(ang), cy + r * math.sin(ang)))
    draw.polygon(star_pts, fill=obsidian)
    draw.line(star_pts + [star_pts[0]], fill=gold, width=max(ss, round(sc(2.6))), joint="curve")

    r_sanc = sc(23.0)
    draw.ellipse((cx - r_sanc, cy - r_sanc, cx + r_sanc, cy + r_sanc), fill=obsidian, outline=gold, width=max(ss, round(sc(2.0))))

    outer_m = Image.new("L", (cs, cs), 0)
    ImageDraw.Draw(outer_m).ellipse((cx - sc(15.6), sc(67.0) - sc(15.6), cx + sc(15.6), sc(67.0) + sc(15.6)), fill=255)
    cut_m = Image.new("L", (cs, cs), 0)
    ImageDraw.Draw(cut_m).ellipse((cx - sc(13.6), sc(61.2) - sc(13.6), cx + sc(13.6), sc(61.2) + sc(13.6)), fill=255)
    cres_layer = Image.new("RGBA", (cs, cs), vellum)
    cres_layer.putalpha(ImageChops.subtract(outer_m, cut_m))
    badge = Image.alpha_composite(badge, cres_layer)
    draw = ImageDraw.Draw(badge)

    draw.polygon(
        [
            (cx, sc(47.5)),
            (cx + sc(7.0), sc(56.6)),
            (cx, sc(65.7)),
            (cx - sc(7.0), sc(56.6)),
        ],
        fill=vellum,
    )
    return badge.resize((size_px, size_px), resample=Image.Resampling.LANCZOS)


def build_star_chart_background() -> Image.Image:
    """Render 1200x630 obsidian plate with supersampled star-chart arcs and double gold frame."""
    ss = 2
    sw, sh = OG_W * ss, OG_H * ss
    layer = Image.new("RGBA", (sw, sh), (*INK_950, 255))
    draw = ImageDraw.Draw(layer)

    # Subtle celestial observatory arcs centered behind the 3-card spread
    acx, acy = 875 * ss, 315 * ss
    gold_arc = (*GOLD_500, 44)
    gold_arc_strong = (*GOLD_500, 72)
    gold_dot = (*GOLD_400, 128)

    for r_px, col in [
        (195, gold_arc),
        (255, gold_arc_strong),
        (325, gold_arc),
        (410, gold_arc),
        (515, (*GOLD_500, 28)),
    ]:
        r = r_px * ss
        draw.ellipse((acx - r, acy - r, acx + r, acy + r), outline=col, width=ss)

    # Tilted ecliptic ellipse & celestial equator chord
    pts: list[tuple[float, float]] = []
    ang = math.radians(-19.0)
    ca, sa = math.cos(ang), math.sin(ang)
    rx, ry = 365 * ss, 138 * ss
    for i in range(180):
        t = 2.0 * math.pi * i / 180.0
        ex, ey = rx * math.cos(t), ry * math.sin(t)
        pts.append((acx + ex * ca - ey * sa, acy + ex * sa + ey * ca))
    draw.line(pts + [pts[0]], fill=gold_arc_strong, width=ss)

    # Graduated degree ticks on R=255
    for i in range(72):
        rad = math.radians(i * 5.0)
        r0 = (248 if i % 6 == 0 else 252) * ss
        r1 = (262 if i % 6 == 0 else 258) * ss
        draw.line(
            (
                acx + r0 * math.cos(rad),
                acy + r0 * math.sin(rad),
                acx + r1 * math.cos(rad),
                acy + r1 * math.sin(rad),
            ),
            fill=gold_arc_strong,
            width=ss,
        )

    # Dotted orbital beads along R=290
    r_dots = 290 * ss
    for i in range(60):
        rad = math.radians(i * 6.0)
        dx = acx + r_dots * math.cos(rad)
        dy = acy + r_dots * math.sin(rad)
        dr = (2.0 if i % 5 == 0 else 1.1) * ss
        draw.ellipse((dx - dr, dy - dr, dx + dr, dy + dr), fill=gold_dot if i % 5 == 0 else gold_arc_strong)

    # Corner quadrant arcs inside the frame
    in_f = 24 * ss
    qr = 36 * ss
    for x0, y0, x1, y1, a0, a1 in [
        (in_f - qr, in_f - qr, in_f + qr, in_f + qr, 0, 90),
        (sw - in_f - qr, in_f - qr, sw - in_f + qr, in_f + qr, 90, 180),
        (sw - in_f - qr, sh - in_f - qr, sw - in_f + qr, sh - in_f + qr, 180, 270),
        (in_f - qr, sh - in_f - qr, in_f + qr, sh - in_f + qr, 270, 360),
    ]:
        draw.arc((x0, y0, x1, y1), start=a0, end=a1, fill=(*GOLD_500, 120), width=ss)

    # Vertical meridian rule dividing masthead & card stage
    mx = 574 * ss
    draw.line((mx, 54 * ss, mx, (OG_H - 54) * ss), fill=(*GOLD_500, 62), width=ss)
    draw.polygon(
        [
            (mx, (315 - 5) * ss),
            (mx + 5 * ss, 315 * ss),
            (mx, (315 + 5) * ss),
            (mx - 5 * ss, 315 * ss),
        ],
        fill=(*GOLD_400, 175),
    )

    plate = layer.resize((OG_W, OG_H), resample=Image.Resampling.LANCZOS).convert("RGB")

    # Crisp 1px double gold hairline frame & corner astrolabe ticks at native 1x
    pdraw = ImageDraw.Draw(plate)
    pdraw.rectangle((0, 0, OG_W - 1, 17), fill=INK_950)
    pdraw.rectangle((0, OG_H - 18, OG_W - 1, OG_H - 1), fill=INK_950)
    pdraw.rectangle((0, 0, 17, OG_H - 1), fill=INK_950)
    pdraw.rectangle((OG_W - 18, 0, OG_W - 1, OG_H - 1), fill=INK_950)

    # Outer gold hairline at inset 18px & inner gold hairline at inset 24px
    pdraw.rectangle((18, 18, OG_W - 19, OG_H - 19), outline=GOLD_500, width=1)
    inner_gold = (132, 105, 42)
    pdraw.rectangle((24, 24, OG_W - 25, OG_H - 25), outline=inner_gold, width=1)

    for cx, cy, dx, dy in [
        (18, 18, 1, 1),
        (OG_W - 19, 18, -1, 1),
        (18, OG_H - 19, 1, -1),
        (OG_W - 19, OG_H - 19, -1, -1),
    ]:
        pdraw.line((cx, cy, cx + dx * 18, cy), fill=GOLD_400, width=1)
        pdraw.line((cx, cy, cx, cy + dy * 18), fill=GOLD_400, width=1)
        pdraw.line((cx - dx * 4, cy, cx - dx, cy), fill=GOLD_400, width=1)
        pdraw.line((cx, cy - dy * 4, cx, cy - dy), fill=GOLD_400, width=1)

    return plate


def composite_showcase_cards(
    plate: Image.Image,
    mono_font: ImageFont.FreeTypeFont,
) -> None:
    """Composite 00-the-fool, 17-the-star, and 19-the-sun side-by-side / staggered."""
    draw = ImageDraw.Draw(plate)
    card_w, card_h = 172, 296
    gap = 14
    start_x = 602

    for idx, (filename, roman, y_top) in enumerate(SHOWCASE_CARDS):
        card_path = CARDS_DIR / filename
        if not card_path.exists():
            raise RuntimeError(
                f"Required card {card_path.relative_to(ROOT)} not found. "
                "Run `python3 scripts/generate-tarot-art.py` first."
            )
        x_left = start_x + idx * (card_w + gap)
        with Image.open(card_path) as cimg:
            resized = cimg.convert("RGB").resize(
                (card_w, card_h),
                resample=Image.Resampling.LANCZOS,
            )

        # Clean 3px obsidian moat around each card so background arcs never touch card gold
        draw.rectangle(
            (x_left - 3, y_top - 3, x_left + card_w + 2, y_top + card_h + 2),
            fill=INK_950,
        )
        plate.paste(resized, (x_left, y_top))

        # Crisp 1px #d4a838 gold border + 7px #e2ba52 corner ticks at native OG resolution
        draw.rectangle(
            (x_left, y_top, x_left + card_w - 1, y_top + card_h - 1),
            outline=GOLD_500,
            width=1,
        )
        for bx, by, dx, dy in [
            (x_left, y_top, 1, 1),
            (x_left + card_w - 1, y_top, -1, 1),
            (x_left, y_top + card_h - 1, 1, -1),
            (x_left + card_w - 1, y_top + card_h - 1, -1, -1),
        ]:
            draw.line((bx, by, bx + dx * 6, by), fill=GOLD_400, width=1)
            draw.line((bx, by, bx, by + dy * 6), fill=GOLD_400, width=1)

        # Roman numeral plate index underneath each card (with clean obsidian cartographic break)
        label_w = mono_font.getlength(roman)
        lx = x_left + (card_w - label_w) / 2.0
        ly = y_top + card_h + 10
        draw.rectangle(
            (lx - 6, ly - 2, lx + label_w + 6, ly + 16),
            fill=INK_950,
        )
        draw.text((lx, ly), roman, font=mono_font, fill=GOLD_400)


def render_locale_og(
    locale: str,
    copy: dict[str, str],
    base_template: Image.Image,
    badge: Image.Image,
    font_display: ImageFont.FreeTypeFont,
    font_subtitle: ImageFont.FreeTypeFont,
    font_eyebrow: ImageFont.FreeTypeFont,
    font_meta: ImageFont.FreeTypeFont,
) -> Path:
    plate = base_template.copy()
    plate.paste(badge, (66, 84), badge)
    draw = ImageDraw.Draw(plate)

    left_x = 66

    # Decorative gold rule extending horizontally to the right of the 58x58 mark badge
    draw.line((66 + 58 + 18, 84 + 29, 536, 84 + 29), fill=(96, 76, 32), width=1)
    draw.polygon(
        [(536, 84 + 26), (539, 84 + 29), (536, 84 + 32), (533, 84 + 29)],
        fill=GOLD_400,
    )

    # Coordinate eyebrow
    draw_tracked_text(
        draw,
        (left_x, 178),
        "ARCANUM · TELEGRAM MINI APP",
        font=font_eyebrow,
        fill=GOLD_400,
        tracking_px=2.1,
    )

    # Large localized display heading
    draw_tracked_text(
        draw,
        (left_x, 214),
        copy["heading"],
        font=font_display,
        fill=VELLUM_100,
        tracking_px=2.5,
    )

    # Crisp gold divider rule with central diamond accent
    rule_y = 318
    draw.line((left_x, rule_y, left_x + 18, rule_y), fill=GOLD_400, width=1)
    draw.polygon(
        [
            (left_x + 25, rule_y - 4),
            (left_x + 29, rule_y),
            (left_x + 25, rule_y + 4),
            (left_x + 21, rule_y),
        ],
        fill=GOLD_400,
    )
    draw.line((left_x + 36, rule_y, 524, rule_y), fill=(118, 94, 38), width=1)

    # Localized subtitle split cleanly at ' · ' while keeping '·' visible
    subtitle = copy["subtitle"]
    if " · " in subtitle:
        part1, part2 = subtitle.split(" · ", 1)
        draw.text((left_x, 344), part1, font=font_subtitle, fill=VELLUM_200)
        p1_w = font_subtitle.getlength(part1 + " ")
        draw.text((left_x + p1_w, 344), "·", font=font_subtitle, fill=GOLD_400)
        draw.text((left_x, 388), part2, font=font_subtitle, fill=VELLUM_200)
    else:
        draw.text((left_x, 344), subtitle, font=font_subtitle, fill=VELLUM_200)

    # Bottom instrument coordinates & locale line
    draw.line((left_x, 514, 524, 514), fill=(72, 58, 28), width=1)
    draw_tracked_text(
        draw,
        (left_x, 528),
        copy["footer"],
        font=font_meta,
        fill=FG_DIM,
        tracking_px=1.4,
    )

    out_path = OG_OUT_DIR / f"{locale}.png"
    plate.save(out_path, format="PNG", optimize=True)
    return out_path


def main() -> None:
    OG_OUT_DIR.mkdir(parents=True, exist_ok=True)

    display_ttf = resolve_font_file("display", "Prata-Regular.ttf")
    serif_ttf = resolve_font_file("serif", "CormorantGaramond-Variable.ttf")
    mono_ttf = resolve_font_file("mono", "JetBrainsMono-Variable.ttf")

    font_display = load_font(display_ttf, size=66)
    font_subtitle = load_font(serif_ttf, size=30, weight=600)
    font_eyebrow = load_font(mono_ttf, size=14, weight=500)
    font_meta = load_font(mono_ttf, size=13, weight=400)
    font_roman = load_font(mono_ttf, size=13, weight=600)

    # Verify full Cyrillic, Belarusian (ў, і, ё) and Latin glyph coverage
    for loc, copy in LOCALES.items():
        verify_glyphs(font_display, copy["heading"], f"display ({loc})")
        verify_glyphs(font_subtitle, copy["subtitle"], f"subtitle ({loc})")
        verify_glyphs(font_meta, copy["footer"], f"mono ({loc})")
    verify_glyphs(font_eyebrow, "ARCANUM · TELEGRAM MINI APP", "eyebrow")

    base_template = build_star_chart_background()
    composite_showcase_cards(base_template, font_roman)
    badge = render_brand_mark_badge(58)

    for locale, copy in LOCALES.items():
        out = render_locale_og(
            locale=locale,
            copy=copy,
            base_template=base_template,
            badge=badge,
            font_display=font_display,
            font_subtitle=font_subtitle,
            font_eyebrow=font_eyebrow,
            font_meta=font_meta,
        )
        print(f"Wrote {out.relative_to(ROOT)} (1200x630, {out.stat().st_size // 1024} KiB)")


if __name__ == "__main__":
    main()
