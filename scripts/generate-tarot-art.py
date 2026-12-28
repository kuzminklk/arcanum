#!/usr/bin/env python3
"""
Deterministic Tarot & Stargazer art pipeline for Arcanum («Арканум»).

Downloads the 78 public-domain December 1909 Rider–Waite–Smith ("Roses & Lilies")
scans by Pamela Colman Smith & Arthur Edward Waite plus the 1909 Roses & Lilies
card-back motif from Wikimedia Commons into `.cache/rws1909/`, transforms every
card through the 4-stop Gilded Nocturnal Etching LUT (`360x620` WebP), and
renders the vector-engraved `public/cards/card-back.webp` (`360x620`) and
`public/brand/wizard-aurelius.webp` (`480x480`).
"""

from __future__ import annotations

import concurrent.futures
import json
import math
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import dataclass
from pathlib import Path
from typing import Iterable

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent.parent
CACHE_DIR = ROOT / ".cache" / "rws1909"
CARDS_OUT_DIR = ROOT / "public" / "cards"
BRAND_OUT_DIR = ROOT / "public" / "brand"
MANIFEST_TS_PATH = ROOT / "src" / "content" / "tarot" / "manifest.ts"

USER_AGENT = (
    "DigitalBelarusArcanum/1.0 "
    "(https://github.com/kuzminklk/arcanum; kuzminkdk@gmail.com)"
)
COMMONS_API = "https://commons.wikimedia.org/w/api.php"
BACK_COMMONS_FILE = "Waite\u2013Smith Tarot Roses and Lilies cropped.jpg"

CARD_W = 360
CARD_H = 620
WEBP_QUALITY = 85

# Nocturnal Arcana palette tokens (matching src/styles/tokens.css)
INK_950 = (11, 9, 14)        # #0b090e obsidian ink
INK_900 = (18, 15, 24)       # #120f18 raised nocturnal surface
VELLUM_100 = (250, 244, 232) # #faf4e8 strong vellum
VELLUM_200 = (242, 233, 216) # #f2e9d8 luminous vellum
VELLUM_300 = (227, 213, 188) # #e3d5bc warm vellum hairline
GOLD_400 = (226, 186, 82)    # #e2ba52 bright astrolabe gold
GOLD_500 = (212, 168, 56)    # #d4a838 alchemical gold
GOLD_800 = (122, 86, 0)      # #7a5600 burnished ochre-gold

# 4-stop Gilded Nocturnal Etching LUT stops
ETCHING_STOPS: list[tuple[int, tuple[int, int, int]]] = [
    (0, (11, 9, 14)),       # #0b090e obsidian ink
    (88, (58, 43, 28)),     # antique umber
    (176, (186, 145, 68)),  # burnished alchemical gold-bronze
    (255, (244, 234, 213)), # #f4ead5 luminous vellum
]

# Subtle watermark ramp for the 1909 Roses & Lilies card-back motif
BACK_WATERMARK_STOPS: list[tuple[int, tuple[int, int, int]]] = [
    (0, (11, 9, 14)),
    (110, (18, 14, 17)),
    (195, (38, 29, 20)),
    (255, (64, 49, 25)),
]


@dataclass(frozen=True)
class CardEntry:
    slug: str
    commons_file: str
    roman: str
    suit: str


MAJOR_SPECS: list[tuple[int, str, str, str]] = [
    (0, "the-fool", "0", "Fool"),
    (1, "the-magician", "I", "Magician"),
    (2, "the-high-priestess", "II", "High Priestess"),
    (3, "the-empress", "III", "Empress"),
    (4, "the-emperor", "IV", "Emperor"),
    (5, "the-hierophant", "V", "Hierophant"),
    (6, "the-lovers", "VI", "Lovers"),
    (7, "the-chariot", "VII", "Chariot"),
    (8, "strength", "VIII", "Strength"),
    (9, "the-hermit", "IX", "Hermit"),
    (10, "wheel-of-fortune", "X", "Wheel of Fortune"),
    (11, "justice", "XI", "Justice"),
    (12, "the-hanged-man", "XII", "Hanged Man"),
    (13, "death", "XIII", "Death"),
    (14, "temperance", "XIV", "Temperance"),
    (15, "the-devil", "XV", "Devil"),
    (16, "the-tower", "XVI", "Tower"),
    (17, "the-star", "XVII", "Star"),
    (18, "the-moon", "XVIII", "Moon"),
    (19, "the-sun", "XIX", "Sun"),
    (20, "judgement", "XX", "Judgement"),
    (21, "the-world", "XXI", "World"),
]

MINOR_RANKS: list[tuple[int, str, str]] = [
    (1, "ace", "I"),
    (2, "two", "II"),
    (3, "three", "III"),
    (4, "four", "IV"),
    (5, "five", "V"),
    (6, "six", "VI"),
    (7, "seven", "VII"),
    (8, "eight", "VIII"),
    (9, "nine", "IX"),
    (10, "ten", "X"),
    (11, "page", "XI"),
    (12, "knight", "XII"),
    (13, "queen", "XIII"),
    (14, "king", "XIV"),
]

SUIT_SPECS: list[tuple[str, str]] = [
    ("wands", "Wands"),
    ("cups", "Cups"),
    ("swords", "Swords"),
    ("pentacles", "Pentacles"),
]


