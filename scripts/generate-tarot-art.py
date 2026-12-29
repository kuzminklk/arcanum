#!/usr/bin/env python3
"""
Deterministic Pixel-Art Tarot & Stargazer art pipeline for Arcanum («Арканум»).

Transforms all 78 public-domain December 1909 Rider–Waite–Smith ("Roses & Lilies")
scans cached in `.cache/rws1909/` into crisp 4x4 Bayer-dithered pixel-art plates
on a `120x206` logical grid upscaled x3 with NEAREST neighbor to `360x620`
lossless WebP (`public/cards/*.webp`, plus static JPEGs via `generate-telegram-assets.py`).

Color architecture — Nocturnal Pixel Arcana:
  - Major Arcana: obsidian -> antique umber -> alchemical gold -> luminous vellum
  - Wands (Fire): subtle cinnabar-bronze warmth + cinnabar corner jewel
  - Cups (Water): subtle astral-azure depth + azure corner jewel
  - Swords (Air): subtle moon-steel silver-blue + ice-azure corner jewel
  - Pentacles (Earth): subtle verdigris-gold moss + sage corner jewel

Also renders the reversible pixel-art astrolabe card back (`public/cards/card-back.webp`).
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
MANIFEST_TS_PATH = ROOT / "src" / "content" / "tarot" / "manifest.ts"

USER_AGENT = (
    "DigitalBelarusArcanum/2.0 "
    "(https://github.com/kuzminklk/arcanum; kuzminkdk@gmail.com)"
)
COMMONS_API = "https://commons.wikimedia.org/w/api.php"
BACK_COMMONS_FILE = "Waite\u2013Smith Tarot Roses and Lilies cropped.jpg"

GRID_W = 120
GRID_H = 206
UPSCALE = 3
CARD_W = GRID_W * UPSCALE        # 360
CARD_H = 620                     # 206*3 = 618, centered with 1px obsidian top/bottom pad

BAYER_4X4 = (
    (0, 8, 2, 10),
    (12, 4, 14, 6),
    (3, 11, 1, 9),
    (15, 7, 13, 5),
)

# Unified Nocturnal Pixel Arcana base colors (matching src/styles/tokens.css)
INK_950 = (13, 11, 18)           # #0d0b12 obsidian-indigo
INK_900 = (20, 17, 27)           # #14111b raised surface
GOLD_500 = (224, 179, 65)        # #e0b341 alchemical gold
GOLD_400 = (242, 203, 91)        # #f2cb5b bright gold
VELLUM_200 = (237, 227, 208)     # #ede3d0 warm archival parchment
AZURE = (108, 166, 212)          # #6ca6d4 astral azure
CINNABAR = (212, 105, 82)        # #d46952 cinnabar wax
SAGE = (99, 176, 140)            # #63b08c verdigris sage
STEEL = (158, 178, 204)          # cool moon-silver air accent

# 4-stop pixel ramps per suit (rich, moody, unified with antique mineral pigment hints)
SUIT_RAMPS: dict[str, list[tuple[int, int, int]]] = {
    "major":     [(13, 11, 18), (54, 40, 27), (186, 142, 58), (242, 232, 212)],
    "wands":     [(15, 10, 16), (68, 36, 27), (192, 120, 62), (242, 229, 208)],
    "cups":      [(11, 12, 22), (34, 52, 74), (118, 150, 174), (235, 232, 220)],
    "swords":    [(12, 12, 20), (44, 49, 65), (138, 146, 164), (238, 234, 222)],
    "pentacles": [(11, 13, 16), (37, 54, 42), (132, 154, 92), (238, 232, 212)],
}

CORNER_JEWELS: dict[str, tuple[int, int, int]] = {
    "major": GOLD_400,
    "wands": CINNABAR,
    "cups": AZURE,
    "swords": STEEL,
    "pentacles": SAGE,
}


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
        raise RuntimeError(
            f"Expected 22 major() declarations in manifest.ts, found {len(major_matches)}"
        )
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
        print(f"Resolving {len(missing)} Wikimedia Commons URLs...")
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


def render_pixel_tarot_card(src_path: Path, out_path: Path, suit: str) -> None:
    """Render a 1909 RWS scan as a crisp 4-tone Bayer-dithered pixel plate."""
    with Image.open(src_path) as raw:
        rgb = raw.convert("RGB")
        fitted = ImageOps.fit(
            rgb,
            (GRID_W, GRID_H),
            method=Image.Resampling.LANCZOS,
            centering=(0.5, 0.5),
        )

    gray = ImageOps.autocontrast(fitted.convert("L"), cutoff=1)
    # Level stretch keeps Pamela Colman Smith ink crisp at low pixel resolution
    gray = gray.point(lambda v: max(0, min(255, round((v - 14) / 228.0 * 255))))
    gray = gray.filter(ImageFilter.UnsharpMask(radius=0.8, percent=140, threshold=2))

    ramp = SUIT_RAMPS[suit]
    jewel = CORNER_JEWELS[suit]
    px = gray.load()
    grid_img = Image.new("RGB", (GRID_W, GRID_H))
    dst = grid_img.load()

    for y in range(GRID_H):
        brow = BAYER_4X4[y & 3]
        for x in range(GRID_W):
            # Mild gamma 1.14 keeps skies rich and linework anchored
            v = (px[x, y] / 255.0) ** 1.14
            scaled = v * 3.0
            base_idx = int(scaled)
            if base_idx >= 3:
                dst[x, y] = ramp[3]
            else:
                frac = scaled - base_idx
                thr = (brow[x & 3] + 0.5) / 16.0
                # Softened threshold damps noise in flat areas while keeping retro hatching
                idx = base_idx + (1 if frac > thr * 0.82 + 0.09 else 0)
                dst[x, y] = ramp[min(3, idx)]

    # Crisp pixel double-border + 2x2 mineral-accent corner jewels on the logical grid
    draw = ImageDraw.Draw(grid_img)
    draw.rectangle((0, 0, GRID_W - 1, 3), fill=INK_950)
    draw.rectangle((0, GRID_H - 4, GRID_W - 1, GRID_H - 1), fill=INK_950)
    draw.rectangle((0, 0, 3, GRID_H - 1), fill=INK_950)
    draw.rectangle((GRID_W - 4, 0, GRID_W - 1, GRID_H - 1), fill=INK_950)

    draw.rectangle((2, 2, GRID_W - 3, GRID_H - 3), outline=GOLD_500)
    draw.rectangle((4, 4, GRID_W - 5, GRID_H - 5), outline=VELLUM_200)

    # 2x2 suit-accent pixel jewels in corners
    for cx, cy in ((1, 1), (GRID_W - 3, 1), (1, GRID_H - 3), (GRID_W - 3, GRID_H - 3)):
        draw.rectangle((cx, cy, cx + 1, cy + 1), fill=jewel)

    # Upscale x3 with NEAREST and pad cleanly to 360x620
    big = grid_img.resize((GRID_W * UPSCALE, GRID_H * UPSCALE), Image.Resampling.NEAREST)
    canvas = Image.new("RGB", (CARD_W, CARD_H), INK_950)
    canvas.paste(big, (0, 1))
    canvas.save(out_path, format="WEBP", lossless=True, method=6)


def draw_pixel_diamond(
    draw: ImageDraw.ImageDraw, cx: int, cy: int, r: int, fill: tuple[int, int, int]
) -> None:
    for dy in range(-r, r + 1):
        span = r - abs(dy)
        draw.line((cx - span, cy + dy, cx + span, cy + dy), fill=fill)


def draw_pixel_star8(
    draw: ImageDraw.ImageDraw,
    cx: int,
    cy: int,
    r_main: int,
    r_diag: int,
    fill: tuple[int, int, int],
    core: tuple[int, int, int] | None = None,
) -> None:
    # Cardinal arms
    for d in range(-r_main, r_main + 1):
        draw.point((cx + d, cy), fill=fill)
        draw.point((cx, cy + d), fill=fill)
        if abs(d) < r_main // 2:
            draw.point((cx + d, cy - 1), fill=fill)
            draw.point((cx + d, cy + 1), fill=fill)
            draw.point((cx - 1, cy + d), fill=fill)
            draw.point((cx + 1, cy + d), fill=fill)
    # Diagonal arms
    for d in range(-r_diag, r_diag + 1):
        draw.point((cx + d, cy + d), fill=fill)
        draw.point((cx + d, cy - d), fill=fill)
    draw_pixel_diamond(draw, cx, cy, max(2, r_main // 4), fill)
    if core:
        draw_pixel_diamond(draw, cx, cy, max(1, r_main // 7), core)


def render_pixel_card_back(roses_src_path: Path, out_path: Path) -> None:
    """Reversible 180-deg symmetric pixel-art astrolabe & Roses/Lilies card back."""
    with Image.open(roses_src_path) as raw:
        rgb = raw.convert("RGB")
        rw, rh = rgb.size
        mx, my = int(rw * 0.06), int(rh * 0.06)
        trimmed = rgb.crop((mx, my, rw - mx, rh - my))
        fitted = ImageOps.fit(trimmed, (GRID_W, GRID_H), Image.Resampling.LANCZOS)

    top_half = fitted.crop((0, 0, GRID_W, GRID_H // 2))
    sym = Image.new("RGB", (GRID_W, GRID_H))
    sym.paste(top_half, (0, 0))
    sym.paste(ImageOps.flip(ImageOps.mirror(top_half)), (0, GRID_H // 2))

    # Subtle obsidian-umber-gold dithered watermark
    wm_ramp = [(13, 11, 18), (22, 18, 30), (38, 30, 34), (66, 50, 32)]
    gray = ImageOps.autocontrast(sym.convert("L"), cutoff=2)
    gpx = gray.load()
    grid = Image.new("RGB", (GRID_W, GRID_H), INK_950)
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

    # Inner double sanctuary frame
    draw.rectangle((8, 8, GRID_W - 9, GRID_H - 9), outline=GOLD_500)
    draw.rectangle((10, 10, GRID_W - 11, GRID_H - 11), outline=(92, 74, 42))

    # Meridian crosshairs
    draw.line((cx, 12, cx, GRID_H - 13), fill=(92, 74, 42))
    draw.line((12, cy, GRID_W - 13, cy), fill=(92, 74, 42))

    # Pixel astrolabe circles
    for r, col in ((44, GOLD_500), (40, AZURE), (30, GOLD_400), (24, (92, 74, 42))):
        draw.ellipse((cx - r, cy - r, cx + r, cy + r), outline=col)

    # Pixel degree dots along orbital ring
    for i in range(16):
        ang = math.radians(i * 22.5)
        dx = round(cx + 35 * math.cos(ang))
        dy = round(cy + 35 * math.sin(ang))
        draw.point((dx, dy), fill=VELLUM_200 if i % 4 == 0 else GOLD_400)

    # Central 8-point compass star + obsidian sanctuary eye
    draw_pixel_star8(draw, cx, cy, 26, 16, GOLD_400, INK_950)
    draw.ellipse((cx - 8, cy - 8, cx + 8, cy + 8), fill=INK_950, outline=GOLD_500)
    draw_pixel_diamond(draw, cx, cy, 4, VELLUM_200)
    draw.point((cx, cy), fill=AZURE)

    # Top & bottom symmetric lunar phase medallions (crescent + full star)
    for my in (28, GRID_H - 28):
        draw.ellipse((cx - 8, my - 8, cx + 8, my + 8), fill=INK_950, outline=GOLD_500)
        draw_pixel_diamond(draw, cx, my, 4, AZURE)
        draw_pixel_diamond(draw, cx, my, 2, VELLUM_200)
    for my in (48, GRID_H - 48):
        draw.ellipse((cx - 6, my - 6, cx + 6, my + 6), fill=INK_950, outline=VELLUM_200)
        draw.ellipse((cx - 3, my - 3, cx + 3, my + 3), fill=GOLD_400)

    # Outer double border + cinnabar/azure corner jewels (symmetric)
    draw.rectangle((0, 0, GRID_W - 1, 3), fill=INK_950)
    draw.rectangle((0, GRID_H - 4, GRID_W - 1, GRID_H - 1), fill=INK_950)
    draw.rectangle((0, 0, 3, GRID_H - 1), fill=INK_950)
    draw.rectangle((GRID_W - 4, 0, GRID_W - 1, GRID_H - 1), fill=INK_950)
    draw.rectangle((2, 2, GRID_W - 3, GRID_H - 3), outline=GOLD_500)
    draw.rectangle((4, 4, GRID_W - 5, GRID_H - 5), outline=VELLUM_200)
    for bx, by in ((1, 1), (GRID_W - 3, 1), (1, GRID_H - 3), (GRID_W - 3, GRID_H - 3)):
        draw.rectangle((bx, by, bx + 1, by + 1), fill=AZURE)

    # Corner inner sparkles
    for sx, sy in ((16, 16), (GRID_W - 17, 16), (16, GRID_H - 17), (GRID_W - 17, GRID_H - 17)):
        draw_pixel_diamond(draw, sx, sy, 2, GOLD_400)

    big = grid.resize((GRID_W * UPSCALE, GRID_H * UPSCALE), Image.Resampling.NEAREST)
    canvas = Image.new("RGB", (CARD_W, CARD_H), INK_950)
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
            print(f"  rendered {idx}/{len(manifest)} pixel plates ({total_kb / 1024:.2f} MiB)")

    back_out = CARDS_OUT_DIR / "card-back.webp"
    render_pixel_card_back(source_map[BACK_COMMONS_FILE], back_out)
    total_kb += back_out.stat().st_size / 1024.0
    elapsed = time.monotonic() - t0
    print(f"✔ Done: 79 lossless pixel-art WebP plates ({total_kb / 1024:.2f} MiB) in {elapsed:.1f}s.")


if __name__ == "__main__":
    main()
