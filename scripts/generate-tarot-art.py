#!/usr/bin/env python3
"""
Unified 16-bit Amethyst & Gold Pixel-Art Tarot pipeline for Arcanum («Арканум» v4).

Transforms all 78 public-domain December 1909 Rider–Waite–Smith ("Roses & Lilies")
scans cached in `.cache/rws1909/` into ONE cohesive, noise-free pixel-art system
matching the cropped Nano Banana 3 Magician plate:
  - Auto-crops uneven 1909 cream cardboard margins & crooked outer ink lines
  - Median denoising removes paper grain & halftone speckles BEFORE quantization
  - Hue-aware color mapping preserves authentic cool/warm separation strictly inside
    our unified Obsidian + Stone + Parchment + Gold + Amethyst 11-tone palette
  - Strong ink-outline preservation on a chunky `90x154` grid (`84x148` inner art
    framed inside an `OBSIDIAN` + `GOLD`/`PARCHMENT` border so titles NEVER clip)
  - Upscaled x4 NEAREST -> `360x616`, padded 2px top/bottom -> `360x620` lossless WebP
  - Reversible 180-deg symmetric pixel-art astrolabe card back in Gold & Amethyst.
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
    "DigitalBelarusArcanum/4.0 "
    "(https://github.com/kuzminklk/arcanum; kuzminkdk@gmail.com)"
)
COMMONS_API = "https://commons.wikimedia.org/w/api.php"
BACK_COMMONS_FILE = "Waite\u2013Smith Tarot Roses and Lilies cropped.jpg"

GRID_W = 90
GRID_H = 154
ART_W = 84
ART_H = 148
UPSCALE = 4
CARD_W = GRID_W * UPSCALE  # 360
CARD_H = 620               # 154*4 = 616 + 2px obsidian top/bottom pad

# Unified 16-bit Amethyst & Gold palette distilled from magician-nb3.jpg
OBSIDIAN = (18, 16, 23)        # #121017 - ink outlines & deep void
NIGHT_PLUM = (32, 22, 50)      # #201632 - deep night sky / shadow
AMETHYST_DARK = (58, 36, 86)   # #3a2456 - deep violet shadow / robes
AMETHYST_MID = (96, 56, 142)   # #60388e - cool sky / water / cloaks
AMETHYST_LIGHT = (154, 110, 212)  # #9a6ed4 - light sky / mist / lavender
STONE_DARK = (62, 56, 70)      # #3e3846 - stone shadow / neutral dark
STONE_MID = (112, 104, 120)    # #706878 - stone / armor / neutral mid
GOLD_DARK = (132, 96, 30)      # #84601e - warm shadow / wood / bronze
GOLD_MID = (204, 156, 48)      # #cc9c30 - amber / lion / ochre / wands
GOLD_BRIGHT = (244, 204, 78)   # #f4cc4e - sun / halos / bright yellow sky
PARCHMENT = (233, 226, 204)    # #e9e2cc - cream highlights / white linen / text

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
                "iiurlwidth": "560",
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


def safe_crop_outer_card(rgb: Image.Image) -> Image.Image:
    """Trim ONLY the outer cardboard scan margin outside the printed black border,
    never clipping the Roman numeral or bottom card title."""
    w, h = rgb.size
    px = rgb.convert("L").load()

    def col_dark(x: int) -> float:
        ys = range(int(h * 0.15), int(h * 0.85), 4)
        return sum(1 for y in ys if px[x, y] < 110) / max(1, len(ys))

    def row_dark(y: int) -> float:
        xs = range(int(w * 0.15), int(w * 0.85), 4)
        return sum(1 for x in xs if px[x, y] < 110) / max(1, len(xs))

    left = int(w * 0.025)
    for x in range(int(w * 0.005), int(w * 0.07)):
        if col_dark(x) > 0.45:
            left = x + max(2, int(w * 0.004))
            break

    right = int(w * 0.975)
    for x in range(int(w * 0.995), int(w * 0.93), -1):
        if col_dark(x) > 0.45:
            right = x - max(2, int(w * 0.004))
            break

    top = int(h * 0.018)
    for y in range(int(h * 0.005), int(h * 0.05)):
        if row_dark(y) > 0.45:
            top = y + max(2, int(h * 0.003))
            break

    bottom = int(h * 0.972)
    for y in range(int(h * 0.995), int(h * 0.94), -1):
        if row_dark(y) > 0.45:
            bottom = y - max(2, int(h * 0.003))
            break

    return rgb.crop((left, top, right, bottom))


def map_pixel_to_amethyst_gold(r: int, g: int, b: int) -> tuple[int, int, int]:
    """Map denoised 1909 RWS color pixel into clean 16-bit Amethyst & Gold blocks."""
    rf, gf, bf = r / 255.0, g / 255.0, b / 255.0
    h, s, _ = colorsys.rgb_to_hsv(rf, gf, bf)
    lum = 0.299 * rf + 0.587 * gf + 0.114 * bf
    hd = h * 360.0

    if lum < 0.24:
        return OBSIDIAN
    if lum < 0.31:
        return NIGHT_PLUM

    # Paper-white / neutral cream / stone armor
    if s < 0.18:
        if lum > 0.80:
            return PARCHMENT
        if lum > 0.60:
            return STONE_MID
        if lum > 0.42:
            return STONE_DARK
        return NIGHT_PLUM

    # Cool hues (blue skies, water, clouds, mountains, dark greens) -> Amethyst
    if 135 <= hd <= 300:
        if lum > 0.72:
            return AMETHYST_LIGHT
        if lum > 0.48:
            return AMETHYST_MID
        if lum > 0.32:
            return AMETHYST_DARK
        return NIGHT_PLUM

    # Crimson/red cloaks & roses -> Royal/Deep Amethyst (matching Magician robe)
    if hd >= 310 or hd <= 18:
        if lum > 0.68:
            return AMETHYST_LIGHT
        if lum > 0.45:
            return AMETHYST_MID
        return AMETHYST_DARK

    # Olive/sage ground -> muted stone / deep amethyst contrast
    if 75 <= hd < 135:
        if lum > 0.68:
            return GOLD_MID
        if lum > 0.44:
            return STONE_MID if s < 0.40 else AMETHYST_DARK
        return AMETHYST_DARK

    # Warm gold/yellow skies, halos, lions, wands (flatten bright band so skies stay silky)
    if lum > 0.86 and s < 0.32:
        return PARCHMENT
    if lum > 0.70:
        return GOLD_MID if s > 0.48 and lum < 0.82 else GOLD_BRIGHT
    if lum > 0.50:
        return GOLD_MID
    return GOLD_DARK


def draw_pixel_card_frame(grid: Image.Image, is_major: bool) -> None:
    """Crisp stepped double border around the padded inner sanctuary."""
    d = ImageDraw.Draw(grid)
    outer = GOLD_BRIGHT if is_major else PARCHMENT
    corner = AMETHYST_LIGHT if is_major else GOLD_BRIGHT
    d.rectangle((1, 1, GRID_W - 2, GRID_H - 2), outline=outer, width=1)
    d.rectangle((2, 2, GRID_W - 3, GRID_H - 3), outline=OBSIDIAN, width=1)
    for cx, cy in ((0, 0), (GRID_W - 2, 0), (0, GRID_H - 2), (GRID_W - 2, GRID_H - 2)):
        d.rectangle((cx, cy, cx + 1, cy + 1), fill=corner)


def render_pixel_tarot_card(src_path: Path, out_path: Path, suit: str) -> None:
    """Render a 1909 RWS plate as crisp, noise-free 16-bit Amethyst & Gold pixel art."""
    with Image.open(src_path) as raw:
        rgb = raw.convert("RGB")
        cropped = safe_crop_outer_card(rgb)

    # Denoise paper grain & halftone dots BEFORE downsampling to the 84x148 pixel grid
    smooth = cropped.filter(ImageFilter.MedianFilter(size=5))
    gray_hi = ImageOps.autocontrast(smooth.convert("L"), cutoff=1)

    small_rgb = ImageEnhance.Color(
        ImageOps.fit(smooth, (ART_W, ART_H), method=Image.Resampling.LANCZOS)
    ).enhance(1.35)
    small_ink = ImageOps.fit(gray_hi, (ART_W, ART_H), method=Image.Resampling.BOX)

    spx = small_rgb.load()
    ipx = small_ink.load()
    art = Image.new("RGB", (ART_W, ART_H))
    dpx = art.load()

    for y in range(ART_H):
        for x in range(ART_W):
            if ipx[x, y] < 74:
                dpx[x, y] = OBSIDIAN
            else:
                dpx[x, y] = map_pixel_to_amethyst_gold(*spx[x, y])

    grid = Image.new("RGB", (GRID_W, GRID_H), OBSIDIAN)
    grid.paste(art, (3, 3))
    draw_pixel_card_frame(grid, is_major=(suit == "major"))

    big = grid.resize((GRID_W * UPSCALE, GRID_H * UPSCALE), Image.Resampling.NEAREST)
    canvas = Image.new("RGB", (CARD_W, CARD_H), OBSIDIAN)
    canvas.paste(big, (0, 2))
    canvas.save(out_path, format="WEBP", lossless=True, method=6)


def draw_pixel_diamond(
    draw: ImageDraw.ImageDraw, cx: int, cy: int, r: int, fill: tuple[int, int, int]
) -> None:
    for dy in range(-r, r + 1):
        span = r - abs(dy)
        draw.line((cx - span, cy + dy, cx + span, cy + dy), fill=fill)


def render_pixel_card_back(roses_src_path: Path, out_path: Path) -> None:
    """Reversible 180-deg symmetric 16-bit pixel-art Amethyst & Gold astrolabe card back."""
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

    # Crisp obsidian -> plum -> deep amethyst pixel texture
    wm_ramp = [OBSIDIAN, (26, 20, 40), NIGHT_PLUM, AMETHYST_DARK]
    gray = ImageOps.autocontrast(sym.convert("L"), cutoff=2)
    gpx = gray.load()
    grid = Image.new("RGB", (GRID_W, GRID_H), OBSIDIAN)
    dpx = grid.load()
    for y in range(GRID_H):
        brow = BAYER_4X4[y & 3]
        for x in range(GRID_W):
            if 7 <= x < GRID_W - 7 and 7 <= y < GRID_H - 7:
                v = gpx[x, y] / 255.0
                idx = min(3, int(v * 3.0 + (1 if (v * 3.0 % 1) > (brow[x & 3] + 0.5) / 16.0 else 0)))
                dpx[x, y] = wm_ramp[idx]

    draw = ImageDraw.Draw(grid)
    cx, cy = GRID_W // 2, GRID_H // 2

    draw.rectangle((6, 6, GRID_W - 7, GRID_H - 7), outline=GOLD_MID)
    draw.rectangle((8, 8, GRID_W - 9, GRID_H - 9), outline=AMETHYST_DARK)

    # Meridian crosshairs
    draw.line((cx, 10, cx, GRID_H - 11), fill=AMETHYST_DARK)
    draw.line((10, cy, GRID_W - 11, cy), fill=AMETHYST_DARK)

    # Concentric Gold & Amethyst orbital rings
    for r, col in ((32, GOLD_BRIGHT), (29, AMETHYST_LIGHT), (22, PARCHMENT), (17, AMETHYST_DARK)):
        draw.ellipse((cx - r, cy - r, cx + r, cy + r), outline=col)

    for i in range(12):
        ang = math.radians(i * 30.0)
        draw.point(
            (round(cx + 25 * math.cos(ang)), round(cy + 25 * math.sin(ang))),
            fill=PARCHMENT if i % 3 == 0 else GOLD_BRIGHT,
        )

    # Central 8-point pixel star
    for k in range(-19, 20):
        draw.point((cx + k, cy), fill=GOLD_BRIGHT)
        draw.point((cx, cy + k), fill=GOLD_BRIGHT)
    for k in range(-12, 13):
        draw.point((cx + k, cy + k), fill=AMETHYST_LIGHT)
        draw.point((cx + k, cy - k), fill=AMETHYST_LIGHT)
    draw.ellipse((cx - 7, cy - 7, cx + 7, cy + 7), fill=OBSIDIAN, outline=GOLD_BRIGHT)
    draw_pixel_diamond(draw, cx, cy, 4, AMETHYST_LIGHT)
    draw_pixel_diamond(draw, cx, cy, 1, PARCHMENT)

    # Symmetric top & bottom lunar stars
    for my in (22, GRID_H - 22):
        draw.ellipse((cx - 6, my - 6, cx + 6, my + 6), fill=OBSIDIAN, outline=GOLD_BRIGHT)
        draw_pixel_diamond(draw, cx, my, 3, AMETHYST_LIGHT)
        draw_pixel_diamond(draw, cx, my, 1, PARCHMENT)
    for my in (38, GRID_H - 38):
        draw.ellipse((cx - 4, my - 4, cx + 4, my + 4), fill=OBSIDIAN, outline=PARCHMENT)
        draw.ellipse((cx - 1, my - 1, cx + 1, my + 1), fill=GOLD_BRIGHT)

    for sx, sy in ((13, 13), (GRID_W - 14, 13), (13, GRID_H - 14), (GRID_W - 14, GRID_H - 14)):
        draw_pixel_diamond(draw, sx, sy, 2, GOLD_BRIGHT)

    draw_pixel_card_frame(grid, is_major=True)

    big = grid.resize((GRID_W * UPSCALE, GRID_H * UPSCALE), Image.Resampling.NEAREST)
    canvas = Image.new("RGB", (CARD_W, CARD_H), OBSIDIAN)
    canvas.paste(big, (0, 2))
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
            print(f"  rendered {idx}/{len(manifest)} 16-bit plates ({total_kb / 1024:.2f} MiB)")

    back_out = CARDS_OUT_DIR / "card-back.webp"
    render_pixel_card_back(source_map[BACK_COMMONS_FILE], back_out)
    total_kb += back_out.stat().st_size / 1024.0
    print(
        f"✔ Done: 79 crisp 16-bit Amethyst & Gold WebP plates ({total_kb / 1024:.2f} MiB) "
        f"in {time.monotonic() - t0:.1f}s."
    )


if __name__ == "__main__":
    main()