def build_manifest() -> list[CardEntry]:
    cards: list[CardEntry] = []
    for num, slug_tail, roman, commons_tail in MAJOR_SPECS:
        pad = f"{num:02d}"
        cards.append(
            CardEntry(
                slug=f"{pad}-{slug_tail}",
                commons_file=f"RWS1909 - {pad} {commons_tail}.jpeg",
                roman=roman,
                suit="major",
            )
        )
    for suit, commons_suit in SUIT_SPECS:
        for num, slug_rank, roman in MINOR_RANKS:
            pad = f"{num:02d}"
            cards.append(
                CardEntry(
                    slug=f"{suit}-{pad}-{slug_rank}",
                    commons_file=f"RWS1909 - {commons_suit} {pad}.jpeg",
                    roman=roman,
                    suit=suit,
                )
            )
    if len(cards) != 78:
        raise RuntimeError(f"Expected 78 cards, got {len(cards)}")
    verify_against_ts_manifest(cards)
    return cards


def verify_against_ts_manifest(cards: list[CardEntry]) -> None:
    """Read-only verification against src/content/tarot/manifest.ts."""
    if not MANIFEST_TS_PATH.exists():
        return
    src = MANIFEST_TS_PATH.read_text(encoding="utf-8")
    major_matches = re.findall(
        r"major\(\s*(\d+),\s*'([^']+)',\s*'([^']+)',\s*'([^']+)'",
        src,
    )
    if len(major_matches) != 22:
        raise RuntimeError(
            f"Expected 22 major() declarations in manifest.ts, found {len(major_matches)}"
        )
    for idx, (num_s, slug_tail, roman, commons_tail) in enumerate(major_matches):
        pad = f"{int(num_s):02d}"
        expected_slug = f"{pad}-{slug_tail}"
        expected_commons = f"RWS1909 - {pad} {commons_tail}.jpeg"
        entry = cards[idx]
        if (entry.slug, entry.commons_file, entry.roman) != (
            expected_slug,
            expected_commons,
            roman,
        ):
            raise RuntimeError(
                f"Manifest mismatch at major #{idx}: {entry} vs "
                f"({expected_slug}, {expected_commons}, {roman})"
            )


def cache_path_for(commons_file: str) -> Path:
    safe_name = commons_file.replace("/", "_")
    return CACHE_DIR / safe_name


def batch_resolve_commons_urls(commons_files: list[str]) -> dict[str, str]:
    """Query Wikimedia Commons imageinfo API in batches of up to 40 File: titles."""
    resolved: dict[str, str] = {}
    for start in range(0, len(commons_files), 40):
        batch = commons_files[start : start + 40]
        titles = [f"File:{name}" for name in batch]
        params = urllib.parse.urlencode(
            {
                "action": "query",
                "titles": "|".join(titles),
                "prop": "imageinfo",
                "iiprop": "url",
                "iiurlwidth": "560",
                "format": "json",
            }
        )
        url = f"{COMMONS_API}?{params}"
        payload = http_get_bytes(url)
        data = json.loads(payload.decode("utf-8"))

        query = data.get("query", {})
        norm_reverse: dict[str, str] = {}
        for item in query.get("normalized", []):
            norm_reverse[item["to"]] = item["from"]

        for page in query.get("pages", {}).values():
            page_title = page.get("title", "")
            orig_title = norm_reverse.get(page_title, page_title)
            commons_name = (
                orig_title[5:] if orig_title.startswith("File:") else orig_title
            )
            infos = page.get("imageinfo") or []
            if not infos:
                raise RuntimeError(f"Missing imageinfo on Commons for {orig_title}")
            img_url = infos[0].get("thumburl") or infos[0].get("url")
            if not img_url:
                raise RuntimeError(f"Missing URL in imageinfo for {orig_title}")
            resolved[commons_name] = img_url

    missing = [f for f in commons_files if f not in resolved]
    if missing:
        raise RuntimeError(f"Failed to resolve {len(missing)} Commons titles: {missing}")
    return resolved


def http_get_bytes(url: str, retries: int = 4) -> bytes:
    last_err: Exception | None = None
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
            with urllib.request.urlopen(req, timeout=30) as resp:
                return resp.read()
        except urllib.error.HTTPError as err:
            last_err = err
            retry_after = err.headers.get("Retry-After") if err.headers else None
            wait_s = (
                float(retry_after)
                if retry_after and retry_after.isdigit()
                else 1.5 * (2**attempt)
            )
            time.sleep(min(wait_s, 15.0))
        except Exception as err:  # noqa: BLE001
            last_err = err
            time.sleep(1.2 * (2**attempt))
    raise RuntimeError(f"Failed downloading {url} after {retries} attempts: {last_err}")


def ensure_cached_sources(commons_files: Iterable[str]) -> dict[str, Path]:
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    all_files = list(dict.fromkeys(commons_files))
    missing = [
        name
        for name in all_files
        if not cache_path_for(name).exists() or cache_path_for(name).stat().st_size == 0
    ]

    if missing:
        print(f"Resolving {len(missing)} Wikimedia Commons file URLs (batches of <=40)...")
        url_map = batch_resolve_commons_urls(missing)

        def download_one(commons_name: str) -> tuple[str, int]:
            dest = cache_path_for(commons_name)
            raw = http_get_bytes(url_map[commons_name])
            if not raw:
                raise RuntimeError(f"Downloaded empty payload for {commons_name}")
            tmp = dest.with_suffix(dest.suffix + ".tmp")
            tmp.write_bytes(raw)
            tmp.replace(dest)
            return commons_name, len(raw)

        print(f"Downloading {len(missing)} scans into {CACHE_DIR.relative_to(ROOT)}...")
        with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
            futures = [pool.submit(download_one, name) for name in missing]
            for idx, fut in enumerate(concurrent.futures.as_completed(futures), 1):
                _, nbytes = fut.result()
                if idx % 15 == 0 or idx == len(missing):
                    print(f"  cached {idx}/{len(missing)} ({nbytes // 1024} KiB)")
    else:
        print(f"Using 100% local cache in {CACHE_DIR.relative_to(ROOT)} ({len(all_files)} files).")

    return {name: cache_path_for(name) for name in all_files}


