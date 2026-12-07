"""Contact sheet: python3 scripts/contact-sheet.py <out.jpg> <img> [img ...] (3 columns, filename under each)."""
import sys
from PIL import Image, ImageDraw

out, files = sys.argv[1], sys.argv[2:]
W, cols = 640, 3
ims = [Image.open(f).convert('RGB') for f in files]
h = int(W * 9 / 16)
rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (W * cols, (h + 26) * rows), (40, 40, 40))
d = ImageDraw.Draw(sheet)
for k, (f, im) in enumerate(zip(files, ims)):
    im = im.resize((W, h))
    x, y = (k % cols) * W, (k // cols) * (h + 26)
    sheet.paste(im, (x, y))
    d.text((x + 6, y + h + 6), f.split('/')[-1], fill=(255, 255, 255))
sheet.save(out, quality=85)
