#!/usr/bin/env python3
"""
Unified 16-bit Nocturnal Amethyst & Gold Pixel-Art Tarot pipeline for Arcanum («Арканум» v5).

Transforms all 78 public-domain December 1909 Rider–Waite–Smith ("Roses & Lilies")
scans cached in `.cache/rws1909/` into cohesive 120×206 (×3 NEAREST -> 360×620)
lossless WebP plates matching the Nano Banana 3 Magician centerpiece:
  - Precision printed-border detection skips flatbed scanner shadows and trims
    ragged 1909 cardboard margins cleanly while preserving the complete original
    illustration, Roman numerals, and 1909 English bottom title plaque
  - Local-contrast pen-line extraction keeps Pamela Colman Smith's 1909 inkwork
    and bottom lettering razor sharp in obsidian `#121017`
  - Hue-coherent 14-tone Amethyst, Gold, Stone & Parchment ramps with restrained
    4×4 ordered Bayer dithering inside smooth gradients (zero cross-hue speckle)
  - Crisp 3px pixel architectural border with Major (Gold + Amethyst) and Minor
    (Parchment + Gold) corner gems
  - Upgraded 180°-symmetric 120×206 pixel astrolabe card back.
"""

from __future__ import annotations

import colorsys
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

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent.parent
CACHE_DIR = ROOT / ".cache" / "rws1909"
CARDS_OUT_DIR = ROOT / "public" / "cards"
MANIFEST_TS_PATH = ROOT / "src" / "content" / "tarot" / "manifest.ts"

USER_AGENT = (
    "DigitalBelarusArcanum/5.0 "
    "(https://github.com/kuzminklk/arcanum; kuzminkdk@gmail.com)"
)
COMMONS_API = "https://commons.wikimedia.org/w/api.php"
BACK_COMMONS_FILE = "Waite\u2013Smith Tarot Roses and Lilies cropped.jpg"

GRID_W = 120
GRID_H = 206
ART_W = 114
ART_H = 200
UPSCALE = 3
CARD_W = GRID_W * UPSCALE  # 360
CARD_H = 620               # 206*3 = 618 + 1px obsidian pad top & bottom

# Unified 14-tone 16-bit Nocturnal Amethyst & Gold palette distilled from magician-nb3.jpg
OBSIDIAN = (18, 16, 23)          # #121017 — ink outlines & deep sanctuary void
VOID_PLUM = (29, 20, 44)         # #1d142c — deep twilight shadow
AMETHYST_DEEP = (56, 34, 84)     # #382254 — dark violet cloaks / night sky
AMETHYST_MID = (94, 56, 141)     # #5e388d — cool skies, water, royal robes
AMETHYST_BRIGHT = (150, 98, 217) # #9662d9 — luminous mist, lavender sky
AMETHYST_MIST = (196, 166, 238)  # #c4a6ee — pale astral highlights

STONE_DARK = (58, 52, 68)        # #3a3444 — stone shadow, dark slate
STONE_MID = (103, 95, 114)       # #675f72 — carved stone, clouds, armor
STONE_LIGHT = (158, 150, 168)    # #9e96a8 — light stone, pale robes

GOLD_SHADOW = (115, 79, 26)      # #734f1a — bronze umber shadow, wood
GOLD_MID = (184, 132, 36)        # #b88424 — burnished amber, earth, lions
GOLD_BRIGHT = (232, 184, 56)     # #e8b838 — alchemical gold, halos, crowns
GOLD_SUN = (255, 217, 102)       # #ffd966 — radiant sun gold, bright sky
PARCHMENT = (236, 229, 208)      # #ece5d0 — warm vellum, linen, title ground

NEUTRAL_RAMP = (VOID_PLUM, STONE_DARK, STONE_MID, STONE_LIGHT, PARCHMENT)
COOL_RAMP = (VOID_PLUM, AMETHYST_DEEP, AMETHYST_MID, AMETHYST_BRIGHT, AMETHYST_MIST)
WARM_RAMP = (GOLD_SHADOW, GOLD_MID, GOLD_BRIGHT, GOLD_SUN, PARCHMENT)

