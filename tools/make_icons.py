#!/usr/bin/env python3
"""Generate the extension's toolbar icons (pure stdlib, no dependencies).

Draws a flat dark tile with a green "❯" prompt chevron and an orange cursor
bar — the two signature tokens of the terminal palette. Renders each size
independently in a 128-unit coordinate space, so every icon stays crisp.

Usage: python3 tools/make_icons.py
"""

import math
import os
import struct
import zlib

BG = (20, 20, 24, 255)       # #141418 tile
BORDER = (62, 62, 70, 255)   # #3e3e46 ring
CHEVRON = (127, 216, 143, 255)  # #7fd88f inline-code green
CURSOR = (245, 167, 66, 255)    # #f5a742 bold orange

SIZES = (16, 32, 48, 128)


def rounded_rect_sd(px, py, cx, cy, half, r):
    """Signed distance to a rounded rectangle (negative inside)."""
    qx = abs(px - cx) - (half - r)
    qy = abs(py - cy) - (half - r)
    ox = max(qx, 0.0)
    oy = max(qy, 0.0)
    return math.hypot(ox, oy) + min(max(qx, qy), 0.0) - r


def segment_sd(px, py, x1, y1, x2, y2):
    """Distance from point to segment (x1,y1)-(x2,y2)."""
    vx, vy = x2 - x1, y2 - y1
    wx, wy = px - x1, py - y1
    length = vx * vx + vy * vy
    t = 0.0 if length == 0 else max(0.0, min(1.0, (wx * vx + wy * vy) / length))
    return math.hypot(wx - t * vx, wy - t * vy)


def pixel(fx, fy):
    """Color of one pixel center, coordinates in the 128-unit space."""
    sd = rounded_rect_sd(fx, fy, 64, 64, half=56, r=20)
    if sd > 1.6:
        return (0, 0, 0, 0)
    color = BORDER if abs(sd) <= 1.2 else BG
    d = min(
        segment_sd(fx, fy, 40, 42, 70, 64),
        segment_sd(fx, fy, 70, 64, 40, 86),
    )
    if d <= 3.2:
        color = CHEVRON
    if 78 <= fx <= 94 and 88 <= fy <= 95:
        color = CURSOR
    return color


def render(size):
    scale = 128.0 / size
    return [
        [pixel((x + 0.5) * scale, (y + 0.5) * scale) for x in range(size)]
        for y in range(size)
    ]


def write_png(path, pixels):
    height = len(pixels)
    width = len(pixels[0])
    raw = b"".join(
        b"\x00" + b"".join(struct.pack("4B", *p) for p in row) for row in pixels
    )

    def chunk(tag, data):
        body = struct.pack(">I", len(data)) + tag + data
        return body + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    png = (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0))
        + chunk(b"IDAT", zlib.compress(raw, 9))
        + chunk(b"IEND", b"")
    )
    with open(path, "wb") as fh:
        fh.write(png)


def main():
    here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    icons = os.path.join(here, "icons")
    os.makedirs(icons, exist_ok=True)
    for size in SIZES:
        path = os.path.join(icons, f"icon{size}.png")
        write_png(path, render(size))
        print(f"wrote {path}")


if __name__ == "__main__":
    main()
