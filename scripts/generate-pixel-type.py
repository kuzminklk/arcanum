#!/usr/bin/env python3
"""Generate 1-bit pixel-serif display masks for Arcanum («Арканум»).

Inspired by NOCTRA Observatory's italic pixel-serif masthead and Digital Belarus's
build-time CSS mask pipeline: Cormorant Garamond (italic & roman) is rendered at a
compact logical cap-height, thresholded to hard square pixels, and upscaled with
nearest-neighbour sampling. Rendered via CSS ``mask-image`` with ``background-color:
currentColor``, a single PNG adapts seamlessly to Night Ink, Daylight Vellum, and
alternating ``.on-paper`` surfaces.

Outputs:
  public/type/{locale}/{name}.png
  public/type/{locale}/{name}-mobile.png   (where configured)
  src/content/pixel-type.json

Run: python3 scripts/generate-pixel-type.py
"""

from __future__ import annotations

import json
import urllib.request
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "type"
MANIFEST = ROOT / "src" / "content" / "pixel-type.json"
CACHE = ROOT / ".cache" / "fonts"

FONTS = {
    "roman": (
        "CormorantGaramond-Variable.ttf",
        "https://raw.githubusercontent.com/google/fonts/main/ofl/cormorantgaramond/CormorantGaramond%5Bwght%5D.ttf",
    ),
    "italic": (
        "CormorantGaramond-Italic-Variable.ttf",
        "https://raw.githubusercontent.com/google/fonts/main/ofl/cormorantgaramond/CormorantGaramond-Italic%5Bwght%5D.ttf",
    ),
}

LOCALES = ["ru", "be", "en"]

# Spec definitions referencing keys from messages/{locale}.json
DISPLAY: dict[str, dict] = {
    "hero.brand": {
        "height": 84,
        "block": 3,
        "max": 980,
        "wrap": False,
        "tracking": 0.035,
        "weight": 600,
        "upper": True,
        "mobile": {"height": 48, "block": 2, "max": 350, "maxLines": 1, "upper": True},
        "runs": [("meta.siteName", "italic")],
    },
    "footer.brand": {
        "height": 112,
        "block": 4,
        "max": 1280,
        "wrap": False,
        "tracking": 0.04,
        "weight": 600,
        "upper": True,
        "mobile": {"height": 52, "block": 2, "max": 360, "maxLines": 1, "upper": True},
        "runs": [("meta.siteName", "italic")],
    },
    "home.rituals": {
        "height": 42,
        "block": 2,
        "max": 860,
        "maxLines": 2,
        "tracking": 0.012,
        "weight": 620,
        "mobile": {"height": 34, "block": 2, "max": 360, "maxLines": 2},
        "runs": [("home.ritualsTitle", "italic")],
    },
    "home.featured": {
        "height": 42,
        "block": 2,
        "max": 860,
        "maxLines": 2,
        "tracking": 0.012,
        "weight": 620,
        "mobile": {"height": 34, "block": 2, "max": 360, "maxLines": 2},
        "runs": [("home.featuredTitle", "italic")],
    },
    "home.oracle": {
        "height": 42,
        "block": 2,
        "max": 860,
        "maxLines": 2,
        "tracking": 0.012,
        "weight": 620,
        "mobile": {"height": 34, "block": 2, "max": 360, "maxLines": 2},
        "runs": [("home.oracleTitle", "italic")],
    },
    "page.deck": {
        "height": 56,
        "block": 2,
        "max": 980,
        "maxLines": 2,
        "tracking": 0.015,
        "weight": 620,
        "mobile": {"height": 38, "block": 2, "max": 360, "maxLines": 3},
        "runs": [("deckPage.title", "italic")],
    },
    "page.grimoire": {
        "height": 56,
        "block": 2,
        "max": 980,
        "maxLines": 2,
        "tracking": 0.015,
        "weight": 620,
        "mobile": {"height": 38, "block": 2, "max": 360, "maxLines": 3},
        "runs": [("grimoirePage.title", "italic")],
    },
    "page.credits": {
        "height": 54,
        "block": 2,
        "max": 980,
        "maxLines": 2,
        "tracking": 0.015,
        "weight": 620,
        "mobile": {"height": 38, "block": 2, "max": 360, "maxLines": 3},
        "runs": [("creditsPage.title", "italic")],
    },
    "page.privacy": {
        "height": 52,
        "block": 2,
        "max": 980,
        "maxLines": 2,
        "tracking": 0.015,
        "weight": 620,
        "mobile": {"height": 36, "block": 2, "max": 360, "maxLines": 3},
        "runs": [("privacyPage.title", "italic")],
    },
    "page.notFound": {
        "height": 52,
        "block": 2,
        "max": 920,
        "maxLines": 2,
        "tracking": 0.015,
        "weight": 620,
        "mobile": {"height": 36, "block": 2, "max": 360, "maxLines": 3},
        "runs": [("notFound.title", "italic")],
    },
}


