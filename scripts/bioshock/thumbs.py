"""YouTube thumbnails (1280x720) built only from official 2K press stills.

No generated imagery: crop, grade, scrim and type over the press-kit images
in public/bioshock/press. Outputs exports/bioshock/thumbnails/*.jpg (< 2 MB)
plus a mobile-size preview sheet.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont, ImageChops

ROOT = Path(__file__).resolve().parents[2]
PRESS = ROOT / 'public/bioshock/press'
FONTS = ROOT / 'public/fonts/google'
OUT = ROOT / 'exports/bioshock/thumbnails'
W, H = 1280, 720
GOLD = (236, 196, 108)
GOLD_DK = (150, 105, 40)
WHITE = (250, 246, 236)
TEAL_DK = (4, 22, 26)


def font(name, size, weight='400'):
    return ImageFont.truetype(str(FONTS / name / f'normal-{weight}-latin.woff2'), size)


def cover(img, zoom=1.0, cx=0.5, cy=0.5):
    """Scale to fill W x H times zoom, centred on (cx, cy) of the source."""
    s = max(W / img.width, H / img.height) * zoom
    im = img.resize((round(img.width * s), round(img.height * s)), Image.LANCZOS)
    x = min(max(round(im.width * cx - W / 2), 0), im.width - W)
    y = min(max(round(im.height * cy - H / 2), 0), im.height - H)
    return im.crop((x, y, x + W, y + H))


def grade(im, sat=1.1, con=1.15, bri=1.0):
    im = ImageEnhance.Color(im).enhance(sat)
    im = ImageEnhance.Contrast(im).enhance(con)
    return ImageEnhance.Brightness(im).enhance(bri)


def sharpen_region(im, box, amount=160):
    region = im.crop(box).filter(ImageFilter.UnsharpMask(radius=2.2, percent=amount, threshold=2))
    mask = Image.new('L', region.size, 0)
    ImageDraw.Draw(mask).ellipse((0, 0, *region.size), fill=255)
    im.paste(region, box[:2], mask.filter(ImageFilter.GaussianBlur(40)))
    return im


def gradient(direction, stops):
    """Alpha mask: direction 'x' or 'y'; stops = [(pos 0..1, alpha 0..255)]."""
    n = W if direction == 'x' else H
    line = []
    for i in range(n):
        p = i / (n - 1)
        for (p0, a0), (p1, a1) in zip(stops, stops[1:]):
            if p0 <= p <= p1:
                t = 0 if p1 == p0 else (p - p0) / (p1 - p0)
                line.append(round(a0 + (a1 - a0) * t))
                break
        else:
            line.append(stops[-1][1])
    g = Image.new('L', (n, 1))
    g.putdata(line)
    g = g.resize((W, 1)) if direction == 'x' else g.rotate(-90, expand=True).resize((1, H))
    return g.resize((W, H))


def scrim(im, mask, color=TEAL_DK):
    return Image.composite(Image.new('RGB', (W, H), color), im, mask)


def vignette(im, strength=200):
    m = Image.new('L', (W, H), 0)
    ImageDraw.Draw(m).ellipse((-W * 0.15, -H * 0.2, W * 1.15, H * 1.2), fill=255)
    m = ImageChops.invert(m.filter(ImageFilter.GaussianBlur(140))).point(lambda v: v * strength // 255)
    return Image.composite(Image.new('RGB', (W, H), (0, 0, 0)), im, m)


def text(im, xy, s, f, fill, anchor='la', stroke=0, stroke_fill=(0, 0, 0), shadow=18, glow=None):
    """Bold type with soft drop shadow (and optional glow) for small-screen legibility."""
    layer = Image.new('L', (W, H), 0)
    ImageDraw.Draw(layer).text(xy, s, font=f, anchor=anchor, stroke_width=stroke, fill=255)
    if glow:
        g = layer.filter(ImageFilter.GaussianBlur(22)).point(lambda v: min(255, v * 2))
        im = Image.composite(Image.new('RGB', (W, H), glow), im, g)
    if shadow:
        sh = layer.filter(ImageFilter.GaussianBlur(shadow)).point(lambda v: min(255, int(v * 1.6)))
        im = Image.composite(Image.new('RGB', (W, H), (0, 0, 0)), im, ImageChops.offset(sh, 6, 8))
    d = ImageDraw.Draw(im)
    d.text(xy, s, font=f, anchor=anchor, fill=fill, stroke_width=stroke, stroke_fill=stroke_fill)
    return im


def gold_text(im, xy, s, f, anchor='la', stroke=5):
    """Gold vertical gradient fill with dark outline (art deco brass)."""
    im = text(im, xy, s, f, GOLD, anchor, stroke, (20, 12, 4), shadow=20)
    m = Image.new('L', (W, H), 0)
    ImageDraw.Draw(m).text(xy, s, font=f, anchor=anchor, fill=255)
    box = m.getbbox()
    grad = Image.new('RGB', (W, H))
    gd = ImageDraw.Draw(grad)
    top, bot = box[1], box[3]
    for y in range(H):
        t = min(max((y - top) / max(bot - top, 1), 0), 1)
        c = [(255, 236, 170), GOLD, GOLD_DK]
        a, b, u = (c[0], c[1], t / 0.5) if t < 0.5 else (c[1], c[2], (t - 0.5) / 0.5)
        gd.line([(0, y), (W, y)], fill=tuple(round(a[i] + (b[i] - a[i]) * u) for i in range(3)))
    return Image.composite(grad, im, m)


def deco_rule(im, y, x0, x1, color=GOLD, w=4):
    d = ImageDraw.Draw(im)
    d.line([(x0, y), (x1, y)], fill=color, width=w)
    mid = (x0 + x1) // 2
    d.polygon([(mid, y - 11), (mid + 11, y), (mid, y + 11), (mid - 11, y)], fill=color)
    return im


def tint(im, color, amount):
    return Image.blend(im, Image.new('RGB', (W, H), color), amount)


# 1. Most cinematic: the charging Big Daddy in the teal Rapture corridor.
def cinematic():
    src = Image.open(PRESS / 'remake-big-daddy.jpg').convert('RGB')
    im = grade(cover(src, 1.35, 0.0, 0.49), sat=1.15, con=1.2, bri=1.0)
    im = sharpen_region(im, (640, 80, 1180, 620))
    im = scrim(im, gradient('x', [(0, 235), (0.32, 200), (0.5, 0), (1, 0)]))
    im = scrim(im, gradient('y', [(0, 0), (0.7, 0), (1, 160)]), (0, 0, 0))
    im = vignette(im, 150)
    big = font('Anton', 150)
    im = gold_text(im, (60, 300), 'BIOSHOCK', big, 'ls', 5)
    im = text(im, (64, 470), 'IS BACK', font('Anton', 150), WHITE, 'ls', 5, (10, 10, 10), shadow=20)
    return deco_rule(im, 510, 66, 440)


# 2. Most click-worthy: the key-art helmet huge, faces in the portholes, punchy type.
def clickworthy():
    src = Image.open(PRESS / 'remake-keyart.jpg').convert('RGB')
    im = grade(cover(src, 1.18, 0.7, 0.48), sat=1.25, con=1.22, bri=1.03)
    im = sharpen_region(im, (430, 40, 1280, 720), 150)
    # The key art carries its own logo and call to action on the left: covered completely.
    im = scrim(im, gradient('x', [(0, 255), (0.36, 245), (0.5, 120), (0.6, 0), (1, 0)]), (3, 16, 20))
    im = vignette(im, 120)
    im = gold_text(im, (40, 250), 'BIOSHOCK', font('Anton', 128), 'ls', 5)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((40, 290, 520, 470), 10, fill=(196, 28, 22))
    im = text(im, (280, 380), 'IS BACK', font('Anton', 140), WHITE, 'mm', 0, shadow=0)
    return im


# 3. Clean and minimal: near-black frame, only the glowing helmet, one line of type.
def minimal():
    src = Image.open(PRESS / 'remake-big-daddy.jpg').convert('RGB')
    im = grade(cover(src, 1.45, 0.55, 0.44), sat=1.05, con=1.35, bri=0.8)
    im = sharpen_region(im, (380, 60, 1100, 560), 170)
    spot = Image.new('L', (W, H), 0)
    ImageDraw.Draw(spot).ellipse((330, -40, 1150, 640), fill=255)
    spot = spot.filter(ImageFilter.GaussianBlur(120))
    im = Image.composite(im, tint(ImageEnhance.Brightness(im).enhance(0.25), TEAL_DK, 0.55), spot)
    im = scrim(im, gradient('y', [(0, 0), (0.62, 0), (0.8, 220), (1, 245)]), (2, 10, 12))
    im = text(im, (W // 2, 668), 'BIOSHOCK IS BACK', font('Anton', 112), WHITE, 'ms', 0, shadow=16)
    return deco_rule(im, 690, 460, 820, GOLD, 3)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    made = []
    for name, fn in [('1_cinematic', cinematic), ('2_clickworthy', clickworthy), ('3_minimal', minimal)]:
        p = OUT / f'GLITCHLAB_BioShock_thumb_{name}.jpg'
        fn().save(p, quality=92, optimize=True, progressive=True)
        made.append(p)
        print(p.relative_to(ROOT), p.stat().st_size // 1024, 'KB')
    # Mobile check: three thumbnails at YouTube's mobile feed width (~360 px) side by side.
    sheet = Image.new('RGB', (3 * 380 + 20, 240), (24, 24, 24))
    for i, p in enumerate(made):
        sheet.paste(Image.open(p).resize((360, 202), Image.LANCZOS), (20 + i * 380, 19))
    sheet.save(OUT / 'mobile_preview.png')


if __name__ == '__main__':
    main()
