#!/usr/bin/env python3
"""Erzeugt die Erweiterungs-Icons (16/32/48/128 PNG) ohne Abhängigkeiten.

Die PNGs liegen nicht im Repository, weil sie Binärdateien sind.
Vor dem Laden der Erweiterung einmal ausführen:

    python3 tools/generate_icons.py

Motiv: Keks mit rotem Verbotsschild-Strich.
"""
import math
import struct
import zlib
from pathlib import Path

SIZES = (16, 32, 48, 128)
OUT = Path(__file__).resolve().parent.parent / "icons"


def pixel(x, y, n):
    # Koordinaten auf -1..1 normieren
    cx = (x + 0.5) / n * 2 - 1
    cy = (y + 0.5) / n * 2 - 1
    r = math.hypot(cx, cy)
    # Verbotsschild: roter Ring und Diagonalstrich
    if 0.82 < r < 0.98:
        return (198, 40, 40, 255)
    if r < 0.98 and abs(cx + cy) < 0.13:
        return (198, 40, 40, 255)
    # Keks
    if r < 0.72:
        chips = [(-0.3, -0.25), (0.25, -0.35), (0.05, 0.1), (-0.35, 0.3), (0.38, 0.32)]
        for hx, hy in chips:
            if math.hypot(cx - hx, cy - hy) < 0.11:
                return (101, 67, 33, 255)
        return (210, 160, 95, 255)
    return (0, 0, 0, 0)


def png(n):
    raw = b""
    for y in range(n):
        raw += b"\x00" + b"".join(bytes(pixel(x, y, n)) for x in range(n))

    def chunk(tag, data):
        c = struct.pack(">I", len(data)) + tag + data
        return c + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", n, n, 8, 6, 0, 0, 0)
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr)
            + chunk(b"IDAT", zlib.compress(raw)) + chunk(b"IEND", b""))


def main():
    OUT.mkdir(exist_ok=True)
    for n in SIZES:
        (OUT / f"icon{n}.png").write_bytes(png(n))
        print(f"icons/icon{n}.png")


if __name__ == "__main__":
    main()
