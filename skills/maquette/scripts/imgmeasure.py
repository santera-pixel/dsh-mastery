#!/usr/bin/env python
"""imgmeasure.py - measure pixels in a shipped render. Pillow only.

Every number this prints is measured from the file, not estimated:

    luma = 0.2126 R + 0.7152 G + 0.0722 B

on the sRGB-encoded 0-255 channel values. That is the number the three craft
skills call an "sRGB luminance unit", so a delta printed here can be compared
against their thresholds directly.

Commands (all take the image path first):

    size      IMAGE
    point     IMAGE X Y
    rect      IMAGE X Y W H
    sep       IMAGE --a X Y W H --b X Y W H
    autosep   IMAGE [--corner 12] [--lo 8]
    outline   IMAGE [--corner 12] [--lo 8] [--step 3] [--threshold 25]
    hist      IMAGE [--rect X Y W H] [--bins 10]
    dist      IMAGE X1 Y1 X2 Y2 [--subject-height PX]
    crops      IMAGE --box X Y W H --scale 4 --out PATH
    pxm       IMAGE --subject-px 380 --subject-m 0.55

Output is key=value lines, one per measurement, so a report can quote it
verbatim. Exit code is 1 on bad input: a measurement that cannot be taken is
reported, never guessed.

Notes that matter when reading the numbers:

- `autosep` takes the background from the four corner patches. Run it on the
  shipped, downscaled render, not on the editor-size one: downscaling averages
  the edge and is the harshest honest test of edge separation.
- `outline` is the one that catches a subject whose mid-tone clears 25 while a
  third of its rim does not: for every boundary pixel it compares 3 px inside
  against 3 px outside, and prints the median plus the share under the
  threshold. Quote both; the median alone hides a dark side.
- `rect` prints p05/p50/p95 as well as the mean, because a mean hides a dark
  eye socket beside a bright brow. Quote the percentiles when you quote the
  mean.
- `crops` upscales nearest-neighbour on purpose. Bilinear invents intermediate
  values that are not in the file.
- A patch under about 200 px is not a patch: noise and antialiasing move its
  mean by several units. Use 12x12 (144 px) at the very smallest on a 160 px
  image and say the size you used.
"""

from __future__ import annotations

import argparse
import sys

from PIL import Image


def luma(r: float, g: float, b: float) -> float:
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def rgb_pixels(img: Image.Image) -> list:
    """Every pixel as an (r, g, b) int triple, from a byte buffer.

    Reading the buffer rather than Image.getdata() keeps this working across
    Pillow versions: getdata() is deprecated from Pillow 12.
    """
    rgb = img.convert("RGB")
    data = rgb.tobytes()
    return [(data[i], data[i + 1], data[i + 2]) for i in range(0, len(data), 3)]


def load(path: str) -> Image.Image:
    try:
        img = Image.open(path)
    except FileNotFoundError:
        die(f"no such file: {path}")
    if img.mode not in ("RGB", "RGBA", "L"):
        img = img.convert("RGB")
    return img


def die(msg: str) -> None:
    print(f"error: {msg}")
    sys.exit(1)


def check_box(img: Image.Image, x: int, y: int, w: int, h: int) -> None:
    W, H = img.size
    if w <= 0 or h <= 0:
        die(f"box has no area: w={w} h={h}")
    if x < 0 or y < 0 or x + w > W or y + h > H:
        die(f"box {x},{y},{w},{h} is outside the {W}x{H} image")


