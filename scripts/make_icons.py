#!/usr/bin/env python3
"""Render the 剧集进度板 app icon and build assets/icon.icns."""

from __future__ import annotations

import os
import subprocess
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
ICONSET = ASSETS / "icon.iconset"

S = 2048           # draw at 2x for clean edges
INSET = 144
RADIUS = 420
TILE = S - INSET * 2

INK_TOP = (42, 58, 48)
INK_BOTTOM = (16, 24, 19)
CREAM = (248, 241, 227)
CREAM_LINE = (201, 184, 153)
GREEN = (47, 125, 91)
GREEN_DARK = (36, 100, 72)

FONT_BOLD = "/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf"


def rounded_mask(size: int, inset: int, radius: int) -> Image.Image:
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        (inset, inset, size - inset - 1, size - inset - 1),
        radius=radius,
        fill=255,
    )
    return mask


def vertical_gradient(width: int, height: int, top: tuple, bottom: tuple) -> Image.Image:
    strip = Image.new("RGB", (1, height))
    pixels = strip.load()
    for y in range(height):
        t = y / max(1, height - 1)
        pixels[0, y] = tuple(round(top[i] + (bottom[i] - top[i]) * t) for i in range(3))
    return strip.resize((width, height), Image.Resampling.BICUBIC)


def draw_check(draw: ImageDraw.ImageDraw, cx: float, cy: float, scale: float) -> None:
    points = [
        (cx - 82 * scale, cy + 4 * scale),
        (cx - 20 * scale, cy + 66 * scale),
        (cx + 92 * scale, cy - 66 * scale),
    ]
    width = max(2, round(34 * scale))
    draw.line(points, fill=(255, 255, 255, 255), width=width, joint="curve")
    radius = width / 2
    for x, y in points:
        draw.ellipse((x - radius, y - radius, x + radius, y + radius), fill=(255, 255, 255, 255))


def draw_dashed_line(
    draw: ImageDraw.ImageDraw,
    start: tuple[float, float],
    end: tuple[float, float],
    color: tuple,
    width: int,
    dash: int,
) -> None:
    x1, y1 = start
    x2, y2 = end
    length = ((x2 - x1) ** 2 + (y2 - y1) ** 2) ** 0.5
    if length == 0:
        return
    dx = (x2 - x1) / length
    dy = (y2 - y1) / length
    position = 0.0
    while position < length:
        segment = min(dash, length - position)
        draw.line(
            (x1 + dx * position, y1 + dy * position, x1 + dx * (position + segment), y1 + dy * (position + segment)),
            fill=color,
            width=width,
        )
        position += dash * 1.9


