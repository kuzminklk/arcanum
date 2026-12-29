#!/usr/bin/env python3
"""
Unified Amethyst & Gold Pixel-Art Tarot pipeline for Arcanum («Арканум» v3).

Transforms all 78 public-domain December 1909 Rider–Waite–Smith ("Roses & Lilies")
scans cached in `.cache/rws1909/` into ONE cohesive visual system inspired by the
uploaded Nano Banana 3 "The Magician" plate:
  - 4x4 Bayer ordered dithering on a `120x206` logical grid (upscaled x3 NEAREST -> `360x620`)
  - Strictly TWO chromatic accents (Alchemical Gold + Mystic Amethyst) over Obsidian & Parchment:
      0: #121017  Obsidian Night (deep ink lines & shadow)
      1: #4e326e  Deep Amethyst (mid-shadow violet stone & robe tone)
      2: #c9a13b  Alchemical Gold (warm midtones & gilded detail)
      3: #e9e2cc  Archival Parchment (luminous highlights & paper)
  - Crisp pixel double-border with stepped parchment/gold corner notches (matching The Magician!)
  - Reversible 180-deg symmetric pixel-art astrolabe card back in Gold & Amethyst.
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

from PIL import Image, ImageDraw, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent.parent
CACHE_DIR = ROOT / ".cache" / "rws1909"
CARDS_OUT_DIR = ROOT / "public" / "cards"
MANIFEST_TS_PATH = ROOT / "src" / "content" / "tarot" / "manifest.ts"

USER_AGENT = (
    "DigitalBelarusArcanum/3.0 "
    "(https://github.com/kuzminklk/arcanum; kuzminkdk@gmail.com)"
)
COMMONS_API = "https://commons.wikimedia.org/w/api.php"
BACK_COMMONS_FILE = "Waite\u2013Smith Tarot Roses and Lilies cropped.jpg"

GRID_W = 120
GRID_H = 206
UPSCALE = 3
CARD_W = GRID_W * UPSCALE  # 360
CARD_H = 620               # 206*3 = 618 + 1px obsidian top/bottom pad

BAYER_4X4 = (
    (0, 8, 2, 10),
    (12, 4, 14, 6),
    (3, 11, 1, 9),
    (15, 7, 13, 5),
)

# Unified Amethyst & Gold Observatory palette (from uploaded Nano Banana 3 The Magician)
OBSIDIAN = (18, 16, 23)     # #121017
AMETHYST_DEEP = (78, 50, 110)  # #4e326e
AMETHYST = (155, 99, 232)   # #9b63e8
GOLD = (240, 196, 62)       # #f0c43e
GOLD_MID = (201, 161, 59)   # #c9a13b
PARCHMENT = (233, 226, 204) # #e9e2cc
STONE = (88, 82, 92)        # #58525c

UNIFIED_RAMP: list[tuple[int, int, int]] = [
    OBSIDIAN,
    AMETHYST_DEEP,
    GOLD_MID,
    PARCHMENT,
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


def draw_pixel_card_frame(grid_img: Image.Image, is_major: bool) -> None:
    """Cohesive Obsidian + Parchment + Gold/Amethyst stepped frame echoing The Magician."""
    draw = ImageDraw.Draw(grid_img)
    draw.rectangle((0, 0, GRID_W - 1, 3), fill=OBSIDIAN)
    draw.rectangle((0, GRID_H - 4, GRID_W - 1, GRID_H - 1), fill=OBSIDIAN)
    draw.rectangle((0, 0, 3, GRID_H - 1), fill=OBSIDIAN)
    draw.rectangle((GRID_W - 4, 0, GRID_W - 1, GRID_H - 1), fill=OBSIDIAN)

    # Outer parchment/gold rule + inner stone rule
    outer = GOLD if is_major else PARCHMENT
    corner = AMETHYST if is_major else GOLD
    draw.rectangle((2, 2, GRID_W - 3, GRID_H - 3), outline=outer)
    draw.rectangle((4, 4, GRID_W - 5, GRID_H - 5), outline=STONE)

    # Stepped corner diamond pixels (Gold for Minor, Amethyst for Major)
    for cx, cy in ((1, 1), (GRID_W - 3, 1), (1, GRID_H - 3), (GRID_W - 3, GRID_H - 3)):
        draw.rectangle((cx, cy, cx + 1, cy + 1), fill=corner)


def render_pixel_tarot_card(src_path: Path, out_path: Path, suit: str) -> None:
    """Render a 1909 RWS plate in ONE cohesive Amethyst & Gold Bayer pixel-art system."""
    with Image.open(src_path) as raw:
        rgb = raw.convert("RGB")
        fitted = ImageOps.fit(
            rgb,
            (GRID_W, GRID_H),
            method=Image.Resampling.LANCZOS,
            centering=(0.5, 0.5),
        )

    gray = ImageOps.autocontrast(fitted.convert("L"), cutoff=1)
    gray = gray.point(lambda v: max(0, min(255, round((v - 14) / 228.0 * 255))))
    gray = gray.filter(ImageFilter.UnsharpMask(radius=0.8, percent=140, threshold=2))

    px = gray.load()
    grid_img = Image.new("RGB", (GRID_W, GRID_H))
    dst = grid_img.load()

    for y in range(GRID_H):
        brow = BAYER_4X4[y & 3]
        for x in range(GRID_W):
            v = (px[x, y] / 255.0) ** 1.15
            scaled = v * 3.0
            base_idx = int(scaled)
            if base_idx >= 3:
                dst[x, y] = UNIFIED_RAMP[3]
            else:
                frac = scaled - base_idx
                thr = (brow[x & 3] + 0.5) / 16.0
                idx = base_idx + (1 if frac > thr * 0.82 + 0.09 else 0)
                dst[x, y] = UNIFIED_RAMP[min(3, idx)]

    draw_pixel_card_frame(grid_img, is_major=(suit == "major"))

    big = grid_img.resize((GRID_W * UPSCALE, GRID_H * UPSCALE), Image.Resampling.NEAREST)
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
    """Reversible 180-deg symmetric pixel-art Amethyst & Gold infinity-star card back."""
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

    # Subtle obsidian -> deep plum botanical pixel texture
    wm_ramp = [(18, 16, 23), (28, 22, 40), (46, 33, 66), (68, 46, 98)]
    gray = ImageOps.autocontrast(sym.convert("L"), cutoff=2)
    gpx = gray.load()
    grid = Image.new("RGB", (GRID_W, GRID_H), OBSIDIAN)
    dpx = grid.load()
    for y in range(GRID_H):
        brow = BAYER_4X4[y & 3]
        for x in range(GRID_W):
            if 9 <= x < GRID_W - 9 and 9 <= y < GRID_H - 9:
                v = gpx[x, y] / 255.0
                idx = min(3, int(v * 3.0 + (1 if (v * 3.0 % 1) > (brow[x & 3] + 0.5) / 16.0 else 0)))
                dpx[x, y] = wm_ramp[idx]

    draw = ImageDraw.Draw(grid)
    cx, cy = GRID_W // 2, GRID_H // 2

    draw.rectangle((8, 8, GRID_W - 9, GRID_H - 9), outline=GOLD)
    draw.rectangle((10, 10, GRID_W - 11, GRID_H - 11), outline=AMETHYST_DEEP)

    # Meridian crosshairs
    draw.line((cx, 12, cx, GRID_H - 13), fill=AMETHYST_DEEP)
    draw.line((12, cy, GRID_W - 13, cy), fill=AMETHYST_DEEP)

    # Concentric Gold & Amethyst orbital rings
    for r, col in ((44, GOLD), (40, AMETHYST), (30, PARCHMENT), (24, AMETHYST_DEEP)):
        draw.ellipse((cx - r, cy - r, cx + r, cy + r), outline=col)

    for i in range(16):
        ang = math.radians(i * 22.5)
        draw.point(
            (round(cx + 35 * math.cos(ang)), round(cy + 35 * math.sin(ang))),
            fill=PARCHMENT if i % 4 == 0 else GOLD,
        )

    # Central 8-point pixel star
    for k in range(-26, 27):
        draw.point((cx + k, cy), fill=GOLD)
        draw.point((cx, cy + k), fill=GOLD)
    for k in range(-16, 17):
        draw.point((cx + k, cy + k), fill=AMETHYST)
        draw.point((cx + k, cy - k), fill=AMETHYST)
    draw.ellipse((cx - 9, cy - 9, cx + 9, cy + 9), fill=OBSIDIAN, outline=GOLD)
    draw_pixel_diamond(draw, cx, cy, 5, AMETHYST)
    draw_pixel_diamond(draw, cx, cy, 2, PARCHMENT)

    # Symmetric top & bottom lunar stars
    for my in (28, GRID_H - 28):
        draw.ellipse((cx - 8, my - 8, cx + 8, my + 8), fill=OBSIDIAN, outline=GOLD)
        draw_pixel_diamond(draw, cx, my, 4, AMETHYST)
        draw_pixel_diamond(draw, cx, my, 2, PARCHMENT)
    for my in (48, GRID_H - 48):
        draw.ellipse((cx - 5, my - 5, cx + 5, my + 5), fill=OBSIDIAN, outline=PARCHMENT)
        draw.ellipse((cx - 2, my - 2, cx + 2, my + 2), fill=GOLD)

    for sx, sy in ((16, 16), (GRID_W - 17, 16), (16, GRID_H - 17), (GRID_W - 17, GRID_H - 17)):
        draw_pixel_diamond(draw, sx, sy, 2, GOLD)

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
            print(f"  rendered {idx}/{len(manifest)} unified plates ({total_kb / 1024:.2f} MiB)")

    back_out = CARDS_OUT_DIR / "card-back.webp"
    render_pixel_card_back(source_map[BACK_COMMONS_FILE], back_out)
    total_kb += back_out.stat().st_size / 1024.0
    print(
        f"✔ Done: 79 unified Amethyst & Gold WebP plates ({total_kb / 1024:.2f} MiB) "
        f"in {time.monotonic() - t0:.1f}s."
    )


if __name__ == "__main__":
    main()