def build_channel_luts(
    stops: list[tuple[int, tuple[int, int, int]]],
) -> tuple[list[int], list[int], list[int]]:
    lut_r = [0] * 256
    lut_g = [0] * 256
    lut_b = [0] * 256
    for val in range(256):
        for idx in range(len(stops) - 1):
            x0, c0 = stops[idx]
            x1, c1 = stops[idx + 1]
            if x0 <= val <= x1:
                t = 0.0 if x1 == x0 else (val - x0) / (x1 - x0)
                lut_r[val] = round(c0[0] + (c1[0] - c0[0]) * t)
                lut_g[val] = round(c0[1] + (c1[1] - c0[1]) * t)
                lut_b[val] = round(c0[2] + (c1[2] - c0[2]) * t)
                break
    return lut_r, lut_g, lut_b


ETCH_LUT_R, ETCH_LUT_G, ETCH_LUT_B = build_channel_luts(ETCHING_STOPS)
WATERMARK_LUT_R, WATERMARK_LUT_G, WATERMARK_LUT_B = build_channel_luts(
    BACK_WATERMARK_STOPS
)


def apply_lut(
    gray: Image.Image,
    luts: tuple[list[int], list[int], list[int]],
) -> Image.Image:
    r_lut, g_lut, b_lut = luts
    return Image.merge(
        "RGB",
        (
            gray.point(r_lut),
            gray.point(g_lut),
            gray.point(b_lut),
        ),
    )


def draw_engraved_card_border(img: Image.Image) -> None:
    """
    Draw the crisp engraved plate border onto a 360x620 card:
    - Outer dark margin (0..8px solid obsidian base before hairlines)
    - 1px #d4a838 gold hairline at inset 5px
    - Dark moat at inset 6..7px
    - 1px warm vellum hairline at inset 8px
    - 9px #e2ba52 corner astrolabe ticks
    """
    w, h = img.size
    draw = ImageDraw.Draw(img)

    # Paint clean outer dark margin + moat band (0..8px) so raw scan edges never bleed
    draw.rectangle((0, 0, w - 1, 8), fill=INK_950)
    draw.rectangle((0, h - 9, w - 1, h - 1), fill=INK_950)
    draw.rectangle((0, 0, 8, h - 1), fill=INK_950)
    draw.rectangle((w - 9, 0, w - 1, h - 1), fill=INK_950)

    # 1px #d4a838 gold hairline at inset 5px
    draw.rectangle((5, 5, w - 6, h - 6), outline=GOLD_500, width=1)

    # 1px warm vellum hairline at inset 8px
    draw.rectangle((8, 8, w - 9, h - 9), outline=VELLUM_300, width=1)

    # 9px #e2ba52 corner astrolabe ticks (inset 5px corner brackets + 2px vernier spurs)
    tick_len = 9
    corners = [
        (5, 5, 1, 1),
        (w - 6, 5, -1, 1),
        (5, h - 6, 1, -1),
        (w - 6, h - 6, -1, -1),
    ]
    for cx, cy, dx, dy in corners:
        # 9px horizontal and vertical bright-gold arms along inset 5px
        draw.line((cx, cy, cx + dx * (tick_len - 1), cy), fill=GOLD_400, width=1)
        draw.line((cx, cy, cx, cy + dy * (tick_len - 1)), fill=GOLD_400, width=1)
        # Crisp 2px outward astrolabe vernier notches
        draw.line((cx - dx * 2, cy, cx - dx, cy), fill=GOLD_400, width=1)
        draw.line((cx, cy - dy * 2, cx, cy - dy), fill=GOLD_400, width=1)


def render_tarot_card(src_path: Path, out_path: Path) -> None:
    with Image.open(src_path) as raw:
        rgb = raw.convert("RGB")
        fitted = ImageOps.fit(
            rgb,
            (CARD_W, CARD_H),
            method=Image.Resampling.LANCZOS,
            centering=(0.5, 0.5),
        )

    gray = fitted.convert("L")
    gray = ImageOps.autocontrast(gray, cutoff=1)
    gray = gray.filter(ImageFilter.UnsharpMask(radius=1.1, percent=120, threshold=2))

    gilded = apply_lut(gray, (ETCH_LUT_R, ETCH_LUT_G, ETCH_LUT_B))
    draw_engraved_card_border(gilded)
    gilded.save(out_path, format="WEBP", quality=WEBP_QUALITY, method=6)


def draw_star_polygon(
    draw: ImageDraw.ImageDraw,
    cx: float,
    cy: float,
    points_count: int,
    r_outer: float,
    r_inner: float,
    rotation_deg: float = -90.0,
    fill: tuple[int, ...] | None = None,
    outline: tuple[int, ...] | None = None,
    width: int = 1,
) -> None:
    pts: list[tuple[float, float]] = []
    total = points_count * 2
    for idx in range(total):
        angle = math.radians(rotation_deg + idx * (360.0 / total))
        r = r_outer if idx % 2 == 0 else r_inner
        pts.append((cx + r * math.cos(angle), cy + r * math.sin(angle)))
    if fill is not None:
        draw.polygon(pts, fill=fill)
    if outline is not None:
        draw.line(pts + [pts[0]], fill=outline, width=width, joint="curve")


