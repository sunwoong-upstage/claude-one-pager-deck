#!/usr/bin/env python3
"""Generate a QR code PNG for a URL.

Uses `segno` (pure-Python, no native deps). Intended to be run via uv so the
dependency is fetched on demand without polluting the environment:

    uv run --with segno scripts/qr.py "https://demo.example.com" images/qr-demo.png

Args:
    1. url        the link to encode
    2. out_path   where to write the PNG (parent dirs are created)

Options (optional 3rd arg = scale, 4th = dark hex color):
    scale   pixel size per module (default 10 -> ~330px, crisp when scaled)
    dark    foreground color hex like "#1a1a2e" (default black)

The QR is rendered with a generous quiet zone (border=2) and high error
correction (H) so it still scans when a logo/label sits beside it or when the
poster is printed small.
"""
import sys
import os

try:
    import segno
except ModuleNotFoundError:
    sys.stderr.write(
        "segno not found. Run this script via:\n"
        "  uv run --with segno scripts/qr.py <url> <out.png>\n"
    )
    sys.exit(1)


def main():
    if len(sys.argv) < 3:
        sys.stderr.write("usage: qr.py <url> <out.png> [scale] [dark_hex]\n")
        sys.exit(2)

    url = sys.argv[1]
    out_path = sys.argv[2]
    scale = int(sys.argv[3]) if len(sys.argv) > 3 else 10
    dark = sys.argv[4] if len(sys.argv) > 4 else "#000000"

    os.makedirs(os.path.dirname(os.path.abspath(out_path)) or ".", exist_ok=True)

    # error="h" => up to 30% recovery, robust for print + small sizes.
    qr = segno.make(url, error="h")
    qr.save(out_path, scale=scale, border=2, dark=dark, light=None)
    sys.stderr.write(f"wrote {out_path} ({url})\n")


if __name__ == "__main__":
    main()