BAYER_4X4 = (
    (0, 8, 2, 10),
    (12, 4, 14, 6),
    (3, 11, 1, 9),
    (15, 7, 13, 5),
)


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
    if not MANIFEST_TS_PATH.exists():
        return
    src = MANIFEST_TS_PATH.read_text(encoding="utf-8")
    major_matches = re.findall(
        r"major\(\s*(\d+),\s*'([^']+)',\s*'([^']+)',\s*'([^']+)'",
        src,
    )
    if len(major_matches) != 22:
        raise RuntimeError(f"Expected 22 major() declarations, found {len(major_matches)}")
    for idx, (num_s, slug_tail, roman, commons_tail) in enumerate(major_matches):
        pad = f"{int(num_s):02d}"
        entry = cards[idx]
        if (entry.slug, entry.commons_file, entry.roman) != (
            f"{pad}-{slug_tail}",
            f"RWS1909 - {pad} {commons_tail}.jpeg",
            roman,
        ):
            raise RuntimeError(f"Manifest mismatch at major #{idx}: {entry}")


def cache_path_for(commons_file: str) -> Path:
    return CACHE_DIR / commons_file.replace("/", "_")


def http_get_bytes(url: str, retries: int = 4) -> bytes:
    last_err: Exception | None = None
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
            with urllib.request.urlopen(req, timeout=30) as resp:
                return resp.read()
        except urllib.error.HTTPError as err:
            last_err = err
            time.sleep(min(15.0, 1.5 * (2**attempt)))
        except Exception as err:  # noqa: BLE001
            last_err = err
            time.sleep(1.2 * (2**attempt))
    raise RuntimeError(f"Failed downloading {url}: {last_err}")


def batch_resolve_commons_urls(commons_files: list[str]) -> dict[str, str]:
    resolved: dict[str, str] = {}
    for start in range(0, len(commons_files), 40):
        batch = commons_files[start : start + 40]
        params = urllib.parse.urlencode(
            {
                "action": "query",
                "titles": "|".join(f"File:{name}" for name in batch),
                "prop": "imageinfo",
                "iiprop": "url",
                "iiurlwidth": "860",
                "format": "json",
            }
        )
        data = json.loads(http_get_bytes(f"{COMMONS_API}?{params}").decode("utf-8"))
        query = data.get("query", {})
        norm_rev = {it["to"]: it["from"] for it in query.get("normalized", [])}
        for page in query.get("pages", {}).values():
            title = norm_rev.get(page.get("title", ""), page.get("title", ""))
            name = title[5:] if title.startswith("File:") else title
            infos = page.get("imageinfo") or []
            if infos:
                resolved[name] = infos[0].get("thumburl") or infos[0].get("url")
    return resolved


def ensure_cached_sources(commons_files: Iterable[str]) -> dict[str, Path]:
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    all_files = list(dict.fromkeys(commons_files))
    missing = [
        name
        for name in all_files
        if not cache_path_for(name).exists() or cache_path_for(name).stat().st_size == 0
    ]
    if missing:
        url_map = batch_resolve_commons_urls(missing)

        def download_one(commons_name: str) -> None:
            dest = cache_path_for(commons_name)
            raw = http_get_bytes(url_map[commons_name])
            tmp = dest.with_suffix(dest.suffix + ".tmp")
            tmp.write_bytes(raw)
            tmp.replace(dest)

        with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
            list(pool.map(download_one, missing))
    else:
        print(f"Using 100% local cache in {CACHE_DIR.relative_to(ROOT)} ({len(all_files)} files).")
    return {name: cache_path_for(name) for name in all_files}