def ensure_fonts() -> dict[str, Path]:
    CACHE.mkdir(parents=True, exist_ok=True)
    paths: dict[str, Path] = {}
    for key, (filename, url) in FONTS.items():
        path = CACHE / filename
        if not path.exists():
            print(f"Downloading {key} font -> {path.relative_to(ROOT)}")
            with urllib.request.urlopen(url, timeout=90) as resp:  # noqa: S310
                path.write_bytes(resp.read())
        paths[key] = path
    return paths


def resolve(messages: dict, dotted: str) -> str:
    val: object = messages
    for part in dotted.split("."):
        if not isinstance(val, dict):
            raise KeyError(dotted)
        val = val[part]
    if not isinstance(val, str):
        raise KeyError(dotted)
    return val


def load_font(path: Path, size: int, italic: bool, weight: int) -> ImageFont.FreeTypeFont:
    font = ImageFont.truetype(str(path), size=size)
    variation = min(700, max(300, weight - (40 if italic else 0)))
    try:
        axes = font.get_variation_axes()
        if axes:
            vals = []
            for ax in axes:
                name = ax.get("name", b"")
                tag = (
                    name.decode("utf-8", errors="ignore").lower()
                    if isinstance(name, bytes)
                    else str(name).lower()
                )
                if "weight" in tag or tag == "wght":
                    vals.append(max(ax["minimum"], min(ax["maximum"], variation)))
                else:
                    vals.append(ax["default"])
            font.set_variation_by_axes(vals)
    except Exception:
        pass
    return font


def cap_ratio(path: Path) -> float:
    font = load_font(path, 100, False, 600)
    bbox = font.getbbox("H")
    return (bbox[3] - bbox[1]) / 100.0


def tracked_width(text: str, font: ImageFont.FreeTypeFont, tracking: float) -> float:
    if not text:
        return 0.0
    return sum(font.getlength(ch) for ch in text) + tracking * max(0, len(text) - 1)


def draw_tracked(
    draw: ImageDraw.ImageDraw,
    x: float,
    y: float,
    text: str,
    font: ImageFont.FreeTypeFont,
    tracking: float,
    fill: int = 255,
) -> float:
    cursor = x
    for ch in text:
        draw.text((cursor, y), ch, font=font, fill=fill)
        cursor += font.getlength(ch) + tracking
    return cursor - x


def wrap_text(
    text: str, font: ImageFont.FreeTypeFont, max_width: float, tracking: float
) -> list[str]:
    words = text.split()
    lines: list[str] = []
    cur = ""
    for w in words:
        candidate = f"{cur} {w}".strip()
        if not cur or tracked_width(candidate, font, tracking) <= max_width:
            cur = candidate
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def render_mask(
    text: str,
    style: str,
    font_paths: dict[str, Path],
    ratio: float,
    *,
    height: int,
    block: int,
    max_width: int,
    wrap: bool,
    max_lines: int,
    tracking_frac: float,
    weight: int,
) -> tuple[Image.Image, int, int]:
    max_logical_w = max_width / block
    target_cap = max(9.0, height / block)

    logical_size = max(12, round(target_cap / ratio))
    lines: list[str] = [text]
    chosen_font = load_font(font_paths[style], logical_size, style == "italic", weight)
    tracking = logical_size * tracking_frac

    for _ in range(36):
        chosen_font = load_font(font_paths[style], logical_size, style == "italic", weight)
        tracking = logical_size * tracking_frac
        if wrap:
            lines = wrap_text(text, chosen_font, max_logical_w, tracking)
            widest = max((tracked_width(line, chosen_font, tracking) for line in lines), default=0)
            if len(lines) <= max_lines and widest <= max_logical_w:
                break
        else:
            lines = [text]
            widest = tracked_width(text, chosen_font, tracking)
            if widest <= max_logical_w:
                break
        if logical_size <= 11:
            break
        logical_size -= 1

    line_step = max(logical_size + 1, round(logical_size * 1.06))
    widest_px = max((tracked_width(line, chosen_font, tracking) for line in lines), default=1)
    pad = 4
    canvas_w = int(widest_px) + pad * 2 + 6
    canvas_h = line_step * len(lines) + pad * 2 + 8

    # Render grayscale alpha mask directly at tiny logical grid
    alpha = Image.new("L", (canvas_w, canvas_h), 0)
    draw = ImageDraw.Draw(alpha)
    for idx, line in enumerate(lines):
        draw_tracked(draw, pad + 1, pad + idx * line_step, line, chosen_font, tracking, fill=255)

    # Hard 1-bit pixel threshold for authentic crisp staircased pixel-serif edges
    threshold = 92 if style == "italic" else 96
    hard = alpha.point(lambda v: 255 if v > threshold else 0)
    bbox = hard.getbbox()
    if bbox is None:
        raise RuntimeError(f"Empty pixel-type render for {text!r}")

    # Pad 1 logical pixel around trimmed glyphs so italic overhangs stay crisp
    x0 = max(0, bbox[0] - 1)
    y0 = max(0, bbox[1] - 1)
    x1 = min(canvas_w, bbox[2] + 1)
    y1 = min(canvas_h, bbox[3] + 1)
    trimmed = hard.crop((x0, y0, x1, y1))

    out_w = trimmed.width * block
    out_h = trimmed.height * block
    scaled = trimmed.resize((out_w, out_h), Image.Resampling.NEAREST)

    # Pack as RGBA white mask so CSS mask-image paints it with currentColor
    rgba = Image.new("RGBA", (out_w, out_h), (255, 255, 255, 0))
    rgba.putalpha(scaled)
    return rgba, out_w, out_h


