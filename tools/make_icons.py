# -*- coding: utf-8 -*-
"""Иконки «Zim Plans»: зимняя ночь, заснеженная ёлка, гирлянда и звезда.

Рисует всё в высоком разрешении (SS=4) и уменьшает с фильтрацией LANCZOS,
чтобы края звёзд и зубцов были гладкими.
"""
import math
import os

from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, "icons")
os.makedirs(OUT, exist_ok=True)

BASE = 1024          # рабочая сетка
SS = 4               # супер-сэмплинг
S = BASE * SS        # размер холста для отрисовки

# --- палитра (как тема «Зимняя» в приложении) ---
BG_TOP = (9, 14, 30)
BG_BOT = (16, 56, 62)
TREE = [(95, 226, 183), (63, 200, 152), (44, 173, 132), (32, 145, 112), (24, 118, 93)]
TRUNK = (124, 82, 46)
TRUNK_DARK = (95, 62, 34)
GOLD = (246, 205, 92)
GOLD_DARK = (222, 168, 51)
SNOW = (233, 244, 255)
ORNS = [(255, 106, 106), (246, 205, 92), (111, 182, 255), (244, 114, 182), (199, 146, 234), (255, 159, 67)]


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def new_canvas():
    """Фон: ночной градиент + мягкое свечение за ёлкой."""
    img = Image.new("RGB", (S, S))
    px = img.load()
    for y in range(S):
        c = lerp(BG_TOP, BG_BOT, y / (S - 1))
        for x in range(S):
            px[x, y] = c
    glow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    cx, cy, r = S * 0.5, S * 0.58, S * 0.44
    gd.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(70, 220, 175, 60))
    glow = glow.filter(ImageFilter.GaussianBlur(S * 0.07))
    img = Image.alpha_composite(img.convert("RGBA"), glow)
    return img


def draw_snowflakes(d, n=54, seed=7):
    """Мелкие снежинки-точки и несколько шестилучевых звёздочек."""
    rnd = _rnd(seed)
    for _ in range(n):
        x = rnd.uniform(0.03, 0.97) * S
        y = rnd.uniform(0.02, 0.98) * S
        r = rnd.uniform(0.0022, 0.0055) * S
        a = int(rnd.uniform(90, 205))
        d.ellipse((x - r, y - r, x + r, y + r), fill=(226, 240, 255, a))
    for fx, fy, fr in ((0.16, 0.14, 0.020), (0.84, 0.22, 0.016), (0.10, 0.62, 0.014),
                       (0.90, 0.66, 0.018), (0.28, 0.06, 0.012), (0.72, 0.08, 0.013)):
        _flake(d, fx * S, fy * S, fr * S, alpha=215)


def _flake(d, cx, cy, r, alpha=220, color=(232, 244, 255)):
    for k in range(6):
        ang = math.pi / 6 + k * math.pi / 3
        x2, y2 = cx + r * math.cos(ang), cy + r * math.sin(ang)
        d.line((cx, cy, x2, y2), fill=color + (alpha,), width=max(1, int(r * 0.14)))
        bx, by = cx + r * 0.6 * math.cos(ang), cy + r * 0.6 * math.sin(ang)
        for side in (-1, 1):
            a2 = ang + side * math.pi / 4
            d.line((bx, by, bx + r * 0.26 * math.cos(a2), by + r * 0.26 * math.sin(a2)),
                   fill=color + (alpha,), width=max(1, int(r * 0.1)))


class _Rnd:
    def __init__(self, seed):
        self.x = seed

    def uniform(self, a, b):
        self.x = (self.x * 1103515245 + 12345) % (1 << 31)
        return a + (self.x / float(1 << 31)) * (b - a)


def _rnd(seed):
    return _Rnd(seed)


def tier(d, cx, top, half, h, teeth, color, depth):
    """Ярус ёлки: треугольник с зубчатым (лопастным) нижним краем."""
    pts = [(cx, top)]
    pts.append((cx + half, top + h))
    step = (2 * half) / teeth
    for i in range(teeth):
        xr = cx + half - i * step
        xl = xr - step
        pts.append((xr - step * 0.5, top + h - depth))   # зубец вверх
        pts.append((xl, top + h))
    pts.append((cx - half, top + h))
    d.polygon(pts, fill=color)
    # мягкая подсветка верхнего левого ската
    hi = [(cx, top), (cx - half, top + h), (cx - half * 0.45, top + h)]
    d.polygon(hi, fill=lerp(color, (255, 255, 255), 0.13))


