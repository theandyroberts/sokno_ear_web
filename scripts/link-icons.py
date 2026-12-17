#!/usr/bin/env python3
"""Cut a ChatGPT-made link mark out of its cream paper and two-tone it in Ear inks.

Usage: python3 scripts/link-icons.py <in.jpg|png> <out.png> [size]

Every pixel is classed by distance to cream (-> transparent), rust (-> rust) or
black (-> ink); in-between pixels keep partial alpha so the engraving's stipple
survives the cut. The mark is then cropped to its own bounds, padded square and
scaled to `size` px (default 160, four times the 2em it renders at, so it stays
crisp on a retina screen). Andy, 2026-12-16: the hand-coded SVG marks were
"simplistic and bland".
"""
import sys
from PIL import Image
import numpy as np

INK = np.array([0x17, 0x15, 0x12], float)
RUST = np.array([0xA9, 0x4A, 0x34], float)
CREAM = np.array([0xF3, 0xE8, 0xD2], float)

def main(src, dst, size=160):
    im = Image.open(src).convert("RGB")
    a = np.asarray(im, float)
    # sample the paper colour from the corners rather than trusting the hex
    h, w, _ = a.shape
    corners = np.concatenate([a[:20, :20].reshape(-1, 3), a[:20, -20:].reshape(-1, 3), a[-20:, :20].reshape(-1, 3), a[-20:, -20:].reshape(-1, 3)])
    paper = np.median(corners, axis=0)
    d_paper = np.linalg.norm(a - paper, axis=2)
    d_ink = np.linalg.norm(a - INK, axis=2)
    d_rust = np.linalg.norm(a - RUST, axis=2)
    # alpha: 0 on paper, 1 once a pixel is clearly away from it
    alpha = np.clip((d_paper - 28) / 60, 0, 1)
    # colour: nearer rust or nearer ink; a redness test keeps mid-tone hatch in ink
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    redness = r - (g + b) / 2
    is_rust = (d_rust < d_ink) & (redness > 28)
    out = np.zeros((h, w, 4), np.uint8)
    out[..., :3] = np.where(is_rust[..., None], RUST, INK).astype(np.uint8)
    out[..., 3] = (alpha * 255).astype(np.uint8)
    ys, xs = np.where(alpha > 0.5)
    if len(xs) == 0:
        sys.exit("nothing found on the paper")
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    crop = Image.fromarray(out).crop((x0, y0, x1, y1))
    side = max(crop.size)
    pad = int(side * 0.04)
    canvas = Image.new("RGBA", (side + 2 * pad, side + 2 * pad), (0, 0, 0, 0))
    canvas.paste(crop, (pad + (side - crop.width) // 2, pad + (side - crop.height) // 2))
    canvas = canvas.resize((size, size), Image.LANCZOS)
    canvas.save(dst, optimize=True)
    op = (np.asarray(canvas)[..., 3] > 127).mean()
    print(f"{dst}: {size}px, crop {x1-x0}x{y1-y0} of {w}x{h}, {op:.0%} covered")

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 160)
