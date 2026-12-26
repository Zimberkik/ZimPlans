# -*- coding: utf-8 -*-
"""Генерация Android-ресурсов Zim Plans: mipmap-иконки и splash-экраны.

Исходники берутся из ZimPlans/icons (icon-1024.png, foreground-1024.png).
"""
import os

from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
ICONS = os.path.join(ROOT, "icons")
RES = os.path.join(ROOT, "android", "app", "src", "main", "res")

BG_TOP = (9, 14, 30)
BG_BOT = (16, 56, 62)


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def round_mask(size):
    m = Image.new("L", (size * 4, size * 4), 0)
    ImageDraw.Draw(m).ellipse((0, 0, size * 4, size * 4), fill=255)
    return m.resize((size, size), Image.LANCZOS)


def icon(size):
    im = Image.open(os.path.join(ICONS, "icon-1024.png")).convert("RGBA")
    return im.resize((size, size), Image.LANCZOS)


def icon_round(size):
    im = icon(size)
    im.putalpha(round_mask(size))
    return im


def foreground(size):
    return Image.open(os.path.join(ICONS, "foreground-1024.png")).convert("RGBA").resize((size, size), Image.LANCZOS)


def splash(w, h):
    """Тёмный зимний фон + ёлка по центру + подпись."""
    img = Image.new("RGB", (w, h))
    px = img.load()
    for y in range(h):
        c = lerp(BG_TOP, BG_BOT, y / max(1, h - 1))
        for x in range(w):
            px[x, y] = c
    img = img.convert("RGBA")
    # мягкое свечение за ёлкой
    glow = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    r = int(min(w, h) * 0.42)
    cx, cy = w // 2, int(h * 0.44)
    gd.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(70, 220, 175, 58))
    glow = glow.filter(ImageFilter.GaussianBlur(min(w, h) * 0.07))
    img = Image.alpha_composite(img, glow)

    fg = Image.open(os.path.join(ICONS, "foreground-1024.png")).convert("RGBA")
    side = int(min(w, h) * 0.62)
    fg = fg.resize((side, side), Image.LANCZOS)
    img.alpha_composite(fg, ((w - side) // 2, cy - side // 2))

    # подпись
    from PIL import ImageFont
    font = None
    for name in ("segoeuib.ttf", "arialbd.ttf", "DejaVuSans-Bold.ttf"):
        try:
            font = ImageFont.truetype(name, max(18, int(min(w, h) * 0.075)))
            break
        except Exception:
            continue
    if font is None:
        font = ImageFont.load_default()
    d = ImageDraw.Draw(img)
    text = "Zim Plans"
    bb = d.textbbox((0, 0), text, font=font)
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    d.text(((w - tw) // 2, int(h * 0.76)), text, font=font, fill=(255, 255, 255, 255))
    sub = "Твои события, заметки и планы"
    try:
        font2 = ImageFont.truetype("segoeui.ttf", max(12, int(min(w, h) * 0.035)))
    except Exception:
        font2 = ImageFont.load_default()
    bb2 = d.textbbox((0, 0), sub, font=font2)
    d.text(((w - bb2[2] - bb2[0]) // 2, int(h * 0.76) + th + int(min(w, h) * 0.03)), sub, font=font2,
           fill=(169, 201, 232, 255))
    return img.convert("RGB")


def main():
    # mipmap-иконки
    for dpi, s in (("mdpi", 48), ("hdpi", 72), ("xhdpi", 96), ("xxhdpi", 144), ("xxxhdpi", 192)):
        d = os.path.join(RES, "mipmap-" + dpi)
        os.makedirs(d, exist_ok=True)
        icon(s).save(os.path.join(d, "ic_launcher.png"), "PNG")
        icon_round(s).save(os.path.join(d, "ic_launcher_round.png"), "PNG")
        # adaptive foreground: 108dp
        fgs = round(s * 108 / 48)
        foreground(fgs).save(os.path.join(d, "ic_launcher_foreground.png"), "PNG")
        print("mipmap", dpi, s, fgs)

    # splash
    ports = {"mdpi": (320, 480), "hdpi": (480, 800), "xhdpi": (720, 1280), "xxhdpi": (960, 1600),
             "xxxhdpi": (1280, 1920)}
    lands = {"mdpi": (480, 320), "hdpi": (800, 480), "xhdpi": (1280, 720), "xxhdpi": (1600, 960),
             "xxxhdpi": (1920, 1280)}
    for dpi, (w, h) in ports.items():
        d = os.path.join(RES, "drawable-port-" + dpi)
        os.makedirs(d, exist_ok=True)
        splash(w, h).save(os.path.join(d, "splash.png"), "PNG")
    for dpi, (w, h) in lands.items():
        d = os.path.join(RES, "drawable-land-" + dpi)
        os.makedirs(d, exist_ok=True)
        splash(w, h).save(os.path.join(d, "splash.png"), "PNG")
    splash(480, 320).save(os.path.join(RES, "drawable", "splash.png"), "PNG")
    print("splash done")


if __name__ == "__main__":
    main()
