#!/usr/bin/env python3
"""
Deterministic brand mark, multi-size favicon, and PWA/iOS icon generator for
Arcanum («Арканум»).

Outputs:
- public/brand/mark.svg
- public/favicon.ico (16x16, 32x32, 48x48)
- public/apple-touch-icon.png (180x180)
- public/icon-192.png (192x192)
- public/icon-512.png (512x512)
"""

from __future__ import annotations

import math
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
PUBLIC_DIR = ROOT / "public"
BRAND_DIR = PUBLIC_DIR / "brand"

# Strict 3-tone Nocturnal Arcana brand mark palette
HEX_OBSIDIAN = "#0b090e"
HEX_GOLD = "#d4a838"
HEX_VELLUM = "#f2e9d8"

RGB_OBSIDIAN = (11, 9, 14)
RGB_GOLD = (212, 168, 56)
RGB_VELLUM = (242, 233, 216)


def fmt_pts(pts: list[tuple[float, float]]) -> str:
    return " ".join(f"{x:.2f},{y:.2f}" for x, y in pts)


def star_points(
    cx: float,
    cy: float,
    n: int,
    r_outer: float,
    r_inner: float,
    rot_deg: float = -90.0,
) -> list[tuple[float, float]]:
    pts: list[tuple[float, float]] = []
    for i in range(n * 2):
        ang = math.radians(rot_deg + i * (180.0 / n))
        r = r_outer if i % 2 == 0 else r_inner
        pts.append((cx + r * math.cos(ang), cy + r * math.sin(ang)))
    return pts


def regular_poly_points(
    cx: float,
    cy: float,
    sides: int,
    radius: float,
    rot_deg: float = 0.0,
) -> list[tuple[float, float]]:
    return [
        (
            cx + radius * math.cos(math.radians(rot_deg + i * 360.0 / sides)),
            cy + radius * math.sin(math.radians(rot_deg + i * 360.0 / sides)),
        )
        for i in range(sides)
    ]


def crescent_svg_path(
    cx: float,
    cy_outer: float,
    r_outer: float,
    cy_inner: float,
    r_inner: float,
) -> str:
    """
    Compute exact analytical SVG path for an upward-cradling symmetric crescent
    formed by outer circle (cx, cy_outer, r_outer) minus inner circle (cx, cy_inner, r_inner).
    """
    d = cy_outer - cy_inner  # positive when inner circle is shifted upward
    # Intersection relative to outer center: y - cy_outer = -(r_outer^2 - r_inner^2 + d^2) / (2*d)
    a = (r_outer**2 - r_inner**2 + d**2) / (2.0 * d)
    y_int = cy_outer - a
    x_off = math.sqrt(max(0.0, r_outer**2 - a**2))
    lx = cx - x_off
    rx = cx + x_off

    # From left horn (lx, y_int) -> bottom outer arc (large-arc=1, sweep=0 in SVG y-down) -> right horn (rx, y_int)
    # -> inner cut arc back to left horn (large-arc=1, sweep=1)
    return (
        f"M {lx:.2f} {y_int:.2f} "
        f"A {r_outer:.2f} {r_outer:.2f} 0 1 0 {rx:.2f} {y_int:.2f} "
        f"A {r_inner:.2f} {r_inner:.2f} 0 1 1 {lx:.2f} {y_int:.2f} Z"
    )