def main() -> None:
    font_paths = ensure_fonts()
    ratio = cap_ratio(font_paths["roman"])
    manifest: dict[str, dict[str, dict[str, object]]] = {}

    for locale in LOCALES:
        messages = json.loads((ROOT / "messages" / f"{locale}.json").read_text(encoding="utf-8"))
        out_dir = OUT / locale
        out_dir.mkdir(parents=True, exist_ok=True)
        manifest[locale] = {}

        for name, spec in DISPLAY.items():
            parts: list[str] = []
            style = "italic"
            for ref, run_style in spec["runs"]:
                style = run_style
                if ref.startswith("raw:"):
                    parts.append(ref[4:])
                else:
                    parts.append(resolve(messages, ref))
            raw_text = "".join(parts)
            text = raw_text.upper() if spec.get("upper") else raw_text

            img_d, wd, hd = render_mask(
                text,
                style,
                font_paths,
                ratio,
                height=spec["height"],
                block=spec["block"],
                max_width=spec["max"],
                wrap=spec.get("wrap", True),
                max_lines=spec.get("maxLines", 2),
                tracking_frac=spec.get("tracking", 0.01),
                weight=spec.get("weight", 600),
            )
            file_slug = name.replace(".", "-")
            desktop_path = out_dir / f"{file_slug}.png"
            img_d.save(desktop_path, format="PNG", optimize=True)

            entry: dict[str, object] = {
                "src": f"/type/{locale}/{file_slug}.png",
                "w": wd,
                "h": hd,
                "block": spec["block"],
            }

            if "mobile" in spec:
                ms = spec["mobile"]
                m_text = raw_text.upper() if ms.get("upper", spec.get("upper")) else raw_text
                img_m, wm, hm = render_mask(
                    m_text,
                    style,
                    font_paths,
                    ratio,
                    height=ms["height"],
                    block=ms["block"],
                    max_width=ms["max"],
                    wrap=ms.get("wrap", spec.get("wrap", True)),
                    max_lines=ms.get("maxLines", spec.get("maxLines", 2)),
                    tracking_frac=ms.get("tracking", spec.get("tracking", 0.01)),
                    weight=ms.get("weight", spec.get("weight", 600)),
                )
                mobile_path = out_dir / f"{file_slug}-mobile.png"
                img_m.save(mobile_path, format="PNG", optimize=True)
                entry["mobile"] = {
                    "src": f"/type/{locale}/{file_slug}-mobile.png",
                    "w": wm,
                    "h": hm,
                    "block": ms["block"],
                }

            manifest[locale][name] = entry

    MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    total_files = sum(
        1 + (1 if "mobile" in item else 0)
        for loc in manifest.values()
        for item in loc.values()
    )
    print(f"✔ Generated {total_files} pixel-serif display masks and src/content/pixel-type.json.")


if __name__ == "__main__":
    main()