def patch_stats(img: Image.Image, x: int, y: int, w: int, h: int, label: str = "patch") -> dict:
    check_box(img, x, y, w, h)
    rgb = img.convert("RGB")
    box = rgb.crop((x, y, x + w, y + h))
    px = rgb_pixels(box)
    lum = [luma(r, g, b) for (r, g, b) in px]
    n = len(lum)
    sr = sum(p[0] for p in px) / n
    sg = sum(p[1] for p in px) / n
    sb = sum(p[2] for p in px) / n
    s = sorted(lum)
    return {
        "label": label,
        "box": f"{x},{y},{w},{h}",
        "px": n,
        "rgb": (round(sr, 1), round(sg, 1), round(sb, 1)),
        "luma": round(luma(sr, sg, sb), 1),
        "p05": round(s[n // 20], 1),
        "p50": round(s[n // 2], 1),
        "p95": round(s[min(n - 1, (n * 19) // 20)], 1),
        "min": round(s[0], 1),
        "max": round(s[-1], 1),
        "sd": round((sum((v - (sum(lum) / n)) ** 2 for v in lum) / n) ** 0.5, 1),
    }


def report(st: dict) -> None:
    print(f"{st['label']}_box={st['box']} px={st['px']}")
    print(f"{st['label']}_rgb={st['rgb'][0]},{st['rgb'][1]},{st['rgb'][2]}")
    print(f"{st['label']}_luma={st['luma']}")
    print(f"{st['label']}_p05={st['p05']} {st['label']}_p50={st['p50']} {st['label']}_p95={st['p95']}")
    print(f"{st['label']}_min={st['min']} {st['label']}_max={st['max']} {st['label']}_sd={st['sd']}")


def cmd_outline(a) -> None:
    """Edge separation around the whole silhouette.

    The mid-tone delta can pass while the lit rim of the subject sits close to the ground, so the
    outline is measured separately: for every boundary pixel, compare the value `step` pixels inside
    the silhouette with the value `step` pixels outside it, along the outward normal (up, down, left,
    right, and the four diagonals, when the pixel really is background there).
    """
    img = load(a.image).convert("RGB")
    W, H = img.size
    c = a.corner
    bg_vals = []
    for (x, y) in [(0, 0), (W - c, 0), (0, H - c), (W - c, H - c)]:
        for (r, g, b) in rgb_pixels(img.crop((x, y, x + c, y + c))):
            bg_vals.append(luma(r, g, b))
    bg = sum(bg_vals) / len(bg_vals)
    lum = [luma(r, g, b) for (r, g, b) in rgb_pixels(img)]
    mask = [abs(v - bg) >= a.lo for v in lum]

    def at(x, y):
        return lum[y * W + x]

    def inside(x, y):
        return 0 <= x < W and 0 <= y < H and mask[y * W + x]

    dirs = [(1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1)]
    deltas = []
    for y in range(H):
        for x in range(W):
            if not inside(x, y):
                continue
            for (dx, dy) in dirs:
                if inside(x + dx, y + dy):
                    continue
                ix, iy = x - dx * a.step, y - dy * a.step
                ox, oy = x + dx * a.step, y + dy * a.step
                if not (0 <= ix < W and 0 <= iy < H and 0 <= ox < W and 0 <= oy < H):
                    continue
                deltas.append(abs(at(ix, iy) - at(ox, oy)))
    if not deltas:
        die("no silhouette found: the whole image looks like background at this threshold")
    s = sorted(deltas)
    under = 100.0 * sum(1 for v in deltas if v < a.threshold) / len(deltas)
    print(f"image={a.image} {W}x{H}")
    print(f"bg_corner={c}px luma={round(bg, 1)}")
    print(f"outline_samples={len(deltas)} in={a.step}px out={a.step}px")
    print(f"outline_median={round(s[len(s) // 2], 1)} p10={round(s[len(s) // 10], 1)} p90={round(s[(len(s) * 9) // 10], 1)}")
    print(f"outline_under_{int(a.threshold)}={round(under, 1)}%")
    if under > 25:
        print(f"warning: more than a quarter of the outline is under {int(a.threshold)} units, so the silhouette softens when downscaled")


def cmd_size(a) -> None:
    img = load(a.image)
    print(f"image={a.image}")
    print(f"width={img.size[0]} height={img.size[1]} mode={img.mode}")


def cmd_point(a) -> None:
    img = load(a.image).convert("RGB")
    W, H = img.size
    if not (0 <= a.x < W and 0 <= a.y < H):
        die(f"point {a.x},{a.y} is outside the {W}x{H} image")
    r, g, b = img.getpixel((a.x, a.y))
    print(f"point={a.x},{a.y}")
    print(f"rgb={r},{g},{b}")
    print(f"luma={round(luma(r, g, b), 1)}")


def cmd_rect(a) -> None:
    img = load(a.image)
    report(patch_stats(img, a.x, a.y, a.w, a.h, "rect"))


def cmd_sep(a) -> None:
    img = load(a.image)
    pa = patch_stats(img, a.a[0], a.a[1], a.a[2], a.a[3], "a")
    pb = patch_stats(img, a.b[0], a.b[1], a.b[2], a.b[3], "b")
    report(pa)
    report(pb)
    print(f"delta_luma={round(abs(pa['luma'] - pb['luma']), 1)}")


def cmd_autosep(a) -> None:
    img = load(a.image).convert("RGB")
    W, H = img.size
    c = a.corner
    if c * 2 >= min(W, H):
        die("corner patch is bigger than the image")
    corners = [(0, 0), (W - c, 0), (0, H - c), (W - c, H - c)]
    vals = []
    for (x, y) in corners:
        for (r, g, b) in rgb_pixels(img.crop((x, y, x + c, y + c))):
            vals.append(luma(r, g, b))
    bg = sum(vals) / len(vals)
    bg_sd = (sum((v - bg) ** 2 for v in vals) / len(vals)) ** 0.5
    lum = [luma(r, g, b) for (r, g, b) in rgb_pixels(img)]
    mask = [v for v in lum if abs(v - bg) >= a.lo]
    if not mask:
        die("no pixel differs from the background by the given threshold")
    srt = sorted(mask)
    subj = srt[len(srt) // 2]
    frac = 100.0 * len(mask) / len(lum)
    print(f"image={a.image} {W}x{H}")
    print(f"bg_corner={c}px luma={round(bg, 1)} sd={round(bg_sd, 1)}")
    print(f"subject_px={len(mask)} frac={round(frac, 1)}%")
    print(f"subject_luma_median={round(subj, 1)} p10={round(srt[len(srt) // 10], 1)} p90={round(srt[(len(srt) * 9) // 10], 1)}")
    print(f"delta_luma={round(abs(subj - bg), 1)}")
    if bg_sd > 4:
        print("warning: corner sd is over 4, so the background is not flat or the corners are occupied")
    if not (2 <= frac <= 92):
        print("warning: subject fraction is outside 2-92%, so the mask threshold is probably wrong")


def cmd_hist(a) -> None:
    img = load(a.image).convert("RGB")
    if a.rect:
        x, y, w, h = a.rect
        check_box(img, x, y, w, h)
        region = img.crop((x, y, x + w, y + h))
    else:
        region = img
    lum = [luma(r, g, b) for (r, g, b) in rgb_pixels(region)]
    n = len(lum)
    lo, hi = min(lum), max(lum)
    bins = a.bins
    width = (hi - lo) / bins if hi > lo else 1.0
    counts = [0] * bins
    for v in lum:
        i = min(bins - 1, int((v - lo) / width))
        counts[i] += 1
    print(f"hist_px={n} lo={round(lo, 1)} hi={round(hi, 1)} bins={bins}")
    for i, c in enumerate(counts):
        left = lo + i * width
        print(f"bin_{i}=[{round(left, 1)},{round(left + width, 1)}) {100.0 * c / n:.1f}%")


def cmd_dist(a) -> None:
    d = ((a.x2 - a.x1) ** 2 + (a.y2 - a.y1) ** 2) ** 0.5
    print(f"from={a.x1},{a.y1} to={a.x2},{a.y2}")
    print(f"distance_px={round(d, 1)} dx={a.x2 - a.x1} dy={a.y2 - a.y1}")
    if a.subject_height:
        print(f"pct_of_subject_height={round(100.0 * d / a.subject_height, 2)}%")
    else:
        print("pct_of_subject_height=unknown (pass --subject-height to get it)")


def cmd_crops(a) -> None:
    img = load(a.image).convert("RGB")
    x, y, w, h = a.box
    check_box(img, x, y, w, h)
    if a.scale < 1:
        die("scale must be 1 or more")
    out = img.crop((x, y, x + w, y + h)).resize((w * a.scale, h * a.scale), Image.NEAREST)
    out.save(a.out)
    print(f"crop_box={x},{y},{w},{h} scale={a.scale} out={a.out}")
    print(f"out_size={out.size[0]}x{out.size[1]} (nearest neighbour: no invented values)")


def cmd_pxm(a) -> None:
    if a.subject_m <= 0:
        die("subject_m must be positive")
    pxm = a.subject_px / a.subject_m
    print(f"px_per_metre={round(pxm, 1)}")
    for mm in (1, 2, 5, 10, 20, 50):
        print(f"feature_{mm}mm_px={round(pxm * mm / 1000.0, 2)}")


def main() -> None:
    p = argparse.ArgumentParser(description="measure pixels in a rendered image")
    sub = p.add_subparsers(dest="cmd", required=True)

    s = sub.add_parser("size", help="image dimensions")
    s.add_argument("image")
    s.set_defaults(fn=cmd_size)

    s = sub.add_parser("point", help="one pixel")
    s.add_argument("image")
    s.add_argument("x", type=int)
    s.add_argument("y", type=int)
    s.set_defaults(fn=cmd_point)

    s = sub.add_parser("rect", help="rectangle patch statistics")
    s.add_argument("image")
    s.add_argument("x", type=int)
    s.add_argument("y", type=int)
    s.add_argument("w", type=int)
    s.add_argument("h", type=int)
    s.set_defaults(fn=cmd_rect)

    s = sub.add_parser("sep", help="separation between two patches")
    s.add_argument("image")
    s.add_argument("--a", nargs=4, type=int, required=True, metavar=("X", "Y", "W", "H"))
    s.add_argument("--b", nargs=4, type=int, required=True, metavar=("X", "Y", "W", "H"))
    s.set_defaults(fn=cmd_sep)

    s = sub.add_parser("autosep", help="subject versus corner background")
    s.add_argument("image")
    s.add_argument("--corner", type=int, default=12)
    s.add_argument("--lo", type=float, default=8.0)
    s.set_defaults(fn=cmd_autosep)

    s = sub.add_parser("outline", help="separation around the whole silhouette")
    s.add_argument("image")
    s.add_argument("--corner", type=int, default=12)
    s.add_argument("--lo", type=float, default=8.0)
    s.add_argument("--step", type=int, default=3)
    s.add_argument("--threshold", type=float, default=25.0)
    s.set_defaults(fn=cmd_outline)

    s = sub.add_parser("hist", help="luminance histogram")
    s.add_argument("image")
    s.add_argument("--rect", nargs=4, type=int, metavar=("X", "Y", "W", "H"))
    s.add_argument("--bins", type=int, default=10)
    s.set_defaults(fn=cmd_hist)

    s = sub.add_parser("dist", help="pixel distance between two points")
    s.add_argument("image")
    s.add_argument("x1", type=int)
    s.add_argument("y1", type=int)
    s.add_argument("x2", type=int)
    s.add_argument("y2", type=int)
    s.add_argument("--subject-height", type=int, default=0)
    s.set_defaults(fn=cmd_dist)

    s = sub.add_parser("crops", help="nearest-neighbour upscale crop for reading a feature")
    s.add_argument("image")
    s.add_argument("--box", nargs=4, type=int, required=True, metavar=("X", "Y", "W", "H"))
    s.add_argument("--scale", type=int, default=4)
    s.add_argument("--out", required=True)
    s.set_defaults(fn=cmd_crops)

    s = sub.add_parser("pxm", help="pixels per metre and feature resolution")
    s.add_argument("image")
    s.add_argument("--subject-px", type=int, required=True)
    s.add_argument("--subject-m", type=float, required=True)
    s.set_defaults(fn=cmd_pxm)

    a = p.parse_args()
    a.fn(a)


if __name__ == "__main__":
    main()
