"""Regenerate the YEDI UI GAME brand images (OG cards and PNG icons).

Run from the repo root with Pillow available:
    python3 scripts/generate-brand-images.py

The GitHub connector used for snapshot pushes only carries UTF-8 text, so the
PNG/ICO outputs of this script cannot be pushed through it; run the script and
commit the binaries through a normal Git checkout when they need to change.
The SVG favicon (public/favicon.svg) is hand-maintained and matches this art.
"""

import glob

from PIL import Image, ImageDraw, ImageFont

FONT_PATH = glob.glob(
    "node_modules/pretendard/**/PretendardVariable.ttf", recursive=True
)[0]

HERO = (34, 26, 94)
MARKER = (109, 74, 255)
ACCENT = (255, 92, 138)
SUNNY = (255, 176, 32)
WHITE = (255, 255, 255)
MUTED = (199, 194, 255)


def font(size, weight=700):
    face = ImageFont.truetype(FONT_PATH, size)
    try:
        face.set_variation_by_axes([weight])
    except Exception:
        pass
    return face


def play_card(draw, x, y, s):
    """Accent card behind, white card in front, violet play triangle."""
    draw.rounded_rectangle(
        [x + s * 0.22, y + s * 0.20, x + s * 0.94, y + s * 0.86],
        radius=s * 0.16,
        fill=ACCENT,
    )
    draw.rounded_rectangle(
        [x, y, x + s * 0.72, y + s * 0.66], radius=s * 0.16, fill=WHITE
    )
    cx, cy = x + s * 0.36, y + s * 0.33
    draw.polygon(
        [(cx - s * 0.10, cy - s * 0.14), (cx - s * 0.10, cy + s * 0.14), (cx + s * 0.15, cy)],
        fill=MARKER,
    )
    for dy in (-0.10, 0.10):
        draw.ellipse(
            [
                x + s * 0.58,
                y + s * (0.33 + dy) - s * 0.035,
                x + s * 0.65,
                y + s * (0.33 + dy) + s * 0.035,
            ],
            fill=(180, 175, 220),
        )


def icon(size, path):
    img = Image.new("RGB", (size, size), HERO)
    draw = ImageDraw.Draw(img)
    draw.ellipse([size * 0.55, -size * 0.35, size * 1.25, size * 0.35], fill=MARKER)
    draw.ellipse([-size * 0.3, size * 0.7, size * 0.35, size * 1.35], fill=ACCENT)
    play_card(draw, size * 0.16, size * 0.20, size * 0.72)
    img.save(path)


def og(path, title_lines, subtitle):
    width, height = 1200, 630
    img = Image.new("RGB", (width, height), HERO)
    draw = ImageDraw.Draw(img)
    draw.ellipse([820, -260, 1420, 340], fill=MARKER)
    draw.ellipse([-220, 380, 320, 920], fill=ACCENT)
    for gx in range(60, width, 48):
        for gy in range(50, height, 48):
            draw.ellipse([gx, gy, gx + 5, gy + 5], fill=(90, 80, 180))
    play_card(draw, 830, 150, 330)
    badge = "630 PATTERN QUEST"
    badge_font = font(30, 700)
    badge_width = draw.textlength(badge, font=badge_font)
    draw.rounded_rectangle([80, 86, 80 + badge_width + 44, 142], radius=28, fill=SUNNY)
    draw.text((102, 98), badge, font=badge_font, fill=(74, 47, 0))
    y = 185
    for line in title_lines:
        draw.text((80, y), line, font=font(96, 800), fill=WHITE)
        y += 118
    draw.text((82, y + 6), subtitle, font=font(38, 500), fill=MUTED)
    draw.text((82, height - 84), "YEDI UI GAME", font=font(36, 800), fill=WHITE)
    img.save(path)


if __name__ == "__main__":
    for size, path in [
        (512, "public/icon-512.png"),
        (192, "public/icon-192.png"),
        (180, "public/apple-touch-icon.png"),
        (32, "public/favicon-32x32.png"),
    ]:
        icon(size, path)
    favicon = Image.new("RGB", (256, 256), HERO)
    draw = ImageDraw.Draw(favicon)
    draw.ellipse([140, -90, 320, 90], fill=MARKER)
    play_card(draw, 40, 50, 185)
    favicon.save("public/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
    og(
        "public/og-image.png",
        ["UI 패턴,", "게임으로 외우기"],
        "상황을 보고 알맞은 패턴 고르기 · 630개 도감 완성",
    )
    og(
        "public/og-image-en.png",
        ["Learn UI patterns", "by playing"],
        "Pick the pattern that fits · Collect all 630",
    )
    print("brand images regenerated")
