#!/usr/bin/env python3
"""
Unified High-Precision Archival Stipple-Engraving Tarot pipeline for Arcanum («Арканум» v6).

Transforms all 78 public-domain December 1909 Rider–Waite–Smith ("Roses & Lilies")
scans cached in `.cache/rws1909/` into cohesive, razor-readable `480×826` archival
WebP plates harmonizing NOCTRA Observatory's engraved precision with the Nano Banana 3
Magician's Obsidian Night, Archival Vellum, Twilight Amethyst & Burnished Gold palette:
  - Precision printed-border detection skips flatbed scanner shadows and uneven 1909
    cardboard edges while keeping all 78 plates uniformly framed with unclipped lettering
  - Automatic bottom title plaque detection (Major Arcana + Minor Court & Ace plaques)
    renders original 1909 serif titles crisply on warm archival vellum
  - Paper-dust-suppressed local-contrast ink extraction preserves Pamela Colman Smith's
    fine 1909 penwork, faces, eyes, hands, and Roman numerals at full 480×826 clarity
  - Continuous saturation-weighted Obsidian / Vellum / Stone / Twilight Amethyst /
    Burnished Gold tonal mapping with subtle 2px ordered stipple grain (zero neon-yellow
    glare, zero cross-hue checkerboard static, zero patchy sky clouds)
  - Crisp architectural 0px pixel-observatory frame (Major: Gold + Amethyst; Minor:
    Archival Vellum + Gold) and matching 180°-symmetric `480×826` astrolabe card back.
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

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent.parent
CACHE_DIR = ROOT / ".cache" / "rws1909"
CARDS_OUT_DIR = ROOT / "public" / "cards"
MANIFEST_TS_PATH = ROOT / "src" / "content" / "tarot" / "manifest.ts"

USER_AGENT = (
    "DigitalBelarusArcanum/6.0 "
    "(https://github.com/kuzminklk/arcanum; kuzminkdk@gmail.com)"
)
COMMONS_API = "https://commons.wikimedia.org/w/api.php"
BACK_COMMONS_FILE = "Waite\u2013Smith Tarot Roses and Lilies cropped.jpg"

CARD_W = 360
CARD_H = 620
FRAME_PAD = 6
ART_W = CARD_W - FRAME_PAD * 2  # 348
ART_H = CARD_H - FRAME_PAD * 2  # 608
WORK_W = 464
WORK_H = 810
WEBP_QUALITY = 84

# Nocturnal Pixel Arcana v6 — NOCTRA Archival Vellum + Obsidian Ink + Twilight Amethyst + Burnished Gold
OBSIDIAN = (18, 16, 23)          # #121017 — 1909 ink outlines & sanctuary void
VOID_PLUM = (28, 21, 41)         # #1c1529 — deep twilight shadow
AMETHYST_DEEP = (56, 37, 88)     # #382558 — royal cloaks & night depths
AMETHYST_MID = (94, 63, 146)     # #5e3f92 — water, cool skies, chalices
AMETHYST_SOFT = (142, 108, 198)  # #8e6cc6 — atmospheric twilight mist
AMETHYST_MIST = (192, 174, 222)  # #c0aede — pale lavender highlights

STONE_DARK = (48, 43, 56)        # #302b38 — dark stone, shadows
STONE_MID = (96, 89, 102)        # #605966 — carved stone, armor, clouds
STONE_WARM = (146, 138, 130)     # #928a82 — warm archival stone (NOCTRA #868077 kin)
VELLUM_SHADE = (194, 183, 160)   # #c2b7a0 — shaded parchment
VELLUM = (228, 219, 198)         # #e4dbc6 — calm archival vellum
VELLUM_HIGH = (240, 232, 212)    # #f0e8d4 — sunlit parchment highlights

UMBER_DARK = (68, 48, 24)        # #443018 — antique bronze shadow, staves
BRONZE_MID = (138, 99, 34)       # #8a6322 — burnished amber, wood, earth
GOLD_RICH = (202, 152, 46)       # #ca982e — alchemical gold, pentacles, crowns
GOLD_BRIGHT = (236, 192, 74)     # #ecc04a — radiant solar gold, stars, halos
GOLD_VELLUM = (244, 220, 140)    # #f4dc8c — luminous warm sky gold

NEUTRAL_RAMP = np.array(
    [VOID_PLUM, STONE_DARK, STONE_MID, STONE_WARM, VELLUM_SHADE, VELLUM, VELLUM_HIGH],
    dtype=np.float32,
)
COOL_RAMP = np.array(
    [VOID_PLUM, AMETHYST_DEEP, AMETHYST_MID, AMETHYST_SOFT, AMETHYST_MIST, VELLUM],
    dtype=np.float32,
)
GOLD_RAMP = np.array(
    [UMBER_DARK, BRONZE_MID, GOLD_RICH, GOLD_BRIGHT, GOLD_VELLUM, VELLUM_HIGH],
    dtype=np.float32,
)
OBSIDIAN_ARR = np.array(OBSIDIAN, dtype=np.float32)
VELLUM_ARR = np.array(VELLUM, dtype=np.float32)
VELLUM_SHADE_ARR = np.array(VELLUM_SHADE, dtype=np.float32)

BAYER_4X4 = (
    np.array(
        [
            [0, 8, 2, 10],
            [12, 4, 14, 6],
            [3, 11, 1, 9],
            [15, 7, 13, 5],
        ],
        dtype=np.float32,
    )
    / 15.0
    - 0.5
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
    """Locate the true 1909 printed black ink frame (skipping outer scanner shadows)
    and crop cleanly just inside its stroke so all 78 plates align uniformly while
    preserving Roman numerals and the complete 1909 bottom title plaque."""
    g = np.asarray(rgb.convert("L"), dtype=np.uint8)
    h, w = g.shape
    ys = slice(int(h * 0.18), int(h * 0.78), 2)
    xs = slice(int(w * 0.18), int(w * 0.82), 2)

    col_scores = (g[ys, :] < 115).mean(axis=0)
    row_scores = (g[:, xs] < 115).mean(axis=1)

    def pick_border(indices: range, scores: np.ndarray, inward: int, pad_in: int, max_stroke: int, fallback: int) -> int:
        in_cluster = False
        c_start = 0
        for idx in indices:
            if scores[idx] > 0.52:
                if not in_cluster:
                    in_cluster = True
                    c_start = idx
            elif in_cluster:
                stroke = min(max_stroke, abs((idx - inward) - c_start) + pad_in)
                return c_start + inward * stroke
        if in_cluster:
            return c_start + inward * max_stroke
        return fallback

    # Keep 1px extra horizontal breathing room so wide bottom titles (ACE of PENTACLES.) never clip
    left = pick_border(range(int(w * 0.008), int(w * 0.088)), col_scores, +1, 2, 14, int(w * 0.038))
    right = pick_border(range(int(w * 0.988), int(w * 0.902), -1), col_scores, -1, 2, 14, int(w * 0.956))
    top = pick_border(range(int(h * 0.012), int(h * 0.072)), row_scores, +1, 3, 15, int(h * 0.035))
    bottom = pick_border(range(int(h * 0.976), int(h * 0.912), -1), row_scores, -1, 3, 15, int(h * 0.947))
    return rgb.crop((left, top, right, bottom))


def detect_title_separator_y(gray_arr: np.ndarray) -> int:
    """Detect the printed horizontal divider line above 1909 bottom title plaques."""
    h, w = gray_arr.shape
    xs = slice(int(w * 0.14), int(w * 0.86), 2)
    y0, y1 = int(h * 0.875), int(h * 0.945)
    dark_frac = (gray_arr[y0:y1, xs] < 108).mean(axis=1)
    hits = np.flatnonzero(dark_frac > 0.56)
    if len(hits) == 0:
        return int(h * 0.916)
    return y0 + int(hits[0])


def smoothstep(edge0: float, edge1: float, x: np.ndarray) -> np.ndarray:
    t = np.clip((x - edge0) / (edge1 - edge0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def sample_ramp_vec(ramp: np.ndarray, t: np.ndarray) -> np.ndarray:
    """Vectorized linear interpolation across an N×3 colour ramp."""
    n = ramp.shape[0] - 1
    pos = np.clip(t, 0.0, 1.0) * n
    i0 = np.floor(pos).astype(np.int32)
    i1 = np.minimum(i0 + 1, n)
    frac = (pos - i0)[..., None]
    return ramp[i0] * (1.0 - frac) + ramp[i1] * frac


def rgb_to_hsv_vec(rgb: np.ndarray) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """Vectorized RGB [0..1] -> (H_deg [0..360], S [0..1], V [0..1])."""
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    maxc = np.maximum(np.maximum(r, g), b)
    minc = np.minimum(np.minimum(r, g), b)
    delta = maxc - minc

    s = np.where(maxc > 1e-6, delta / np.maximum(maxc, 1e-6), 0.0)
    h = np.zeros_like(maxc)
    mask = delta > 1e-6
    d_safe = np.where(mask, delta, 1.0)

    rm = mask & (maxc == r)
    gm = mask & (~rm) & (maxc == g)
    bm = mask & (~rm) & (~gm)

    h[rm] = (((g[rm] - b[rm]) / d_safe[rm]) % 6.0) * 60.0
    h[gm] = (((b[gm] - r[gm]) / d_safe[gm]) + 2.0) * 60.0
    h[bm] = (((r[bm] - g[bm]) / d_safe[bm]) + 4.0) * 60.0
    return h, s, maxc


def draw_observatory_frame(canvas: Image.Image, is_major: bool) -> None:
    """Crisp architectural 0px pixel-observatory border (`360×620`)."""
    w, h = canvas.size
    d = ImageDraw.Draw(canvas)
    outer = GOLD_BRIGHT if is_major else VELLUM_SHADE
    tick_col = AMETHYST_SOFT if is_major else GOLD_RICH
    corner = GOLD_VELLUM if is_major else VELLUM
    inner_line = AMETHYST_DEEP if is_major else STONE_DARK

    # 6px architectural passepartout: 1px obsidian -> 2px primary rule -> 3px obsidian w/ hairline
    d.rectangle((0, 0, w - 1, h - 1), outline=OBSIDIAN)
    d.rectangle((1, 1, w - 2, h - 2), outline=outer)
    d.rectangle((2, 2, w - 3, h - 3), outline=outer)
    for k in range(3, 6):
        d.rectangle((k, k, w - 1 - k, h - 1 - k), outline=OBSIDIAN)
    d.rectangle((4, 4, w - 5, h - 5), outline=inner_line)

    # Crisp 2px pixel corner registration gems
    for cx, cy in ((1, 1), (w - 6, 1), (1, h - 6), (w - 6, h - 6)):
        d.rectangle((cx, cy, cx + 4, cy + 4), fill=OBSIDIAN)
        d.rectangle((cx + 1, cy + 1, cx + 3, cy + 3), fill=corner)

    # Mid-edge cardinal observatory graduation ticks
    mx, my = w // 2, h // 2
    d.rectangle((mx - 3, 1, mx + 2, 2), fill=tick_col)
    d.rectangle((mx - 3, h - 3, mx + 2, h - 2), fill=tick_col)
    d.rectangle((1, my - 3, 2, my + 2), fill=tick_col)
    d.rectangle((w - 3, my - 3, w - 2, my + 2), fill=tick_col)


def card_has_title_plaque(entry: CardEntry) -> bool:
    """In the December 1909 RWS deck, all 22 Major Arcana, 4 Aces, and 16 Court cards carry bottom titles."""
    return entry.suit == "major" or entry.slug.endswith(
        ("-01-ace", "-11-page", "-12-knight", "-13-queen", "-14-king")
    )


def render_archival_tarot_card(src_path: Path, out_path: Path, entry: CardEntry) -> tuple[float, bool]:
    """Render a 1909 RWS scan as a crisp supersampled `360×620` Nocturnal Archival Stipple-Engraving plate."""
    with Image.open(src_path) as raw:
        cropped = crop_inside_printed_frame(raw.convert("RGB"))

    ar = cropped.width / cropped.height

    # Smooth chroma aggressively so 1909 halftone print dots never produce sky blotches
    chroma_src = cropped.filter(ImageFilter.GaussianBlur(radius=4.8))
    chroma_src = ImageEnhance.Color(chroma_src).enhance(1.24)
    small_rgb = chroma_src.resize((WORK_W, WORK_H), Image.Resampling.LANCZOS)

    # High-precision ink extraction channel at WORK_W×WORK_H (supersampled down to ART_W×ART_H)
    gray_full = ImageOps.autocontrast(cropped.convert("L"), cutoff=1.0)
    gray_sharp = gray_full.filter(ImageFilter.UnsharpMask(radius=1.6, percent=145, threshold=2))
    small_gray = gray_sharp.resize((WORK_W, WORK_H), Image.Resampling.LANCZOS)
    sky_smooth = small_gray.filter(ImageFilter.MedianFilter(size=3))
    local_bg = small_gray.filter(ImageFilter.BoxBlur(4))

    rgb_arr = np.asarray(small_rgb, dtype=np.float32) / 255.0
    gv = np.asarray(small_gray, dtype=np.float32)
    gv_smooth = np.asarray(sky_smooth, dtype=np.float32)
    lv = np.asarray(local_bg, dtype=np.float32)
    diff = lv - gv

    has_title = card_has_title_plaque(entry)
    title_sep = detect_title_separator_y(gv) if has_title else None

    # Suppress isolated 1909 paper dust grains in light sky zones while keeping every dark pen stroke intact
    clean_gv = np.where((gv > 142.0) & (diff < 22.0), gv_smooth, gv)

    # Subtle 2px NOCTRA micro-stipple tile across WORK_H × WORK_W
    ys = (np.arange(WORK_H) >> 1) & 3
    xs = (np.arange(WORK_W) >> 1) & 3
    bayer = BAYER_4X4[ys[:, None], xs[None, :]]

    # Ink line strength (smooth anti-aliased 1px woodcut clarity)
    ink_w = np.maximum(
        smoothstep(94.0, 38.0, gv),
        np.where(gv < 152.0, smoothstep(18.0, 54.0, diff) * 0.90, 0.0),
    )

    hd, s, _ = rgb_to_hsv_vec(rgb_arr)
    rgb_lum = 0.299 * rgb_arr[..., 0] + 0.587 * rgb_arr[..., 1] + 0.114 * rgb_arr[..., 2]
    lum = (clean_gv / 255.0) * 0.80 + rgb_lum * 0.20
    lum_stippled = np.clip(lum + bayer * 0.042, 0.0, 1.0)

    c_neutral = sample_ramp_vec(NEUTRAL_RAMP, (lum_stippled - 0.10) / 0.86)
    c_cool = sample_ramp_vec(COOL_RAMP, (lum_stippled - 0.10) / 0.86)
    c_gold = sample_ramp_vec(GOLD_RAMP, (lum_stippled - 0.11) / 0.84)

    # Continuous hue weighting -> silky twilight amethyst skies & water, luminous burnished gold accents,
    # calm archival vellum paper/linen/flesh, zero patchy hue transitions
    blue_w = smoothstep(138.0, 178.0, hd) * (1.0 - smoothstep(285.0, 315.0, hd))
    red_dist = np.minimum(hd, 360.0 - hd)
    crimson_w = (1.0 - smoothstep(8.0, 24.0, red_dist)) * 0.82
    cool_hue_w = np.maximum(blue_w, crimson_w)

    gold_hue_w = smoothstep(12.0, 34.0, hd) * (1.0 - smoothstep(66.0, 106.0, hd))
    green_w = smoothstep(72.0, 96.0, hd) * (1.0 - smoothstep(132.0, 158.0, hd))

    w_cool = cool_hue_w * smoothstep(0.05, 0.22, s) * 0.90
    w_gold = gold_hue_w * smoothstep(0.14, 0.42, s) * 0.88

    dark_green = np.where(lum < 0.50, green_w * smoothstep(0.12, 0.36, s) * 0.38, 0.0)
    light_green = np.where(lum >= 0.50, green_w * smoothstep(0.14, 0.40, s) * 0.36, 0.0)
    w_cool = w_cool + dark_green
    w_gold = w_gold + light_green

    total_c = w_cool + w_gold
    over = total_c > 0.92
    scale_w = np.where(over, 0.92 / np.maximum(total_c, 1e-6), 1.0)
    w_cool *= scale_w
    w_gold *= scale_w
    w_neut = 1.0 - w_cool - w_gold

    toned = (
        c_neutral * w_neut[..., None]
        + c_cool * w_cool[..., None]
        + c_gold * w_gold[..., None]
    )
    out_arr = toned * (1.0 - ink_w[..., None]) + OBSIDIAN_ARR * ink_w[..., None]

    # Uniform archival vellum title plaque for all 42 titled cards
    if title_sep is not None:
        t_gv = gv[title_sep:, :]
        t_diff = diff[title_sep:, :]
        t_ink = np.maximum(
            smoothstep(126.0, 54.0, t_gv),
            np.where(t_gv < 170.0, smoothstep(14.0, 48.0, t_diff), 0.0),
        )
        plaque = VELLUM_ARR * (1.0 - t_ink[..., None]) + OBSIDIAN_ARR * t_ink[..., None]
        rule_h = min(2, plaque.shape[0])
        plaque[:rule_h, :] = OBSIDIAN_ARR
        out_arr[title_sep:, :] = plaque

    art_hi = Image.fromarray(np.clip(np.rint(out_arr), 0, 255).astype(np.uint8), mode="RGB")
    art_img = art_hi.resize((ART_W, ART_H), Image.Resampling.LANCZOS)
    canvas = Image.new("RGB", (CARD_W, CARD_H), OBSIDIAN)
    canvas.paste(art_img, (FRAME_PAD, FRAME_PAD))
    draw_observatory_frame(canvas, is_major=(entry.suit == "major"))
    canvas.save(out_path, format="WEBP", quality=WEBP_QUALITY, method=6)
    return ar, has_title


def draw_pixel_diamond(
    draw: ImageDraw.ImageDraw, cx: int, cy: int, r: int, fill: tuple[int, int, int]
) -> None:
    for dy in range(-r, r + 1):
        span = r - abs(dy)
        draw.line((cx - span, cy + dy, cx + span, cy + dy), fill=fill)


def render_archival_card_back(roses_src_path: Path, out_path: Path) -> None:
    """Reversible 180°-symmetric `360×620` high-precision observatory astrolabe card back."""
    with Image.open(roses_src_path) as raw:
        rgb = raw.convert("RGB")
        rw, rh = rgb.size
        mx, my = int(rw * 0.06), int(rh * 0.06)
        fitted = ImageOps.fit(
            rgb.crop((mx, my, rw - mx, rh - my)),
            (CARD_W, CARD_H),
            Image.Resampling.LANCZOS,
        )

    top_half = fitted.crop((0, 0, CARD_W, CARD_H // 2))
    sym = Image.new("RGB", (CARD_W, CARD_H))
    sym.paste(top_half, (0, 0))
    sym.paste(ImageOps.flip(ImageOps.mirror(top_half)), (0, CARD_H // 2))

    # Recessed nocturnal obsidian-plum stippled botanical watermark
    gray = np.asarray(ImageOps.autocontrast(sym.convert("L"), cutoff=2), dtype=np.float32) / 255.0
    ys = (np.arange(CARD_H) >> 1) & 3
    xs = (np.arange(CARD_W) >> 1) & 3
    bayer = BAYER_4X4[ys[:, None], xs[None, :]]
    wm_ramp = np.array([OBSIDIAN, (24, 18, 36), VOID_PLUM, AMETHYST_DEEP], dtype=np.float32)
    bg_arr = sample_ramp_vec(wm_ramp, np.clip(gray * 0.85 + bayer * 0.05, 0.0, 1.0))

    canvas = Image.fromarray(np.clip(np.rint(bg_arr), 0, 255).astype(np.uint8), mode="RGB")
    draw = ImageDraw.Draw(canvas)
    cx, cy = CARD_W // 2, CARD_H // 2

    # Clean obsidian passepartout inset
    draw.rectangle((0, 0, CARD_W - 1, 15), fill=OBSIDIAN)
    draw.rectangle((0, CARD_H - 16, CARD_W - 1, CARD_H - 1), fill=OBSIDIAN)
    draw.rectangle((0, 0, 15, CARD_H - 1), fill=OBSIDIAN)
    draw.rectangle((CARD_W - 16, 0, CARD_W - 1, CARD_H - 1), fill=OBSIDIAN)

    # Architectural sanctuary inner borders
    draw.rectangle((15, 15, CARD_W - 16, CARD_H - 16), outline=GOLD_RICH, width=2)
    draw.rectangle((22, 22, CARD_W - 23, CARD_H - 23), outline=AMETHYST_DEEP, width=1)
    draw.rectangle((28, 28, CARD_W - 29, CARD_H - 29), outline=VOID_PLUM, width=1)

    # Meridian & equator observatory sightlines
    draw.line((cx, 34, cx, CARD_H - 35), fill=AMETHYST_DEEP, width=1)
    draw.line((34, cy, CARD_W - 35, cy), fill=AMETHYST_DEEP, width=1)

    # Concentric precision orbital astrolabe rings
    for r, col, w in (
        (122, GOLD_BRIGHT, 2),
        (113, AMETHYST_MID, 1),
        (101, BRONZE_MID, 1),
        (86, VELLUM, 2),
        (68, AMETHYST_DEEP, 1),
        (51, GOLD_RICH, 1),
    ):
        draw.ellipse((cx - r, cy - r, cx + r, cy + r), outline=col, width=w)

    # 36 zodiacal graduation ticks around the outer orbital limb
    for i in range(36):
        ang = math.radians(i * 10.0)
        is_cardinal = i % 9 == 0
        is_major_tick = i % 3 == 0
        r0 = 102 if is_cardinal else (105 if is_major_tick else 108)
        r1 = 119 if is_cardinal else 113
        col = VELLUM_HIGH if is_cardinal else (GOLD_BRIGHT if is_major_tick else AMETHYST_SOFT)
        draw.line(
            (
                round(cx + r0 * math.cos(ang)),
                round(cy + r0 * math.sin(ang)),
                round(cx + r1 * math.cos(ang)),
                round(cy + r1 * math.sin(ang)),
            ),
            fill=col,
            width=2 if is_cardinal else 1,
        )

    # Radiant 8-point observatory compass star
    for ang_deg, length, col, width in (
        (0, 81, GOLD_BRIGHT, 2),
        (90, 81, GOLD_BRIGHT, 2),
        (180, 81, GOLD_BRIGHT, 2),
        (270, 81, GOLD_BRIGHT, 2),
        (45, 57, AMETHYST_SOFT, 2),
        (135, 57, AMETHYST_SOFT, 2),
        (225, 57, AMETHYST_SOFT, 2),
        (315, 57, AMETHYST_SOFT, 2),
    ):
        ang = math.radians(ang_deg)
        draw.line(
            (cx, cy, round(cx + length * math.cos(ang)), round(cy + length * math.sin(ang))),
            fill=col,
            width=width,
        )

    # Central jewel medallion
    draw.ellipse((cx - 29, cy - 29, cx + 29, cy + 29), fill=OBSIDIAN, outline=GOLD_BRIGHT, width=2)
    draw.ellipse((cx - 23, cy - 23, cx + 23, cy + 23), outline=AMETHYST_MID, width=1)
    draw_pixel_diamond(draw, cx, cy, 15, AMETHYST_SOFT)
    draw_pixel_diamond(draw, cx, cy, 9, OBSIDIAN)
    draw_pixel_diamond(draw, cx, cy, 6, GOLD_BRIGHT)
    draw_pixel_diamond(draw, cx, cy, 2, VELLUM_HIGH)

    # 180°-symmetric upper & lower lunar astrolabe nodes
    for my in (84, CARD_H - 84):
        draw.ellipse((cx - 26, my - 26, cx + 26, my + 26), fill=OBSIDIAN, outline=GOLD_BRIGHT, width=2)
        draw.ellipse((cx - 20, my - 20, cx + 20, my + 20), outline=AMETHYST_MID, width=1)
        draw_pixel_diamond(draw, cx, my, 12, AMETHYST_MID)
        draw_pixel_diamond(draw, cx, my, 7, AMETHYST_MIST)
        draw_pixel_diamond(draw, cx, my, 3, VELLUM_HIGH)

    for my in (141, CARD_H - 141):
        draw.ellipse((cx - 12, my - 12, cx + 12, my + 12), fill=OBSIDIAN, outline=VELLUM, width=2)
        draw_pixel_diamond(draw, cx, my, 5, GOLD_BRIGHT)
        draw_pixel_diamond(draw, cx, my, 2, VELLUM_HIGH)

    # Four symmetrical corner constellation medallions
    for sx, sy in ((48, 48), (CARD_W - 49, 48), (48, CARD_H - 49), (CARD_W - 49, CARD_H - 49)):
        draw.ellipse((sx - 14, sy - 14, sx + 14, sy + 14), fill=OBSIDIAN, outline=GOLD_RICH, width=1)
        draw_pixel_diamond(draw, sx, sy, 7, GOLD_BRIGHT)
        draw_pixel_diamond(draw, sx, sy, 3, AMETHYST_SOFT)
        draw_pixel_diamond(draw, sx, sy, 1, VELLUM_HIGH)

    draw_observatory_frame(canvas, is_major=True)
    canvas.save(out_path, format="WEBP", quality=WEBP_QUALITY, method=6)


def main() -> None:
    CARDS_OUT_DIR.mkdir(parents=True, exist_ok=True)
    manifest = build_manifest()
    source_map = ensure_cached_sources([e.commons_file for e in manifest] + [BACK_COMMONS_FILE])

    t0 = time.monotonic()
    total_kb = 0.0
    ars: list[float] = []
    titled_count = 0

    for idx, entry in enumerate(manifest, 1):
        out = CARDS_OUT_DIR / f"{entry.slug}.webp"
        ar, has_title = render_archival_tarot_card(source_map[entry.commons_file], out, entry)
        ars.append(ar)
        if has_title:
            titled_count += 1
        total_kb += out.stat().st_size / 1024.0
        if idx % 20 == 0 or idx == len(manifest):
            print(f"  rendered {idx}/{len(manifest)} 360×620 archival plates ({total_kb / 1024:.2f} MiB)")

    back_out = CARDS_OUT_DIR / "card-back.webp"
    render_archival_card_back(source_map[BACK_COMMONS_FILE], back_out)
    total_kb += back_out.stat().st_size / 1024.0
    anomalies = [a for a in ars if a < 0.52 or a > 0.61]
    print(
        f"✔ Done: 79 crisp 360×620 Archival Stipple-Engraving WebP plates "
        f"({total_kb / 1024:.2f} MiB, AR {min(ars):.3f}..{max(ars):.3f}, "
        f"{len(anomalies)} anomalies, {titled_count} bottom title plaques) "
        f"in {time.monotonic() - t0:.1f}s."
    )


if __name__ == "__main__":
    main()