def crop_inside_printed_frame(rgb: Image.Image) -> Image.Image:
    """Locate the true 1909 printed ink border (ignoring outer flatbed scanner shadows)
    and crop cleanly just inside its stroke so all 78 plates share uniform framing
    while preserving Roman numerals and the 1909 English bottom title plaque."""
    g = rgb.convert("L")
    w, h = g.size
    px = g.load()
    ys = range(int(h * 0.18), int(h * 0.78), 3)
    xs = range(int(w * 0.18), int(w * 0.82), 3)

    def col_score(x: int) -> float:
        return sum(1 for y in ys if px[x, y] < 110) / len(ys)

    def row_score(y: int) -> float:
        return sum(1 for x in xs if px[x, y] < 110) / len(xs)

    def pick_border(indices: list[int], scorer, inward: int, max_stroke: int, fallback: int) -> int:
        in_cluster = False
        c_start = 0
        for idx in indices:
            if scorer(idx) > 0.55:
                if not in_cluster:
                    in_cluster = True
                    c_start = idx
            elif in_cluster:
                stroke = min(max_stroke, abs((idx - inward) - c_start) + 2)
                return c_start + inward * stroke
        if in_cluster:
            return c_start + inward * max_stroke
        return fallback

    left = pick_border(list(range(int(w * 0.008), int(w * 0.085))), col_score, +1, 14, int(w * 0.038))
    right = pick_border(list(range(int(w * 0.985), int(w * 0.905), -1)), col_score, -1, 14, int(w * 0.952))
    top = pick_border(list(range(int(h * 0.012), int(h * 0.068))), row_score, +1, 14, int(h * 0.034))
    bottom = pick_border(list(range(int(h * 0.974), int(h * 0.915), -1)), row_score, -1, 14, int(h * 0.946))
    return rgb.crop((left, top, right, bottom))


def quantize_ramp(
    ramp: tuple[tuple[int, int, int], ...],
    t: float,
    bayer_offset: float,
    dither_strength: float,
) -> tuple[int, int, int]:
    clamped = max(0.0, min(0.9999, t))
    pos = clamped * (len(ramp) - 1) + bayer_offset * dither_strength
    idx = max(0, min(len(ramp) - 1, int(round(pos))))
    return ramp[idx]


def map_pixel_to_palette(
    r: int,
    g: int,
    b: int,
    bayer_offset: float,
    in_title_band: bool,
) -> tuple[int, int, int]:
    """Hue-coherent Amethyst & Gold & Stone pixel quantization with subtle ordered dithering."""
    rf, gf, bf = r / 255.0, g / 255.0, b / 255.0
    h, s, _ = colorsys.rgb_to_hsv(rf, gf, bf)
    lum = 0.299 * rf + 0.587 * gf + 0.114 * bf
    hd = h * 360.0

    # Keep the bottom 1909 title strip clean parchment/gold with crisp obsidian letters
    if in_title_band:
        if lum < 0.42:
            return OBSIDIAN
        if lum < 0.56:
            return GOLD_SHADOW
        if lum > 0.76:
            return PARCHMENT
        return GOLD_SUN if s > 0.22 else PARCHMENT

    if lum < 0.18:
        return OBSIDIAN

    dither = 0.24

    # Cool hues (blue/slate skies, water, twilight mountains, dark foliage) -> Royal Amethyst ramp
    # Lower saturation floor (0.075) keeps dusty 1909 blue-grey skies (Hermit, Star) silky amethyst
    # without salt-and-pepper grey-stone boundary noise.
    if 145 <= hd <= 305 and s >= 0.075 and not (s < 0.13 and lum > 0.78):
        t = (lum - 0.16) / 0.78
        return quantize_ramp(COOL_RAMP, t, bayer_offset, dither)

    # Neutral paper, white linen, silver armor, pale clouds -> Stone & Parchment ramp
    if s < 0.17:
        t = (lum - 0.18) / 0.72
        return quantize_ramp(NEUTRAL_RAMP, t, bayer_offset, dither)

    # Crimson / scarlet / rose cloaks -> Royal Amethyst (anchored to Magician cloak)
    if hd >= 312 or hd <= 16:
        t = (lum - 0.15) / 0.75
        return quantize_ramp(COOL_RAMP, t, bayer_offset, dither)

    # Olive / muted greens -> deep stone-amethyst shadows or muted bronze
    if 78 <= hd < 138:
        if lum < 0.56:
            t = (lum - 0.16) / 0.58
            return quantize_ramp(COOL_RAMP, t * 0.65, bayer_offset, 0.20)
        t = (lum - 0.34) / 0.60
        return quantize_ramp(WARM_RAMP, t * 0.72, bayer_offset, 0.20)

    # Warm gold / yellow / ochre / amber / flesh -> Alchemical Gold & Parchment ramp
    # Soften extreme flat yellow saturation slightly so sunlit skies glow without neon harshness
    t = (lum - 0.22) / 0.72
    if lum > 0.78 and s > 0.45:
        # Keep bright yellow skies subtly textured between GOLD_BRIGHT and GOLD_SUN
        return quantize_ramp((GOLD_MID, GOLD_BRIGHT, GOLD_SUN), (lum - 0.66) / 0.28, bayer_offset, 0.24)
    return quantize_ramp(WARM_RAMP, t, bayer_offset, dither)