def draw_tree(d):
    cx = S * 0.5
    top = S * 0.185
    body_top = S * 0.245
    body_bot = S * 0.845
    # ствол
    d.rounded_rectangle((cx - S * 0.033, body_bot - S * 0.02, cx + S * 0.033, S * 0.905),
                        radius=S * 0.012, fill=TRUNK)
    d.rectangle((cx - S * 0.033, body_bot - S * 0.02, cx - S * 0.008, S * 0.905), fill=TRUNK_DARK)
    tiers = [
        (body_top, 0.125, 3, 0.030, 0.215),
        (body_top + S * 0.115, 0.190, 4, 0.036, 0.215),
        (body_top + S * 0.245, 0.250, 5, 0.042, 0.215),
        (body_top + S * 0.385, 0.300, 6, 0.048, 0.215),
    ]
    for i, (ty, half, teeth, depth, h) in enumerate(tiers):
        tier(d, cx, ty, half * S, h * S, teeth, TREE[i], depth * S)
    # гирлянда — огоньки по краям ярусов
    rnd = _rnd(31)
    for ty, half, teeth, _dp, h in tiers:
        for k in range(teeth * 2 + 1):
            t = k / float(teeth * 2)
            side = -1 if k % 2 == 0 else 1
            x = cx + side * half * S * (0.35 + 0.6 * t)
            y = ty + h * S * (0.35 + 0.55 * t)
            r = S * rnd.uniform(0.0055, 0.0085)
            col = ORNS[k % len(ORNS)]
            halo = Image.new("RGBA", (int(r * 7), int(r * 7)), (0, 0, 0, 0))
            hd = ImageDraw.Draw(halo)
            hd.ellipse((0, 0, r * 7, r * 7), fill=col + (70,))
            halo = halo.filter(ImageFilter.GaussianBlur(r * 1.6))
            d._image.alpha_composite(halo, (int(x - r * 3.5), int(y - r * 3.5)))
            d.ellipse((x - r, y - r, x + r, y + r), fill=col + (255,))
    # игрушки покрупнее
    for tx, ty, r, col in ((0.44, 0.44, 0.017, (255, 106, 106)), (0.57, 0.55, 0.016, (111, 182, 255)),
                           (0.42, 0.63, 0.018, (246, 205, 92)), (0.60, 0.70, 0.017, (244, 114, 182)),
                           (0.47, 0.78, 0.016, (199, 146, 234))):
        x, y, rr = tx * S, ty * S, r * S
        d.ellipse((x - rr, y - rr, x + rr, y + rr), fill=col + (255,))
        d.ellipse((x - rr * 0.42, y - rr * 0.55, x - rr * 0.02, y - rr * 0.15), fill=(255, 255, 255, 150))
    # звезда
    _star(d, cx, top, S * 0.072, S * 0.030, GOLD, GOLD_DARK)


def _star(d, cx, cy, ro, ri, fill, edge):
    pts = []
    for i in range(10):
        ang = -math.pi / 2 + i * math.pi / 5
        r = ro if i % 2 == 0 else ri
        pts.append((cx + r * math.cos(ang), cy + r * math.sin(ang)))
    d.polygon(pts, fill=edge)
    small = [(cx + (x - cx) * 0.72, cy + (y - cy) * 0.72) for x, y in pts]
    d.polygon(small, fill=fill)
    # блик
    d.ellipse((cx - ro * 0.16, cy - ro * 0.30, cx + ro * 0.10, cy - ro * 0.02), fill=(255, 250, 220, 230))


def draw_ground(d):
    """Снежный сугроб и две подарки-коробочки у основания."""
    d.ellipse((-S * 0.25, S * 0.855, S * 1.25, S * 1.15), fill=SNOW + (255,))
    d.ellipse((S * 0.05, S * 0.895, S * 0.95, S * 1.2), fill=(206, 228, 250, 255))
    for gx, gy, gw, gh, col, rib in ((0.235, 0.845, 0.115, 0.075, (214, 74, 74), (255, 236, 180)),
                                     (0.760, 0.865, 0.105, 0.062, (72, 128, 214), (255, 236, 180))):
        x, y = gx * S, gy * S
        w, h = gw * S, gh * S
        d.rounded_rectangle((x, y, x + w, y + h), radius=S * 0.008, fill=col)
        d.rectangle((x + w * 0.42, y, x + w * 0.58, y + h), fill=rib)
        d.rectangle((x, y + h * 0.34, x + w, y + h * 0.52), fill=rib)
        d.ellipse((x + w * 0.28, y - h * 0.22, x + w * 0.5, y + h * 0.06), fill=rib)
        d.ellipse((x + w * 0.5, y - h * 0.22, x + w * 0.72, y + h * 0.06), fill=rib)


