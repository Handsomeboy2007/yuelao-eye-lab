"""Generate PWA icons and the social share cover from bundled fonts.

Run from the project root:
    python tools/generate_assets.py
Requires Pillow. All artwork is original and uses only typography, geometry and colour.
"""
from __future__ import annotations

import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
ICONS = PUBLIC / "icons"

INK = "#11110F"
INK_SOFT = "#171612"
PAPER = "#F2EFE8"
GOLD = "#C5A368"
GOLD_LIGHT = "#E2C896"
GOLD_DIM = "#8A6A38"
MUTED = "#89857B"


def find_font(candidates: list[str]) -> str:
    for candidate in candidates:
        if Path(candidate).exists():
            return candidate
    raise FileNotFoundError("No usable CJK font found; edit font candidates in tools/generate_assets.py")


SERIF = find_font(
    [
        r"C:\Windows\Fonts\NotoSerifSC-VF.ttf",
        r"C:\Windows\Fonts\simsun.ttc",
        "/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc",
        "/usr/share/fonts/truetype/noto/NotoSerifCJK-Regular.ttc",
        "/System/Library/Fonts/Supplemental/Songti.ttc",
    ]
)
SANS = find_font(
    [
        r"C:\Windows\Fonts\NotoSansSC-VF.ttf",
        r"C:\Windows\Fonts\msyh.ttc",
        "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/System/Library/Fonts/PingFang.ttc",
    ]
)