def build_mark_svg() -> str:
    """Build clean, hand-structured 128x128 SVG brand mark."""
    cx, cy = 64.0, 64.0
    sq_a = fmt_pts(regular_poly_points(cx, cy, 4, 41.0, 0.0))
    sq_b = fmt_pts(regular_poly_points(cx, cy, 4, 41.0, 45.0))
    octa_star = fmt_pts(star_points(cx, cy, 8, 50.0, 19.5, -90.0))
    crescent_d = crescent_svg_path(cx, 66.8, 15.2, 61.2, 13.4)
    diamond = fmt_pts(
        [
            (cx, 48.0),
            (cx + 6.6, 56.8),
            (cx, 65.6),
            (cx - 6.6, 56.8),
        ]
    )

    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128" role="img" aria-label="Arcanum">
  <rect width="128" height="128" fill="{HEX_OBSIDIAN}" />

  <!-- Outer engraved plate hairline & corner astrolabe ticks -->
  <rect x="7" y="7" width="114" height="114" fill="none" stroke="{HEX_GOLD}" stroke-width="1.6" stroke-opacity="0.72" />
  <path d="M7 19 V7 H19 M109 7 H121 V19 M121 109 V121 H109 M19 121 H7 V109" fill="none" stroke="{HEX_GOLD}" stroke-width="2.4" stroke-linecap="square" />

  <!-- Subtle outer astrolabe ring & interlocking octagram squares -->
  <circle cx="64" cy="64" r="46.5" fill="none" stroke="{HEX_GOLD}" stroke-width="1.25" stroke-opacity="0.46" />
  <polygon points="{sq_a}" fill="none" stroke="{HEX_GOLD}" stroke-width="1.5" stroke-opacity="0.68" stroke-linejoin="miter" />
  <polygon points="{sq_b}" fill="none" stroke="{HEX_GOLD}" stroke-width="1.5" stroke-opacity="0.68" stroke-linejoin="miter" />

  <!-- Sharp 8-pointed alchemical star -->
  <polygon points="{octa_star}" fill="{HEX_OBSIDIAN}" stroke="{HEX_GOLD}" stroke-width="2.4" stroke-linejoin="miter" />

  <!-- Inner sanctuary ring -->
  <circle cx="64" cy="64" r="22.5" fill="{HEX_OBSIDIAN}" stroke="{HEX_GOLD}" stroke-width="1.75" />

  <!-- Luminous vellum crescent & central philosopher's diamond -->
  <path d="{crescent_d}" fill="{HEX_VELLUM}" />
  <polygon points="{diamond}" fill="{HEX_VELLUM}" />