def render(size, transparent=False, scale=1.0, round_mask=False):
    img = new_canvas() if not transparent else Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")
    if transparent:
        # иконка-передний план для адаптивных лаунчеров: только ёлка на прозрачном
        d._image = img
        ctx = Image.new("RGBA", (S, S), (0, 0, 0, 0))
        cd = ImageDraw.Draw(ctx, "RGBA")
        _tree_only(cd)
        ctx = ctx.resize((int(S * scale), int(S * scale)), Image.LANCZOS)
        off = (S - ctx.width) // 2
        img.alpha_composite(ctx, (off, off))
    else:
        d._image = img
        draw_snowflakes(d)
        draw_ground(d)
        draw_tree(d)
        # виньетка
        vig = Image.new("L", (S, S), 0)
        vd = ImageDraw.Draw(vig)
        vd.ellipse((-S * 0.35, -S * 0.35, S * 1.35, S * 1.35), fill=255)
        vig = vig.filter(ImageFilter.GaussianBlur(S * 0.05))
        dark = Image.new("RGBA", (S, S), (3, 6, 14, 150))
        img = Image.composite(img, Image.blend(img, dark, 0.55), vig)
    img = img.resize((size, size), Image.LANCZOS)
    if round_mask:
        mask = Image.new("L", (size * 4, size * 4), 0)
        ImageDraw.Draw(mask).ellipse((0, 0, size * 4, size * 4), fill=255)
        mask = mask.resize((size, size), Image.LANCZOS)
        img.putalpha(mask)
    return img


def _tree_only(d):
    cx = S * 0.5
    top = S * 0.235
    body_top = S * 0.295
    body_bot = S * 0.80
    d.rounded_rectangle((cx - S * 0.030, body_bot - S * 0.02, cx + S * 0.030, S * 0.845),
                        radius=S * 0.011, fill=TRUNK)
    tiers = [
        (body_top, 0.105, 3, 0.028),
        (body_top + S * 0.095, 0.160, 4, 0.034),
        (body_top + S * 0.200, 0.215, 5, 0.040),
        (body_top + S * 0.325, 0.265, 6, 0.046),
    ]
    for i, (ty, half, teeth, depth) in enumerate(tiers):
        tier(d, cx, ty, half * S, S * 0.185, teeth, TREE[i], depth * S)
    for tx, ty, r, col in ((0.45, 0.50, 0.015, (255, 106, 106)), (0.56, 0.60, 0.014, (111, 182, 255)),
                           (0.44, 0.68, 0.016, (246, 205, 92)), (0.58, 0.74, 0.015, (244, 114, 182))):
        x, y, rr = tx * S, ty * S, r * S
        d.ellipse((x - rr, y - rr, x + rr, y + rr), fill=col + (255,))
    _star(d, cx, top, S * 0.062, S * 0.026, GOLD, GOLD_DARK)


def main():
    os.makedirs(OUT, exist_ok=True)
    render(1024).save(os.path.join(OUT, "icon-1024.png"), "PNG")
    render(512).save(os.path.join(OUT, "icon-512.png"), "PNG")
    render(192).save(os.path.join(OUT, "icon-192.png"), "PNG")
    render(144).save(os.path.join(OUT, "icon-144.png"), "PNG")
    render(96).save(os.path.join(OUT, "icon-96.png"), "PNG")
    render(72).save(os.path.join(OUT, "icon-72.png"), "PNG")
    render(48).save(os.path.join(OUT, "icon-48.png"), "PNG")
    render(512, round_mask=True).save(os.path.join(OUT, "icon-round-512.png"), "PNG")
    # .ico для Windows-сборок
    ico = os.path.join(OUT, "icon.ico")
    render(256).save(ico, "ICO", sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
    # адаптивный передний план
    fg = os.path.join(OUT, "foreground-1024.png")
    render(1024, transparent=True, scale=0.62).save(fg, "PNG")
    print("icons saved to", OUT)


if __name__ == "__main__":
    main()