def draw_pixel_card_frame(grid: Image.Image, is_major: bool) -> None:
    """Crisp 3px architectural pixel border matching the Amethyst & Gold observatory system."""
    d = ImageDraw.Draw(grid)
    outer = GOLD_BRIGHT if is_major else PARCHMENT
    inner_accent = AMETHYST_BRIGHT if is_major else GOLD_MID
    corner = AMETHYST_MIST if is_major else GOLD_SUN

    # Outer obsidian edge (0), primary gold/parchment hairline (1), obsidian inner moat (2)
    d.rectangle((1, 1, GRID_W - 2, GRID_H - 2), outline=outer, width=1)
    d.rectangle((2, 2, GRID_W - 3, GRID_H - 3), outline=OBSIDIAN, width=1)

    # Subtle 1px mid-edge observatory ticks on outer frame
    mx, my = GRID_W // 2, GRID_H // 2
    for px_c, py_c in ((mx - 1, 1), (mx, 1), (mx - 1, GRID_H - 2), (mx, GRID_H - 2)):
        d.point((px_c, py_c), fill=inner_accent)
    for px_c, py_c in ((1, my - 1), (1, my), (GRID_W - 2, my - 1), (GRID_W - 2, my)):
        d.point((px_c, py_c), fill=inner_accent)

    # Crisp 2×2 corner gems
    for cx, cy in ((0, 0), (GRID_W - 2, 0), (0, GRID_H - 2), (GRID_W - 2, GRID_H - 2)):
        d.rectangle((cx, cy, cx + 1, cy + 1), fill=corner)
        d.point((cx + (1 if cx == 0 else 0), cy + (1 if cy == 0 else 0)), fill=outer)


def render_pixel_tarot_card(src_path: Path, out_path: Path, suit: str) -> None:
    """Render a 1909 RWS plate as crisp 120×206 (×3) 16-bit Amethyst & Gold pixel art."""
    with Image.open(src_path) as raw:
        rgb = raw.convert("RGB")
        cropped = crop_inside_printed_frame(rgb)

    # Separate smooth chroma from sharp 1909 pen-ink luminance so paper grain never
    # causes salt-and-pepper hue chatter while faces, linework, and titles stay crisp.
    chroma_src = cropped.filter(ImageFilter.GaussianBlur(radius=2.4))
    color_boosted = ImageEnhance.Color(chroma_src).enhance(1.26)
    color_boosted = ImageEnhance.Contrast(color_boosted).enhance(1.08)

    # Downsample chroma to 114×200 logical pixels via LANCZOS
    small_rgb = color_boosted.resize((ART_W, ART_H), Image.Resampling.LANCZOS)

    # Dedicated pen-ink extraction from subtly sharpened grayscale so 1909 linework & titles stay crisp
    gray_full = ImageOps.autocontrast(cropped.convert("L"), cutoff=1)
    gray_sharp = gray_full.filter(ImageFilter.UnsharpMask(radius=1.4, percent=135, threshold=3))
    small_gray = gray_sharp.resize((ART_W, ART_H), Image.Resampling.LANCZOS)
    local_bg = small_gray.filter(ImageFilter.BoxBlur(2))

    spx = small_rgb.load()
    gpx = small_gray.load()
    bpx = local_bg.load()

    art = Image.new("RGB", (ART_W, ART_H))
    dpx = art.load()

    # Bottom title band starts around 91% height of the cropped printed interior
    title_y = int(ART_H * 0.905)

    for y in range(ART_H):
        brow = BAYER_4X4[y & 3]
        in_title = y >= title_y
        for x in range(ART_W):
            gv = gpx[x, y]
            lv = bpx[x, y]
            # Preserve dark 1909 pen outlines and crisp title typography
            if gv < 62 or (in_title and gv < 118 and (lv - gv) > 16) or (not in_title and gv < 105 and (lv - gv) > 34):
                dpx[x, y] = OBSIDIAN
            else:
                bayer_offset = (brow[x & 3] / 15.0) - 0.5
                dpx[x, y] = map_pixel_to_palette(*spx[x, y], bayer_offset, in_title)

    grid = Image.new("RGB", (GRID_W, GRID_H), OBSIDIAN)
    grid.paste(art, (3, 3))
    draw_pixel_card_frame(grid, is_major=(suit == "major"))

    big = grid.resize((GRID_W * UPSCALE, GRID_H * UPSCALE), Image.Resampling.NEAREST)
    canvas = Image.new("RGB", (CARD_W, CARD_H), OBSIDIAN)
    canvas.paste(big, (0, 1))
    canvas.save(out_path, format="WEBP", lossless=True, method=6)