def build() -> Image.Image:
    image = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    mask = rounded_mask(S, INSET, RADIUS)

    # Drop shadow beneath the tile.
    shadow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle(
        (INSET, INSET + 30, S - INSET, S - INSET + 30),
        radius=RADIUS,
        fill=(0, 0, 0, 120),
    )
    image.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(46)))

    # Forest-green face.
    gradient = vertical_gradient(S, S, INK_TOP, INK_BOTTOM).convert("RGBA")
    gradient.putalpha(mask)
    image.alpha_composite(gradient)

    # Soft green glow behind the completed tile.
    content_left = INSET + 250
    cell = (TILE - 500 - 68) / 3
    gap = 34
    center_x = content_left + cell * 1.5 + gap
    glow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    ImageDraw.Draw(glow).ellipse(
        (
            center_x - cell * 0.9,
            INSET + 250 + cell - cell * 0.9,
            center_x + cell * 0.9,
            INSET + 250 + cell + cell * 1.4,
        ),
        fill=(70, 160, 115, 95),
    )
    glow.putalpha(ImageChops.multiply(glow.getchannel("A"), mask))
    image.alpha_composite(glow.filter(ImageFilter.GaussianBlur(120)))

    # Top inner highlight.
    highlight = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    ImageDraw.Draw(highlight).rounded_rectangle(
        (INSET + 3, INSET + 3, S - INSET - 4, S - INSET - 4),
        radius=RADIUS - 3,
        outline=(255, 255, 255, 26),
        width=6,
    )
    highlight.putalpha(ImageChops.multiply(highlight.getchannel("A"), mask))
    image.alpha_composite(highlight)

    # Nine episode tiles.
    content_top = INSET + 250
    content_size = TILE - 500
    cell = (content_size - gap * 2) / 3
    font = ImageFont.truetype(FONT_BOLD, 58)

    cards: list[tuple[float, float]] = []
    for row in range(3):
        for column in range(3):
            x = content_left + column * (cell + gap)
            y = content_top + row * (cell + gap)
            cards.append((x, y))

    # Card shadows first, so they never sit on top of a neighbour.
    card_shadow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    card_draw = ImageDraw.Draw(card_shadow)
    for x, y in cards:
        card_draw.rounded_rectangle(
            (x, y + 18, x + cell, y + cell + 18),
            radius=54,
            fill=(0, 0, 0, 80),
        )
    card_shadow = card_shadow.filter(ImageFilter.GaussianBlur(22))
    card_shadow.putalpha(ImageChops.multiply(card_shadow.getchannel("A"), mask))
    image.alpha_composite(card_shadow)

    draw = ImageDraw.Draw(image)
    done_index = 4
    for index, (x, y) in enumerate(cards):
        done = index == done_index
        fill = GREEN if done else CREAM
        draw.rounded_rectangle((x, y, x + cell, y + cell), radius=54, fill=fill)

        if done:
            draw.rounded_rectangle(
                (x + 3, y + 3, x + cell - 3, y + cell - 3),
                radius=51,
                outline=(255, 255, 255, 34),
                width=4,
            )
            draw.text(
                (x + 44, y + 38),
                f"{index + 1:02d}",
                font=font,
                fill=(255, 255, 255, 210),
            )
            draw_check(draw, x + cell / 2, y + cell / 2 + 12, 0.9)
            draw_dashed_line(
                draw,
                (x + 44, y + cell - 86),
                (x + cell - 44, y + cell - 86),
                (255, 255, 255, 110),
                6,
                18,
            )
        else:
            number = f"{index + 1:02d}"
            draw.text((x + 44, y + 38), number, font=font, fill=(*GREEN_DARK, 225))
            line_color = (*CREAM_LINE, 190)
            draw_dashed_line(
                draw,
                (x + 44, y + cell - 86),
                (x + cell - 44, y + cell - 86),
                line_color,
                6,
                18,
            )
            draw.rounded_rectangle(
                (x + 3, y + 3, x + cell - 3, y + cell - 3),
                radius=51,
                outline=(255, 255, 255, 160),
                width=3,
            )

    return image.resize((1024, 1024), Image.Resampling.LANCZOS)


def main() -> None:
    ASSETS.mkdir(parents=True, exist_ok=True)
    ICONSET.mkdir(parents=True, exist_ok=True)

    icon = build()
    icon.save(ASSETS / "icon.png", "PNG")

    sizes = {
        "icon_16x16.png": 16,
        "icon_16x16@2x.png": 32,
        "icon_32x32.png": 32,
        "icon_32x32@2x.png": 64,
        "icon_128x128.png": 128,
        "icon_128x128@2x.png": 256,
        "icon_256x256.png": 256,
        "icon_256x256@2x.png": 512,
        "icon_512x512.png": 512,
        "icon_512x512@2x.png": 1024,
    }
    for name, size in sizes.items():
        icon.resize((size, size), Image.Resampling.LANCZOS).save(ICONSET / name, "PNG")

    subprocess.run(
        ["iconutil", "-c", "icns", str(ICONSET), "-o", str(ASSETS / "icon.icns")],
        check=True,
    )
    print(f"wrote {ASSETS / 'icon.png'}")
    print(f"wrote {ASSETS / 'icon.icns'}")


if __name__ == "__main__":
    main()