def font(path: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(path, size=size)


def tracked_width(draw: ImageDraw.ImageDraw, text: str, fnt: ImageFont.FreeTypeFont, tracking: float) -> float:
    return sum(draw.textlength(ch, font=fnt) for ch in text) + tracking * max(0, len(text) - 1)


def draw_tracked(
    draw: ImageDraw.ImageDraw,
    xy: tuple[float, float],
    text: str,
    fnt: ImageFont.FreeTypeFont,
    fill: str,
    tracking: float = 0,
    anchor: str = "ls",
) -> float:
    x, y = xy
    if anchor.startswith("m"):
        x -= tracked_width(draw, text, fnt, tracking) / 2
    elif anchor.startswith("r"):
        x -= tracked_width(draw, text, fnt, tracking)
    for ch in text:
        draw.text((x, y), ch, font=fnt, fill=fill, anchor="ls")
        x += draw.textlength(ch, font=fnt) + tracking
    return x


def make_icon(size: int, detail: bool = True) -> Image.Image:
    """Square, edge-to-edge dark icon with a gold seal and the 鳌 monogram."""
    scale = 2
    s = size * scale
    canvas = Image.new("RGB", (s, s), INK)
    draw = ImageDraw.Draw(canvas)

    # subtle blueprint grid
    step = int(s * 0.125)
    for pos in range(step, s, step):
        draw.line([(pos, 0), (pos, s)], fill="#1B1A16", width=1)
        draw.line([(0, pos), (s, pos)], fill="#1B1A16", width=1)

    # inner double frame — kept within the maskable safe zone
    inset = int(s * 0.088)
    draw.rectangle([inset, inset, s - inset, s - inset], outline=GOLD_DIM, width=max(2, s // 280))
    inset2 = int(s * 0.108)
    draw.rectangle(
        [inset2, inset2, s - inset2, s - inset2],
        outline="#453923",
        width=max(1, s // 500),
    )

    # corner accents
    accent = int(s * 0.06)
    for cx, cy, dx, dy in [
        (inset, inset, 1, 1),
        (s - inset, inset, -1, 1),
        (inset, s - inset, 1, -1),
        (s - inset, s - inset, -1, -1),
    ]:
        draw.line([(cx, cy), (cx + dx * accent, cy)], fill=GOLD_LIGHT, width=max(2, s // 260))
        draw.line([(cx, cy), (cx, cy + dy * accent)], fill=GOLD_LIGHT, width=max(2, s // 260))

    # top / bottom rule
    rule_y = int(s * 0.18)
    draw.line([(int(s * 0.36), rule_y), (int(s * 0.64), rule_y)], fill=GOLD_DIM, width=max(1, s // 420))
    bottom_rule_y = int(s * 0.80)
    draw.line([(int(s * 0.36), bottom_rule_y), (int(s * 0.64), bottom_rule_y)], fill=GOLD_DIM, width=max(1, s // 420))

    # main mark
    glyph_font = font(SERIF, int(s * 0.46))
    draw.text((s / 2, s * 0.485), "鳌", font=glyph_font, fill=GOLD_LIGHT, anchor="mm")

    if detail and size >= 180:
        small = font(SANS, int(s * 0.028))
        draw_tracked(
            draw,
            (s / 2, s * 0.857),
            "AESTHETIC LAB",
            small,
            GOLD,
            tracking=s * 0.010,
            anchor="ms",
        )
        tiny = font(SANS, int(s * 0.021))
        draw_tracked(draw, (s / 2, s * 0.148), "NO. 01", tiny, MUTED, tracking=s * 0.006, anchor="ms")

    return canvas.resize((size, size), Image.Resampling.LANCZOS)


def make_cover() -> Image.Image:
    w, h = 1200 * 2, 630 * 2
    bg = Image.new("RGB", (w, h), INK)
    draw = ImageDraw.Draw(bg)

    # quiet blueprint grid
    grid = 144
    for x in range(0, w, grid):
        draw.line([(x, 0), (x, h)], fill="#191814", width=1)
    for y in range(0, h, grid):
        draw.line([(0, y), (w, y)], fill="#191814", width=1)

    # large arch / ring decorations on right
    cx, cy = int(w * 0.80), int(h * 0.50)
    for radius, color, width in [
        (int(h * 0.55), "#272218", 2),
        (int(h * 0.66), "#1C1A15", 2),
    ]:
        draw.ellipse([cx - radius, cy - radius, cx + radius, cy + radius], outline=color, width=width)

    # left content
    left = 144
    eyebrow_font = font(SANS, 23)
    draw_tracked(draw, (left, 118), "INDEPENDENT AESTHETIC LAB  ·  EST. 2026", eyebrow_font, GOLD_LIGHT, tracking=3.2, anchor="ls")
    draw.line([(left, 148), (left + 102, 148)], fill=GOLD, width=3)

    title_font = font(SERIF, 222)
    draw.text((left - 6, 398), "把颜值，", font=title_font, fill=PAPER, anchor="ls")
    draw.text((left - 6, 606), "说清楚。", font=title_font, fill=GOLD_LIGHT, anchor="ls")

    sub_font = font(SANS, 36)
    draw.text((left, 704), "不讨好，也不贬低。", font=sub_font, fill="#CFC8BC", anchor="ls")
    draw.text((left, 758), "八个维度，100 分制，区分底子与照片呈现。", font=font(SANS, 32), fill="#8F8A7F", anchor="ls")

    # bottom meta line
    draw.line([(left, int(h * 0.865)), (int(w * 0.49), int(h * 0.865))], fill="#302A20", width=2)
    draw_tracked(draw, (left, int(h * 0.925)), "8 DIMENSIONS   /   100 POINTS   /   SESSION-ONLY REPORT", font(SANS, 22), MUTED, tracking=2.1, anchor="ls")

    # gauge on right
    radius = int(h * 0.255)
    stroke = 13
    bbox = [cx - radius, cy - radius, cx + radius, cy + radius]
    draw.arc(bbox, start=0, end=360, fill="#2D2B24", width=stroke)
    # 68.5% of 360 = 246.6°, start at -90°
    draw.arc(bbox, start=-90, end=-90 + 0.685 * 360, fill=GOLD, width=stroke)

    # ticks
    for i in range(60):
        angle = math.radians(i * 6 - 90)
        major = i % 5 == 0
        r1 = radius + 20
        r2 = radius + (40 if major else 30)
        color = GOLD_LIGHT if major else "#514632"
        draw.line(
            [(cx + math.cos(angle) * r1, cy + math.sin(angle) * r1), (cx + math.cos(angle) * r2, cy + math.sin(angle) * r2)],
            fill=color,
            width=3 if major else 2,
        )
    # inner fine circle
    draw.ellipse([cx - radius + 38, cy - radius + 38, cx + radius - 38, cy + radius - 38], outline="#2B2922", width=2)

    score_font = font(SERIF, 196)
    draw.text((cx - 6, cy - 28), "68.5", font=score_font, fill=PAPER, anchor="mm")
    draw_tracked(draw, (cx, cy + 108), "/ 100", font(SANS, 27), "#9D988D", tracking=5, anchor="ms")
    draw_tracked(draw, (cx, cy + 158), "SAMPLE DOSSIER", font(SANS, 21), GOLD, tracking=4.4, anchor="ms")

    # sample chip top right
    chip_font = font(SANS, 21)
    chip_text = "示例数据 · NOT A REAL ANALYSIS"
    chip_w = tracked_width(draw, chip_text, chip_font, 2.0)
    chip_x2 = w - 158
    chip_x1 = chip_x2 - chip_w - 44
    draw.rectangle([chip_x1, 108, chip_x2, 154], outline="#4B3D29", width=2)
    draw.ellipse([chip_x1 + 17, 125, chip_x1 + 27, 135], fill=GOLD_LIGHT)
    draw_tracked(draw, (chip_x1 + 38, 139), chip_text, chip_font, GOLD_LIGHT, tracking=2.0, anchor="ls")

    # bottom right page number
    draw_tracked(draw, (w - 150, int(h * 0.925)), "VOL. 01", font(SANS, 21), MUTED, tracking=4, anchor="rs")

    # gold corner marks for the composition
    for x, y, dx, dy in [(70, 70, 1, 1), (w - 70, 70, -1, 1), (70, h - 70, 1, -1), (w - 70, h - 70, -1, -1)]:
        draw.line([(x, y), (x + dx * 70, y)], fill="#665333", width=3)
        draw.line([(x, y), (x, y + dy * 70)], fill="#665333", width=3)

    return bg.resize((1200, 630), Image.Resampling.LANCZOS)


def main() -> None:
    ICONS.mkdir(parents=True, exist_ok=True)
    PUBLIC.mkdir(parents=True, exist_ok=True)

    make_icon(512, detail=True).save(ICONS / "icon-512.png", optimize=True)
    make_icon(512, detail=True).save(ICONS / "icon-maskable-512.png", optimize=True)
    make_icon(192, detail=True).save(ICONS / "icon-192.png", optimize=True)
    make_icon(180, detail=True).save(ICONS / "apple-touch-icon.png", optimize=True)
    make_icon(64, detail=False).save(ICONS / "favicon-64.png", optimize=True)
    make_icon(32, detail=False).save(ICONS / "favicon-32.png", optimize=True)

    favicon_svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="{INK}"/>
  <rect x="4.5" y="4.5" width="55" height="55" fill="none" stroke="{GOLD}" stroke-width="1.2"/>
  <text x="32" y="45" text-anchor="middle" font-family="Noto Serif SC, Songti SC, SimSun, serif" font-size="38" fill="{GOLD_LIGHT}">鳌</text>
</svg>
"""
    (PUBLIC / "favicon.svg").write_text(favicon_svg, encoding="utf-8")
    make_cover().save(PUBLIC / "og-cover.png", optimize=True)
    print("Generated PWA icons, favicon and og-cover.png")


if __name__ == "__main__":
    main()