def draw_pixel_diamond(
    draw: ImageDraw.ImageDraw, cx: int, cy: int, r: int, fill: tuple[int, int, int]
) -> None:
    for dy in range(-r, r + 1):
        span = r - abs(dy)
        draw.line((cx - span, cy + dy, cx + span, cy + dy), fill=fill)


def render_pixel_card_back(roses_src_path: Path, out_path: Path) -> None:
    """Reversible 180°-symmetric 120×206 (×3) 16-bit Amethyst & Gold astrolabe card back."""
    with Image.open(roses_src_path) as raw:
        rgb = raw.convert("RGB")
        rw, rh = rgb.size
        mx, my = int(rw * 0.06), int(rh * 0.06)
        fitted = ImageOps.fit(
            rgb.crop((mx, my, rw - mx, rh - my)),
            (GRID_W, GRID_H),
            Image.Resampling.LANCZOS,
        )

    top_half = fitted.crop((0, 0, GRID_W, GRID_H // 2))
    sym = Image.new("RGB", (GRID_W, GRID_H))
    sym.paste(top_half, (0, 0))
    sym.paste(ImageOps.flip(ImageOps.mirror(top_half)), (0, GRID_H // 2))

    # Recessed nocturnal obsidian-plum botanical dither
    wm_ramp = (OBSIDIAN, (24, 18, 36), VOID_PLUM, AMETHYST_DEEP)
    gray = ImageOps.autocontrast(sym.convert("L"), cutoff=2)
    gpx = gray.load()
    grid = Image.new("RGB", (GRID_W, GRID_H), OBSIDIAN)
    dpx = grid.load()
    for y in range(GRID_H):
        brow = BAYER_4X4[y & 3]
        for x in range(GRID_W):
            if 8 <= x < GRID_W - 8 and 8 <= y < GRID_H - 8:
                v = gpx[x, y] / 255.0
                idx = min(3, int(v * 2.6 + (1 if ((v * 2.6) % 1) > (brow[x & 3] + 0.5) / 16.0 else 0)))
                dpx[x, y] = wm_ramp[idx]

    draw = ImageDraw.Draw(grid)
    cx, cy = GRID_W // 2, GRID_H // 2

    # Architectural sanctuary double inner border
    draw.rectangle((6, 6, GRID_W - 7, GRID_H - 7), outline=GOLD_MID)
    draw.rectangle((8, 8, GRID_W - 9, GRID_H - 9), outline=AMETHYST_DEEP)
    draw.rectangle((10, 10, GRID_W - 11, GRID_H - 11), outline=VOID_PLUM)

    # Subtle meridian & diagonal observatory sightlines
    draw.line((cx, 12, cx, GRID_H - 13), fill=AMETHYST_DEEP)
    draw.line((12, cy, GRID_W - 13, cy), fill=AMETHYST_DEEP)

    # Concentric Gold & Amethyst orbital astrolabe rings
    for r, col in (
        (42, GOLD_BRIGHT),
        (39, AMETHYST_MID),
        (35, GOLD_SHADOW),
        (29, PARCHMENT),
        (23, AMETHYST_DEEP),
    ):
        draw.ellipse((cx - r, cy - r, cx + r, cy + r), outline=col)

    # 24 zodiacal graduation ticks around the outer orbital limb
    for i in range(24):
        ang = math.radians(i * 15.0)
        col = PARCHMENT if i % 6 == 0 else (GOLD_SUN if i % 2 == 0 else AMETHYST_BRIGHT)
        draw.point(
            (round(cx + 32 * math.cos(ang)), round(cy + 32 * math.sin(ang))),
            fill=col,
        )

    # Radiant 8-point pixel compass star
    for k in range(-26, 27):
        draw.point((cx + k, cy), fill=GOLD_SUN)
        draw.point((cx, cy + k), fill=GOLD_SUN)
        if abs(k) <= 14:
            draw.point((cx + k, cy - 1), fill=GOLD_MID)
            draw.point((cx + k, cy + 1), fill=GOLD_MID)
            draw.point((cx - 1, cy + k), fill=GOLD_MID)
            draw.point((cx + 1, cy + k), fill=GOLD_MID)
    for k in range(-17, 18):
        draw.point((cx + k, cy + k), fill=AMETHYST_BRIGHT)
        draw.point((cx + k, cy - k), fill=AMETHYST_BRIGHT)

    # Central jewel medallion
    draw.ellipse((cx - 10, cy - 10, cx + 10, cy + 10), fill=OBSIDIAN, outline=GOLD_SUN)
    draw.ellipse((cx - 8, cy - 8, cx + 8, cy + 8), outline=AMETHYST_MID)
    draw_pixel_diamond(draw, cx, cy, 5, AMETHYST_BRIGHT)
    draw_pixel_diamond(draw, cx, cy, 2, PARCHMENT)

    # 180°-symmetric top & bottom lunar medallions
    for my in (28, GRID_H - 28):
        draw.ellipse((cx - 9, my - 9, cx + 9, my + 9), fill=OBSIDIAN, outline=GOLD_BRIGHT)
        draw_pixel_diamond(draw, cx, my, 5, AMETHYST_MID)
        draw_pixel_diamond(draw, cx, my, 3, AMETHYST_MIST)
        draw_pixel_diamond(draw, cx, my, 1, PARCHMENT)
    for my in (48, GRID_H - 48):
        draw.ellipse((cx - 5, my - 5, cx + 5, my + 5), fill=OBSIDIAN, outline=PARCHMENT)
        draw_pixel_diamond(draw, cx, my, 2, GOLD_SUN)

    # Four corner constellation diamonds
    for sx, sy in ((17, 17), (GRID_W - 18, 17), (17, GRID_H - 18), (GRID_W - 18, GRID_H - 18)):
        draw_pixel_diamond(draw, sx, sy, 3, GOLD_BRIGHT)
        draw.point((sx, sy), fill=PARCHMENT)

    draw_pixel_card_frame(grid, is_major=True)

    big = grid.resize((GRID_W * UPSCALE, GRID_H * UPSCALE), Image.Resampling.NEAREST)
    canvas = Image.new("RGB", (CARD_W, CARD_H), OBSIDIAN)
    canvas.paste(big, (0, 1))
    canvas.save(out_path, format="WEBP", lossless=True, method=6)


def main() -> None:
    CARDS_OUT_DIR.mkdir(parents=True, exist_ok=True)
    manifest = build_manifest()
    source_map = ensure_cached_sources([e.commons_file for e in manifest] + [BACK_COMMONS_FILE])

    t0 = time.monotonic()
    total_kb = 0.0
    for idx, entry in enumerate(manifest, 1):
        out = CARDS_OUT_DIR / f"{entry.slug}.webp"
        render_pixel_tarot_card(source_map[entry.commons_file], out, entry.suit)
        total_kb += out.stat().st_size / 1024.0
        if idx % 20 == 0 or idx == len(manifest):
            print(f"  rendered {idx}/{len(manifest)} 120×206 16-bit plates ({total_kb / 1024:.2f} MiB)")

    back_out = CARDS_OUT_DIR / "card-back.webp"
    render_pixel_card_back(source_map[BACK_COMMONS_FILE], back_out)
    total_kb += back_out.stat().st_size / 1024.0
    print(
        f"✔ Done: 79 crisp 120×206 16-bit Amethyst & Gold WebP plates ({total_kb / 1024:.2f} MiB) "
        f"in {time.monotonic() - t0:.1f}s."
    )


if __name__ == "__main__":
    main()