def draw_regular_polygon(
    draw: ImageDraw.ImageDraw,
    cx: float,
    cy: float,
    sides: int,
    radius: float,
    rotation_deg: float,
    outline: tuple[int, ...],
    width: int,
    fill: tuple[int, ...] | None = None,
) -> None:
    pts = [
        (
            cx + radius * math.cos(math.radians(rotation_deg + i * 360.0 / sides)),
            cy + radius * math.sin(math.radians(rotation_deg + i * 360.0 / sides)),
        )
        for i in range(sides)
    ]
    if fill is not None:
        draw.polygon(pts, fill=fill)
    draw.line(pts + [pts[0]], fill=outline, width=width)


def make_crescent_layer(
    size: tuple[int, int],
    cx: float,
    cy: float,
    radius: float,
    offset_x: float,
    offset_y: float,
    cut_radius: float,
    color: tuple[int, int, int, int],
) -> Image.Image:
    outer_mask = Image.new("L", size, 0)
    d_outer = ImageDraw.Draw(outer_mask)
    d_outer.ellipse(
        (cx - radius, cy - radius, cx + radius, cy + radius),
        fill=255,
    )

    cut_mask = Image.new("L", size, 0)
    d_cut = ImageDraw.Draw(cut_mask)
    d_cut.ellipse(
        (
            cx + offset_x - cut_radius,
            cy + offset_y - cut_radius,
            cx + offset_x + cut_radius,
            cy + offset_y + cut_radius,
        ),
        fill=255,
    )

    crescent_mask = ImageChops.subtract(outer_mask, cut_mask)
    layer = Image.new("RGBA", size, color)
    alpha = layer.getchannel("A")
    layer.putalpha(ImageChops.multiply(alpha, crescent_mask))
    return layer


