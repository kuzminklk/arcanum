#!/usr/bin/env python3
"""Generate pixel-grid-aligned 160×240 (exact 2:3) silent animated WebP clips for
Magician Aurelius (`public/brand/aurelius-anim-{fire,galaxy,cosmos,orb}.webp`)
from the 4 vertical 720×1280 source MP4 animations using GStreamer + Pillow.

All 4 clips are cropped to the exact shared stone-archway & altar geometry
`(0, 60, 720, 1140)` matching the 5 canonical pose plates in `scripts/sources/`
so switching between pose sprite frames and live spell animations produces zero
camera jump, zero audio conflict with the lo-fi music player, and 100% native
playback inside browsers and Telegram Mini App WebViews.
"""

from __future__ import annotations

import argparse
import shutil
import subprocess
import tempfile
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
BRAND_DIR = ROOT / "public" / "brand"

# Exact 2:3 archway-aligned crop on 720×1280 vertical animations
VIDEO_CROP_TOP = 60
VIDEO_CROP_BOTTOM = 140  # 1280 - 60 - 140 = 1080 -> 720×1080 (exact 2:3)
TARGET_W = 160
TARGET_H = 240
FPS = 12
FRAME_DURATION_MS = round(1000 / FPS)  # 83ms

CLIPS: list[tuple[str, str]] = [
    ("aurelius-anim-fire.webp", "Make_an_animation_f4d5ff5e.mp4"),
    ("aurelius-anim-galaxy.webp", "Make_an_animation_cda7ef65.mp4"),
    ("aurelius-anim-cosmos.webp", "Make_an_animation_665e8c4d.mp4"),
    ("aurelius-anim-orb.webp", "Make_an_animation_8c834f21.mp4"),
]


def convert_clip(src_mp4: Path, dst_webp: Path) -> None:
    if not src_mp4.exists():
        raise FileNotFoundError(f"Missing source MP4: {src_mp4}")

    with tempfile.TemporaryDirectory(prefix="arcanum_anim_") as tmp:
        tmp_dir = Path(tmp)
        pattern = str(tmp_dir / "frame_%03d.png")
        cmd = [
            "gst-launch-1.0",
            "-q",
            "filesrc",
            f"location={src_mp4}",
            "!",
            "decodebin",
            "!",
            "videoconvert",
            "!",
            "videocrop",
            f"top={VIDEO_CROP_TOP}",
            f"bottom={VIDEO_CROP_BOTTOM}",
            "!",
            "videorate",
            "!",
            f"video/x-raw,framerate={FPS}/1",
            "!",
            "pngenc",
            "!",
            "multifilesink",
            f"location={pattern}",
        ]
        subprocess.run(cmd, check=True)

        png_files = sorted(tmp_dir.glob("frame_*.png"))
        if not png_files:
            raise RuntimeError(f"No frames extracted from {src_mp4}")

        frames = [
            Image.open(p).convert("RGB").resize((TARGET_W, TARGET_H), Image.Resampling.LANCZOS)
            for p in png_files
        ]

        dst_webp.parent.mkdir(parents=True, exist_ok=True)
        frames[0].save(
            dst_webp,
            format="WEBP",
            save_all=True,
            append_images=frames[1:],
            duration=FRAME_DURATION_MS,
            loop=0,
            quality=76,
            method=4,
        )
        size_kib = dst_webp.stat().st_size // 1024
        print(f"✔ {dst_webp.relative_to(ROOT)}: {len(frames)} frames @ {FPS}fps ({TARGET_W}×{TARGET_H}, {size_kib} KiB)")


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate pixel-aligned animated WebP clips for Magician Aurelius.")
    parser.add_argument(
        "--source-dir",
        type=Path,
        default=Path.home() / "Downloads" / "magician",
        help="Directory containing Make_an_animation_*.mp4 source files",
    )
    args = parser.parse_args()

    if not shutil.which("gst-launch-1.0"):
        raise RuntimeError("gst-launch-1.0 is required to extract animation frames from MP4 sources.")

    for out_name, src_name in CLIPS:
        convert_clip(args.source_dir / src_name, BRAND_DIR / out_name)


if __name__ == "__main__":
    main()
