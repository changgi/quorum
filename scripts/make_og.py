#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Quorum 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (245, 242, 233)
CARD = (255, 253, 247)
INK = (22, 29, 47)
INK2 = (42, 51, 71)
MUT = (74, 83, 102)
FAINT = (95, 89, 76)
RULE = (215, 210, 196)
NAVY = (34, 48, 77)
SIGNAL = (161, 63, 38)
GREEN = (28, 92, 70)
AMBER = (125, 98, 8)
TRACK = (231, 226, 212)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Quorum">\n'
    '<rect width="64" height="64" rx="13" fill="#22304d"/>\n'
    '<circle cx="32" cy="30" r="15.5" fill="none" stroke="#f6f3e9" stroke-width="3.4"/>\n'
    '<path d="M24.5 30.5l5.4 5.4 10.4-12" stroke="#f6f3e9" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>\n'
    '<rect x="18" y="47" width="28" height="3.4" rx="1.7" fill="#a13f26"/>\n'
    "</svg>\n"
)


def icons() -> None:
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")
    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        s = size / 64
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=NAVY)
        w = max(2, int(3.4 * s))
        d.ellipse([16.5 * s, 14.5 * s, 47.5 * s, 45.5 * s], outline=(246, 243, 233), width=w)
        d.line([(24.5 * s, 30.5 * s), (29.9 * s, 35.9 * s), (40.3 * s, 23.9 * s)],
               fill=(246, 243, 233), width=max(2, int(3.6 * s)), joint="curve")
        d.rounded_rectangle([18 * s, 47 * s, 46 * s, 50.4 * s], radius=max(1, int(1.7 * s)), fill=SIGNAL)
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(238, 234, 224), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(238, 234, 224), width=1)
    d.rectangle([0, 0, W, 10], fill=NAVY)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=NAVY)
    cx, cy, r = 91, 80, 17
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(246, 243, 233), width=4)
    d.line([(83, 80), (89, 86), (100, 73)], fill=(246, 243, 233), width=4, joint="curve")
    d.text((136, 50), "Quorum", font=serif_b(40), fill=INK)
    d.text((138, 106), "위원회 의결 판정 · committee decision check", font=sans(17), fill=MUT)

    d.text((64, 168), "이 안건은", font=serif_b(52), fill=INK)
    d.text((64, 234), "적법하게 의결됐는가", font=serif_b(52), fill=INK)
    d.text((64, 330), "재적·출석·찬반·회피·공고·공개를 여덟 신호로 견주어,", font=sans(22), fill=INK2)
    d.text((64, 366), "의결이 성립하지 않은 안건을 행 번호로 짚습니다.", font=sans(22), fill=INK2)

    d.rounded_rectangle([742, 128, 1142, 512], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((770, 152), "표본 · 기록물평가심의회 2026", font=sans_b(19), fill=INK)
    d.rounded_rectangle([770, 188, 846, 266], radius=12, fill=(245, 237, 214), outline=AMBER, width=2)
    d.text((794, 206), "B", font=serif_b(40), fill=AMBER)
    d.text((866, 196), "80.8", font=serif_b(50), fill=NAVY)
    d.text((1004, 224), "/ 100", font=mono(21), fill=FAINT)

    bars = [(1, 0.88, "mid"), (2, 0.90, "ok"), (3, 0.62, "bad"), (4, 0.88, "mid"),
            (5, 0.90, "ok"), (6, 0.80, "mid"), (7, 0.70, "bad"), (8, 0.78, "mid"),
            (9, 0.70, "bad"), (10, 0.70, "bad"), (11, 0.92, "ok"), (12, 0.90, "mid")]
    y = 288
    for num, ratio, kind in bars:
        d.text((770, y - 1), f"{num:02d}", font=mono(13), fill=MUT)
        L, R = 806, 1108
        d.rounded_rectangle([L, y, R, y + 9], radius=4, fill=TRACK)
        col = SIGNAL if kind == "bad" else AMBER if kind == "mid" else GREEN
        d.rounded_rectangle([L, y, L + int((R - L) * min(1, ratio)), y + 9], radius=4, fill=col)
        y += 15
    d.text((770, 474), "안건 12 · 회의 9 · 지적 11건", font=sans(15), fill=MUT)
    d.text((64, 536), "changgi.github.io/quorum · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
    print("icons + og.png written")
