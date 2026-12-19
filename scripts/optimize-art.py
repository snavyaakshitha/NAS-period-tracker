#!/usr/bin/env python3
"""Turn generated PNGs into the app's optimized images.

Usage:  python3 -I scripts/optimize-art.py <folder-with-pngs>
(Clean each generated PNG first with scripts/clean-cutout.py; keep the original in art-src/original/.)

For each <stem>.png it writes public/art/<stem>-m.webp (longest side 768 px, phones)
and public/art/<stem>-l.webp (longest side 1536 px, large phones and tablets),
keeping transparency. Then set `ready: true` for that entry in src/art/registry.ts
after re-measuring its hotspots and checking the anatomy (see docs/image-assets.md).
"""
import pathlib, sys
from PIL import Image

OUT = pathlib.Path(__file__).resolve().parent.parent / 'public' / 'art'
SIZES = {'m': 768, 'l': 1536}

def main(src: str) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    pngs = sorted(pathlib.Path(src).glob('*.png'))
    if not pngs:
        sys.exit(f'No .png files in {src}')
    for p in pngs:
        im = Image.open(p)
        im = im.convert('RGBA') if im.mode in ('RGBA', 'LA', 'P') else im.convert('RGB')
        for tag, side in SIZES.items():
            scale = min(1.0, side / max(im.size))
            out = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS) if scale < 1 else im
            dest = OUT / f'{p.stem}-{tag}.webp'
            out.save(dest, 'WEBP', quality=82, method=6)
            print(f'{dest.name}: {out.width}x{out.height}, {dest.stat().st_size // 1024} KB')

if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else '.')