</svg>
"""


def render_mark_raster(target_size: int, compact: bool = False) -> Image.Image:
    """
    Render the exact brand mark geometry via 4x supersampled Pillow vector primitives.
    When `compact=True` (used for 16/32/48px favicon frames), strokes are boosted
    and fine secondary rings are omitted so tiny pixels remain razor-sharp.
    """
    ss = 8 if target_size <= 48 else 4
    canvas_size = target_size * ss
    scale = canvas_size / 128.0
    cx = cy = canvas_size / 2.0

    img = Image.new("RGBA", (canvas_size, canvas_size), (*RGB_OBSIDIAN, 255))
    draw = ImageDraw.Draw(img)

    def sc(val: float) -> float:
        return val * scale

    def sw(val: float) -> int:
        mult = 1.45 if compact else 1.0
        return max(ss, round(val * scale * mult))

    gold_full = (*RGB_GOLD, 255)
    gold_mid = (*RGB_GOLD, 180)
    gold_soft = (*RGB_GOLD, 122)
    obsidian = (*RGB_OBSIDIAN, 255)
    vellum = (*RGB_VELLUM, 255)

    # Outer plate hairline & corner ticks
    if not compact:
        pad = sc(7.0)
        draw.rectangle((pad, pad, canvas_size - pad, canvas_size - pad), outline=gold_mid, width=sw(1.6))
        tick = sc(12.0)
        w_tick = sw(2.4)
        for bx, by, dx, dy in [
            (pad, pad, 1, 1),
            (canvas_size - pad, pad, -1, 1),
            (pad, canvas_size - pad, 1, -1),
            (canvas_size - pad, canvas_size - pad, -1, -1),
        ]:
            draw.line((bx, by, bx + dx * tick, by), fill=gold_full, width=w_tick)
            draw.line((bx, by, bx, by + dy * tick), fill=gold_full, width=w_tick)
    else:
        pad = sc(4.5)
        draw.rectangle((pad, pad, canvas_size - pad, canvas_size - pad), outline=gold_mid, width=sw(2.2))

    # Astrolabe ring & interlocking octagram squares
    if not compact:
        r_ring = sc(46.5)
        draw.ellipse((cx - r_ring, cy - r_ring, cx + r_ring, cy + r_ring), outline=gold_soft, width=sw(1.25))

    sq_rad = sc(44.0 if compact else 41.0)
    for rot in (0.0, 45.0):
        pts = regular_poly_points(cx, cy, 4, sq_rad, rot)
        draw.line(pts + [pts[0]], fill=gold_mid, width=sw(1.6))

    # 8-pointed alchemical star
    star_pts = star_points(
        cx,
        cy,
        8,
        sc(54.0 if compact else 50.0),
        sc(21.0 if compact else 19.5),
        -90.0,
    )
    draw.polygon(star_pts, fill=obsidian)
    draw.line(star_pts + [star_pts[0]], fill=gold_full, width=sw(2.5), joint="curve")

    # Inner sanctuary circle
    r_sanc = sc(24.5 if compact else 22.5)
    draw.ellipse(
        (cx - r_sanc, cy - r_sanc, cx + r_sanc, cy + r_sanc),
        fill=obsidian,
        outline=gold_full,
        width=sw(1.9),
    )

    # Luminous vellum crescent
    outer_mask = Image.new("L", (canvas_size, canvas_size), 0)
    r_co = sc(16.6 if compact else 15.2)
    cy_co = sc(67.2 if compact else 66.8)
    ImageDraw.Draw(outer_mask).ellipse(
        (cx - r_co, cy_co - r_co, cx + r_co, cy_co + r_co),
        fill=255,
    )

    cut_mask = Image.new("L", (canvas_size, canvas_size), 0)
    r_ci = sc(14.3 if compact else 13.4)
    cy_ci = sc(60.8 if compact else 61.2)
    ImageDraw.Draw(cut_mask).ellipse(
        (cx - r_ci, cy_ci - r_ci, cx + r_ci, cy_ci + r_ci),
        fill=255,
    )
    cres_mask = ImageChops.subtract(outer_mask, cut_mask)
    cres_layer = Image.new("RGBA", (canvas_size, canvas_size), vellum)
    cres_layer.putalpha(cres_mask)
    img = Image.alpha_composite(img, cres_layer)
    draw = ImageDraw.Draw(img)

    # Central philosopher's diamond
    dy_top = sc(46.5 if compact else 48.0)
    dy_mid = sc(56.2 if compact else 56.8)
    dy_bot = sc(65.9 if compact else 65.6)
    dx_half = sc(7.5 if compact else 6.6)
    draw.polygon(
        [
            (cx, dy_top),
            (cx + dx_half, dy_mid),
            (cx, dy_bot),
            (cx - dx_half, dy_mid),
        ],
        fill=vellum,
    )

    return img.resize((target_size, target_size), resample=Image.Resampling.LANCZOS)


def main() -> None:
    BRAND_DIR.mkdir(parents=True, exist_ok=True)
    PUBLIC_DIR.mkdir(parents=True, exist_ok=True)

    svg_path = BRAND_DIR / "mark.svg"
    svg_path.write_text(build_mark_svg(), encoding="utf-8")
    print(f"Wrote {svg_path.relative_to(ROOT)} ({svg_path.stat().st_size} B)")

    png_targets = [
        (PUBLIC_DIR / "apple-touch-icon.png", 180),
        (PUBLIC_DIR / "icon-192.png", 192),
        (PUBLIC_DIR / "icon-512.png", 512),
    ]
    for path, px in png_targets:
        icon = render_mark_raster(px, compact=False).convert("RGB")
        icon.save(path, format="PNG", optimize=True)
        print(f"Wrote {path.relative_to(ROOT)} ({px}x{px}, {path.stat().st_size} B)")

    # Multi-size favicon.ico (16x16, 32x32, 48x48) from compact high-contrast render
    ico_path = PUBLIC_DIR / "favicon.ico"
    ico_master = render_mark_raster(256, compact=True)
    ico_master.save(
        ico_path,
        format="ICO",
        sizes=[(16, 16), (32, 32), (48, 48)],
    )
    print(f"Wrote {ico_path.relative_to(ROOT)} (16/32/48 multi-size, {ico_path.stat().st_size} B)")


if __name__ == "__main__":
    main()
