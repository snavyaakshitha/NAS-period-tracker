#!/usr/bin/env python3
"""Clean an AI-generated cut-out before it goes into the app.

Usage:  python3 -I scripts/clean-cutout.py <in.png> <out.png> [--keep-largest N]

Generated PNGs often come back with a hazy, half-transparent glow around the subject and a
red or yellow fringe where the background was removed. This script:
  1. keeps only the solid subject (alpha >= 200) and drops stray specks,
  2. fills small pin-holes inside it (but not real gaps, like the space inside the fallopian tubes),
  3. makes the subject fully opaque with a soft 1-2 px edge,
  4. replaces the colour of the outer 3 px with the nearest colour from inside (removes fringes).
The source PNG is never changed. Needs numpy and scipy.
"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd


def clean(src: str, dst: str, keep: int = 0) -> None:
    im = Image.open(src).convert('RGBA')
    px = np.asarray(im).astype(np.float32)
    rgb, a = px[..., :3], px[..., 3]

    solid = a >= 200
    lab, n = nd.label(solid)
    sizes = nd.sum(solid, lab, range(1, n + 1))
    order = np.argsort(sizes)[::-1]
    big = sizes[order[0]] if n else 0
    ids = [i + 1 for i in order if sizes[i] >= big * 0.01]
    if keep:
        ids = ids[:keep]
    mask = np.isin(lab, ids)

    # Fill pin-holes only (< 0.05% of the image), keep real gaps transparent.
    holes = nd.binary_fill_holes(mask) & ~mask
    hl, hn = nd.label(holes)
    if hn:
        hs = nd.sum(holes, hl, range(1, hn + 1))
        small = [i + 1 for i, s in enumerate(hs) if s < mask.size * 0.0005]
        mask |= np.isin(hl, small)

    # Defringe: colour of the outer 3 px comes from the nearest pixel deeper inside.
    inner = nd.binary_erosion(mask, iterations=3)
    if inner.any():
        _, (iy, ix) = nd.distance_transform_edt(~inner, return_indices=True)
        edge = mask & ~inner
        rgb[edge] = rgb[iy[edge], ix[edge]]

    # Soft edge: erode 1 px, blur ~1 px.
    soft = nd.gaussian_filter(nd.binary_erosion(mask, iterations=1).astype(np.float32), 1.0)
    alpha = np.clip(soft * 255, 0, 255)
    alpha[~nd.binary_dilation(mask, iterations=2)] = 0

    out = np.dstack([np.clip(rgb, 0, 255), alpha]).astype(np.uint8)
    Image.fromarray(out, 'RGBA').save(dst, optimize=True)
    kept = int(mask.sum())
    print(f'{dst}: kept {len(ids)} part(s), {kept * 100 / mask.size:.1f}% of the image is the subject')


if __name__ == '__main__':
    args = sys.argv[1:]
    k = 0
    if '--keep-largest' in args:
        i = args.index('--keep-largest'); k = int(args[i + 1]); del args[i:i + 2]
    clean(args[0], args[1], k)