def render_card_back(roses_src_path: Path, out_path: Path) -> None:
    """
    Generate `public/cards/card-back.webp` (360x620):
    - Obsidian #0b090e base blended with rotationally-symmetric 1909 Roses & Lilies
      engraving at low gold-bronze opacity
    - Supersampled Pillow vector geometry: inner grimoire frame, concentric astrolabe
      circles with degree ticks, 8-pointed alchemical star, 4 lunar phase medallions,
      and crisp outer double plate border with corner ticks.
    """
    with Image.open(roses_src_path) as raw:
        rgb_roses = raw.convert("RGB")
        rw, rh = rgb_roses.size
        # Trim 6% outer scan margin so the repeated botanical tiles have no border seam
        mx, my = int(rw * 0.06), int(rh * 0.06)
        trimmed = rgb_roses.crop((mx, my, rw - mx, rh - my))
        fitted = ImageOps.fit(
            trimmed,
            (CARD_W, CARD_H),
            method=Image.Resampling.LANCZOS,
            centering=(0.5, 0.5),
        )

    # Make the botanical motif vertically & horizontally reversible for upright/reversed draws
    top_half = fitted.crop((0, 0, CARD_W, CARD_H // 2))
    sym = Image.new("RGB", (CARD_W, CARD_H))
    sym.paste(top_half, (0, 0))
    sym.paste(ImageOps.flip(ImageOps.mirror(top_half)), (0, CARD_H // 2))

    gray = ImageOps.autocontrast(sym.convert("L"), cutoff=2)
    gray = gray.filter(ImageFilter.UnsharpMask(radius=1.0, percent=135, threshold=2))
    watermark = apply_lut(
        gray,
        (WATERMARK_LUT_R, WATERMARK_LUT_G, WATERMARK_LUT_B),
    )

    # Radial nocturnal vignette + strict sanctuary mask inside inset 22px
    vig = Image.new("L", (CARD_W, CARD_H), 0)
    vdraw = ImageDraw.Draw(vig)
    vdraw.rectangle((22, 22, CARD_W - 23, CARD_H - 23), fill=200)
    vdraw.ellipse((34, 150, CARD_W - 34, CARD_H - 150), fill=72)
    vig = vig.filter(ImageFilter.GaussianBlur(radius=22))
    sanctuary_clip = Image.new("L", (CARD_W, CARD_H), 0)
    ImageDraw.Draw(sanctuary_clip).rectangle((22, 22, CARD_W - 23, CARD_H - 23), fill=255)
    vig = ImageChops.multiply(vig, sanctuary_clip)
    obsidian_bg = Image.new("RGB", (CARD_W, CARD_H), INK_950)
    base = Image.composite(watermark, obsidian_bg, vig).convert("RGBA")

    # 4x supersampled vector overlay for razor-sharp circles, stars & medallions
    ss = 4
    sw, sh = CARD_W * ss, CARD_H * ss
    scx, scy = sw / 2.0, sh / 2.0
    overlay = Image.new("RGBA", (sw, sh), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)

    gold = (*GOLD_500, 238)
    gold_soft = (*GOLD_500, 132)
    gold_faint = (*GOLD_500, 72)
    gold_bright = (*GOLD_400, 250)
    vellum = (*VELLUM_200, 240)
    vellum_soft = (*VELLUM_200, 150)
    obsidian_fill = (*INK_950, 242)

    # Inner sanctuary plate frame & corner quadrants
    in_pad = 22 * ss
    draw.rectangle((in_pad, in_pad, sw - in_pad, sh - in_pad), outline=gold, width=ss)
    draw.rectangle(
        (in_pad + 4 * ss, in_pad + 4 * ss, sw - in_pad - 4 * ss, sh - in_pad - 4 * ss),
        outline=gold_soft,
        width=max(1, ss - 1),
    )

    arc_r = 24 * ss
    quad_boxes = [
        (in_pad - arc_r, in_pad - arc_r, in_pad + arc_r, in_pad + arc_r, 0, 90),
        (sw - in_pad - arc_r, in_pad - arc_r, sw - in_pad + arc_r, in_pad + arc_r, 90, 180),
        (sw - in_pad - arc_r, sh - in_pad - arc_r, sw - in_pad + arc_r, sh - in_pad + arc_r, 180, 270),
        (in_pad - arc_r, sh - in_pad - arc_r, in_pad + arc_r, sh - in_pad + arc_r, 270, 360),
    ]
    for x0, y0, x1, y1, a0, a1 in quad_boxes:
        draw.arc((x0, y0, x1, y1), start=a0, end=a1, fill=gold, width=ss)

    # Meridian and equatorial hairline axes
    draw.line((scx, 32 * ss, scx, sh - 32 * ss), fill=gold_soft, width=max(1, ss - 1))
    draw.line((32 * ss, scy, sw - 32 * ss, scy), fill=gold_soft, width=max(1, ss - 1))

    # Diagonal celestial cross-hairs
    diag_len = 132 * ss
    for deg in (45, 135, 225, 315):
        rad = math.radians(deg)
        draw.line(
            (
                scx + 28 * ss * math.cos(rad),
                scy + 28 * ss * math.sin(rad),
                scx + diag_len * math.cos(rad),
                scy + diag_len * math.sin(rad),
            ),
            fill=gold_faint,
            width=max(1, ss - 1),
        )

    # Concentric astrolabe rings around center
    for radius_px, col, stroke in [
        (124, gold, ss),
        (115, gold_soft, max(1, ss - 1)),
        (84, vellum_soft, max(1, ss - 1)),
        (78, gold, ss),
    ]:
        r = radius_px * ss
        draw.ellipse((scx - r, scy - r, scx + r, scy + r), outline=col, width=stroke)

    # 72 degree graduations between R=115 and R=124
    for i in range(72):
        deg = i * 5.0
        rad = math.radians(deg)
        r0 = (111 if i % 6 == 0 else (113 if i % 2 == 0 else 116)) * ss
        r1 = (128 if i % 6 == 0 else 124) * ss
        col = gold_bright if i % 6 == 0 else gold_soft
        draw.line(
            (
                scx + r0 * math.cos(rad),
                scy + r0 * math.sin(rad),
                scx + r1 * math.cos(rad),
                scy + r1 * math.sin(rad),
            ),
            fill=col,
            width=ss if i % 6 == 0 else max(1, ss - 1),
        )

    # Dotted orbital ring at R=98
    dot_r_track = 98 * ss
    for i in range(48):
        rad = math.radians(i * (360.0 / 48.0))
        dx = scx + dot_r_track * math.cos(rad)
        dy = scy + dot_r_track * math.sin(rad)
        dr = (1.8 if i % 4 == 0 else 1.1) * ss
        draw.ellipse(
            (dx - dr, dy - dr, dx + dr, dy + dr),
            fill=gold_bright if i % 4 == 0 else gold_soft,
        )

    # Interlocking geometric octagram (two 4-sided squares at 0° and 45°)
    draw_regular_polygon(draw, scx, scy, 4, 73 * ss, 0.0, gold_soft, max(1, ss - 1))
    draw_regular_polygon(draw, scx, scy, 4, 73 * ss, 45.0, gold_soft, max(1, ss - 1))

    # Crisp 8-pointed compass star
    draw_star_polygon(
        draw,
        scx,
        scy,
        points_count=8,
        r_outer=76 * ss,
        r_inner=23 * ss,
        rotation_deg=-90.0,
        fill=obsidian_fill,
        outline=gold_bright,
        width=ss,
    )
    draw_star_polygon(
        draw,
        scx,
        scy,
        points_count=8,
        r_outer=52 * ss,
        r_inner=15 * ss,
        rotation_deg=-67.5,
        fill=None,
        outline=gold,
        width=max(1, ss - 1),
    )

    # Central sanctuary ring & luminous vellum diamond
    core_r = 21 * ss
    draw.ellipse(
        (scx - core_r, scy - core_r, scx + core_r, scy + core_r),
        fill=obsidian_fill,
        outline=gold_bright,
        width=ss,
    )
    draw_regular_polygon(
        draw,
        scx,
        scy,
        sides=4,
        radius=11 * ss,
        rotation_deg=0.0,
        outline=vellum,
        width=ss,
        fill=vellum,
    )
    pin_r = 2.6 * ss
    draw.ellipse((scx - pin_r, scy - pin_r, scx + pin_r, scy + pin_r), fill=obsidian_fill)

    # 4 Lunar phase medallions along the vertical meridian (waxing, full, new, waning)
    medallions = [
        (scx, 76 * ss, "waxing"),
        (scx, 142 * ss, "full"),
        (scx, (CARD_H - 142) * ss, "new"),
        (scx, (CARD_H - 76) * ss, "waning"),
    ]
    med_r = 19 * ss
    moon_r = 11.5 * ss
    for mx, my, phase in medallions:
        draw.ellipse(
            (mx - med_r - 3 * ss, my - med_r - 3 * ss, mx + med_r + 3 * ss, my + med_r + 3 * ss),
            fill=obsidian_fill,
            outline=gold_soft,
            width=max(1, ss - 1),
        )
        draw.ellipse(
            (mx - med_r, my - med_r, mx + med_r, my + med_r),
            fill=obsidian_fill,
            outline=gold_bright,
            width=ss,
        )
        if phase == "full":
            draw.ellipse(
                (mx - moon_r, my - moon_r, mx + moon_r, my + moon_r),
                fill=vellum,
                outline=gold_bright,
                width=max(1, ss - 1),
            )
        elif phase == "new":
            draw.ellipse(
                (mx - moon_r, my - moon_r, mx + moon_r, my + moon_r),
                fill=obsidian_fill,
                outline=gold_bright,
                width=ss,
            )
            inner_rim = moon_r - 3 * ss
            draw.ellipse(
                (mx - inner_rim, my - inner_rim, mx + inner_rim, my + inner_rim),
                outline=vellum_soft,
                width=max(1, ss - 1),
            )
        elif phase == "waxing":
            cres = make_crescent_layer(
                (sw, sh),
                mx,
                my,
                moon_r,
                offset_x=-6.8 * ss,
                offset_y=0.0,
                cut_radius=moon_r * 0.94,
                color=vellum,
            )
            overlay = Image.alpha_composite(overlay, cres)
            draw = ImageDraw.Draw(overlay)
        elif phase == "waning":
            cres = make_crescent_layer(
                (sw, sh),
                mx,
                my,
                moon_r,
                offset_x=6.8 * ss,
                offset_y=0.0,
                cut_radius=moon_r * 0.94,
                color=vellum,
            )
            overlay = Image.alpha_composite(overlay, cres)
            draw = ImageDraw.Draw(overlay)

    # Small corner star-diamonds inside the inner sanctuary corners
    for sx_px in (44, CARD_W - 44):
        for sy_px in (44, CARD_H - 44):
            draw_star_polygon(
                draw,
                sx_px * ss,
                sy_px * ss,
                points_count=4,
                r_outer=6.5 * ss,
                r_inner=2.2 * ss,
                rotation_deg=0.0,
                fill=gold_bright,
            )

    overlay_down = overlay.resize((CARD_W, CARD_H), resample=Image.Resampling.LANCZOS)
    composed = Image.alpha_composite(base, overlay_down).convert("RGB")
    draw_engraved_card_border(composed)
    composed.save(out_path, format="WEBP", quality=WEBP_QUALITY, method=6)


def draw_rotated_ellipse(
    draw: ImageDraw.ImageDraw,
    cx: float,
    cy: float,
    rx: float,
    ry: float,
    angle_deg: float,
    outline: tuple[int, ...],
    width: int,
    steps: int = 180,
) -> None:
    ang = math.radians(angle_deg)
    ca, sa = math.cos(ang), math.sin(ang)
    pts: list[tuple[float, float]] = []
    for i in range(steps):
        t = 2.0 * math.pi * i / steps
        ex = rx * math.cos(t)
        ey = ry * math.sin(t)
        pts.append((cx + ex * ca - ey * sa, cy + ex * sa + ey * ca))
    draw.line(pts + [pts[0]], fill=outline, width=width, joint="curve")


def render_wizard_aurelius(out_path: Path) -> None:
    """
    Generate `public/brand/wizard-aurelius.webp` (480x480):
    Studio-owned generative nocturnal engraving of Aurelius's Celestial Astrolabe
    & All-Seeing Astral Seal (#0b090e obsidian, #d4a838 gold armillary rings,
    radiant 12-ray star, crescent moon, fine dotted degree graduations,
    #f2e9d8 vellum core).
    """
    size = 480
    ss = 4
    sw = size * ss
    sc = sw / 2.0

    canvas = Image.new("RGBA", (sw, sw), (*INK_950, 255))
    draw = ImageDraw.Draw(canvas)

    gold = (*GOLD_500, 240)
    gold_mid = (*GOLD_500, 155)
    gold_faint = (*GOLD_500, 74)
    gold_bright = (*GOLD_400, 255)
    vellum = (*VELLUM_200, 248)
    vellum_soft = (*VELLUM_200, 175)
    obsidian = (*INK_950, 248)
    etch_line = (38, 30, 28, 130)

    # Subtle copperplate concentric hatching inside the astrolabe plate
    for r_px in range(24, 192, 5):
        r = r_px * ss
        draw.ellipse((sc - r, sc - r, sc + r, sc + r), outline=etch_line, width=max(1, ss // 2))

    # Corner spandrel arcs and surveyor cross-hairs
    in_pad = 16 * ss
    sp_r = 44 * ss
    for x0, y0, x1, y1, a0, a1 in [
        (in_pad - sp_r, in_pad - sp_r, in_pad + sp_r, in_pad + sp_r, 0, 90),
        (sw - in_pad - sp_r, in_pad - sp_r, sw - in_pad + sp_r, in_pad + sp_r, 90, 180),
        (sw - in_pad - sp_r, sw - in_pad - sp_r, sw - in_pad + sp_r, sw - in_pad + sp_r, 180, 270),
        (in_pad - sp_r, sw - in_pad - sp_r, in_pad + sp_r, sw - in_pad + sp_r, 270, 360),
    ]:
        draw.arc((x0, y0, x1, y1), start=a0, end=a1, fill=gold_mid, width=ss)

    for cx_p in (42, size - 42):
        for cy_p in (42, size - 42):
            px, py = cx_p * ss, cy_p * ss
            draw.line((px - 7 * ss, py, px + 7 * ss, py), fill=gold_mid, width=max(1, ss - 1))
            draw.line((px, py - 7 * ss, px, py + 7 * ss), fill=gold_mid, width=max(1, ss - 1))
            draw.ellipse((px - 2 * ss, py - 2 * ss, px + 2 * ss, py + 2 * ss), fill=gold_bright)

    # Great Astrolabe outer limb rings
    for r_px, col, w_px in [
        (206, gold, ss + 1),
        (198, gold_mid, max(1, ss - 1)),
        (184, gold, ss),
        (152, gold_faint, max(1, ss - 1)),
    ]:
        r = r_px * ss
        draw.ellipse((sc - r, sc - r, sc + r, sc + r), outline=col, width=w_px)

    # 144 fine degree graduations around the outer limb (every 2.5°)
    for i in range(144):
        deg = i * 2.5
        rad = math.radians(deg)
        is_house = i % 12 == 0   # every 30°
        is_decade = i % 4 == 0   # every 10°
        r0 = (184 if is_house else (188 if is_decade else 192)) * ss
        r1 = 198 * ss
        col = gold_bright if is_house else (gold if is_decade else gold_mid)
        w_line = ss + 1 if is_house else max(1, ss - 1)
        draw.line(
            (
                sc + r0 * math.cos(rad),
                sc + r0 * math.sin(rad),
                sc + r1 * math.cos(rad),
                sc + r1 * math.sin(rad),
            ),
            fill=col,
            width=w_line,
        )
        if is_house:
            # Luminous vellum cusp bead at each of the 12 astrological houses
            bx = sc + 202 * ss * math.cos(rad)
            by = sc + 202 * ss * math.sin(rad)
            br = 2.0 * ss
            draw.ellipse((bx - br, by - br, bx + br, by + br), fill=vellum)

    # Tilted gold Armillary Sphere rings (ecliptic, colures, meridian)
    draw_rotated_ellipse(draw, sc, sc, 182 * ss, 74 * ss, -28.0, gold_mid, ss)
    draw_rotated_ellipse(draw, sc, sc, 182 * ss, 74 * ss, 28.0, gold_mid, ss)
    draw_rotated_ellipse(draw, sc, sc, 102 * ss, 182 * ss, 0.0, gold_mid, max(1, ss - 1))
    draw_rotated_ellipse(draw, sc, sc, 182 * ss, 42 * ss, 0.0, gold_faint, max(1, ss - 1))

    # Cardinal horizon & meridian axes
    draw.line((sc, 24 * ss, sc, sw - 24 * ss), fill=gold_mid, width=max(1, ss - 1))
    draw.line((24 * ss, sc, sw - 24 * ss, sc), fill=gold_mid, width=max(1, ss - 1))

    # Fine dotted degree graduations along concentric orbital tracks
    for track_r_px, count, major_every in [(166, 96, 8), (126, 72, 6)]:
        tr = track_r_px * ss
        for i in range(count):
            rad = math.radians(i * (360.0 / count))
            dx = sc + tr * math.cos(rad)
            dy = sc + tr * math.sin(rad)
            is_maj = i % major_every == 0
            dr = (2.1 if is_maj else 1.15) * ss
            draw.ellipse(
                (dx - dr, dy - dr, dx + dr, dy + dr),
                fill=vellum if is_maj else gold_mid,
            )

    # Interlocking duodecagram / double hexagram geometry behind the 12-ray star
    for rot in (0.0, 30.0, 60.0, 90.0):
        draw_regular_polygon(draw, sc, sc, 3, 122 * ss, rot - 90.0, gold_faint, max(1, ss - 1))

    # Crescent moon poised on the northern meridian arc
    moon_cy = 104 * ss
    moon_bg_r = 25 * ss
    draw.ellipse(
        (sc - moon_bg_r, moon_cy - moon_bg_r, sc + moon_bg_r, moon_cy + moon_bg_r),
        fill=obsidian,
        outline=gold,
        width=ss,
    )
    crescent = make_crescent_layer(
        (sw, sw),
        sc,
        moon_cy,
        radius=17.5 * ss,
        offset_x=0.0,
        offset_y=-8.2 * ss,
        cut_radius=16.2 * ss,
        color=vellum,
    )
    canvas = Image.alpha_composite(canvas, crescent)
    draw = ImageDraw.Draw(canvas)

    # Fine engraved burst rays around the inner seal (36 micro-rays)
    for i in range(36):
        rad = math.radians(i * 10.0 + 5.0)
        r0 = 64 * ss
        r1 = (94 if i % 2 == 0 else 80) * ss
        draw.line(
            (
                sc + r0 * math.cos(rad),
                sc + r0 * math.sin(rad),
                sc + r1 * math.cos(rad),
                sc + r1 * math.sin(rad),
            ),
            fill=gold_mid,
            width=max(1, ss - 1),
        )

    # Radiant 12-ray star (layered cardinal, intercardinal & zodiacal rays)
    draw_star_polygon(
        draw,
        sc,
        sc,
        points_count=12,
        r_outer=148 * ss,
        r_inner=44 * ss,
        rotation_deg=-90.0,
        fill=obsidian,
        outline=gold,
        width=ss,
    )
    draw_star_polygon(
        draw,
        sc,
        sc,
        points_count=4,
        r_outer=178 * ss,
        r_inner=32 * ss,
        rotation_deg=-90.0,
        fill=None,
        outline=gold_bright,
        width=ss + 1,
    )
    draw_star_polygon(
        draw,
        sc,
        sc,
        points_count=4,
        r_outer=156 * ss,
        r_inner=30 * ss,
        rotation_deg=-45.0,
        fill=None,
        outline=gold_bright,
        width=ss,
    )

    # All-Seeing Astral Seal core sanctuary (#f2e9d8 luminous vellum core)
    seal_r = 56 * ss
    draw.ellipse(
        (sc - seal_r, sc - seal_r, sc + seal_r, sc + seal_r),
        fill=obsidian,
        outline=gold_bright,
        width=ss + 1,
    )
    inner_ring = 50 * ss
    draw.ellipse(
        (sc - inner_ring, sc - inner_ring, sc + inner_ring, sc + inner_ring),
        outline=vellum_soft,
        width=max(1, ss - 1),
    )

    # Vesica Piscis / All-Seeing Astral Eye contour
    eye_w = 41 * ss
    eye_h = 21 * ss
    eye_pts_top: list[tuple[float, float]] = []
    eye_pts_bot: list[tuple[float, float]] = []
    for idx in range(61):
        t = (idx / 60.0) * 2.0 - 1.0  # -1..1
        x = sc + t * eye_w
        y_off = eye_h * (1.0 - t * t)
        eye_pts_top.append((x, sc - y_off))
        eye_pts_bot.append((x, sc + y_off))
    vesica_poly = eye_pts_top + list(reversed(eye_pts_bot))
    draw.polygon(vesica_poly, fill=obsidian)
    draw.line(vesica_poly + [vesica_poly[0]], fill=vellum, width=ss + 1, joint="curve")

    # Luminous vellum iris & gold radial ticks
    iris_r = 19.5 * ss
    draw.ellipse(
        (sc - iris_r, sc - iris_r, sc + iris_r, sc + iris_r),
        fill=vellum,
        outline=gold_bright,
        width=ss,
    )
    for i in range(16):
        rad = math.radians(i * 22.5)
        draw.line(
            (
                sc + 11 * ss * math.cos(rad),
                sc + 11 * ss * math.sin(rad),
                sc + 18 * ss * math.cos(rad),
                sc + 18 * ss * math.sin(rad),
            ),
            fill=(*GOLD_800, 210),
            width=max(1, ss - 1),
        )

    # Obsidian pupil with 4-point vellum/gold astral spark
    pupil_r = 9.5 * ss
    draw.ellipse(
        (sc - pupil_r, sc - pupil_r, sc + pupil_r, sc + pupil_r),
        fill=obsidian,
        outline=gold_bright,
        width=max(1, ss - 1),
    )
    draw_star_polygon(
        draw,
        sc,
        sc,
        points_count=4,
        r_outer=7.0 * ss,
        r_inner=2.2 * ss,
        rotation_deg=0.0,
        fill=vellum,
    )

    out = canvas.resize((size, size), resample=Image.Resampling.LANCZOS).convert("RGB")

    # Crisp 1px outer engraved plate border on the 480x480 portrait
    bdraw = ImageDraw.Draw(out)
    bdraw.rectangle((0, 0, size - 1, 9), fill=INK_950)
    bdraw.rectangle((0, size - 10, size - 1, size - 1), fill=INK_950)
    bdraw.rectangle((0, 0, 9, size - 1), fill=INK_950)
    bdraw.rectangle((size - 10, 0, size - 1, size - 1), fill=INK_950)
    bdraw.rectangle((6, 6, size - 7, size - 7), outline=GOLD_500, width=1)
    bdraw.rectangle((9, 9, size - 10, size - 10), outline=VELLUM_300, width=1)
    for cx_b, cy_b, dx, dy in [
        (6, 6, 1, 1),
        (size - 7, 6, -1, 1),
        (6, size - 7, 1, -1),
        (size - 7, size - 7, -1, -1),
    ]:
        bdraw.line((cx_b, cy_b, cx_b + dx * 11, cy_b), fill=GOLD_400, width=1)
        bdraw.line((cx_b, cy_b, cx_b, cy_b + dy * 11), fill=GOLD_400, width=1)
        bdraw.line((cx_b - dx * 2, cy_b, cx_b - dx, cy_b), fill=GOLD_400, width=1)
        bdraw.line((cx_b, cy_b - dy * 2, cx_b, cy_b - dy), fill=GOLD_400, width=1)

    BRAND_OUT_DIR.mkdir(parents=True, exist_ok=True)
    out.save(out_path, format="WEBP", quality=88, method=6)


def main() -> None:
    cards = build_manifest()
    print(f"Verified {len(cards)} Tarot manifest entries against manifest.ts.")

    all_commons = [c.commons_file for c in cards] + [BACK_COMMONS_FILE]
    cached_paths = ensure_cached_sources(all_commons)

    CARDS_OUT_DIR.mkdir(parents=True, exist_ok=True)
    BRAND_OUT_DIR.mkdir(parents=True, exist_ok=True)

    print(f"Rendering {len(cards)} Gilded Nocturnal Etching Tarot cards -> public/cards/*.webp...")
    for idx, entry in enumerate(cards, 1):
        out_file = CARDS_OUT_DIR / f"{entry.slug}.webp"
        render_tarot_card(cached_paths[entry.commons_file], out_file)
        if idx % 20 == 0 or idx == len(cards):
            print(f"  rendered {idx}/{len(cards)} ({entry.slug}.webp)")

    back_out = CARDS_OUT_DIR / "card-back.webp"
    print(f"Rendering {back_out.relative_to(ROOT)}...")
    render_card_back(cached_paths[BACK_COMMONS_FILE], back_out)

    aurelius_out = BRAND_OUT_DIR / "wizard-aurelius.webp"
    print(f"Rendering {aurelius_out.relative_to(ROOT)}...")
    render_wizard_aurelius(aurelius_out)

    total_bytes = sum(p.stat().st_size for p in CARDS_OUT_DIR.glob("*.webp")) + aurelius_out.stat().st_size
    print(
        f"Done: {len(list(CARDS_OUT_DIR.glob('*.webp')))} card WebPs + wizard-aurelius.webp "
        f"({total_bytes / (1024 * 1024):.2f} MiB total)."
    )


if __name__ == "__main__":
    main()
