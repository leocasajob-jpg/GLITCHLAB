"""Final pass on thumb 1 (cinematic): edits the existing JPG, no recomposition.
+15% light on the Big Daddy only, soft rim light, slightly calmer reds; PNG < 2 MB."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
D = Path(__file__).resolve().parents[2] / 'exports/bioshock/thumbnails'
im = np.asarray(Image.open(D / 'GLITCHLAB_BioShock_thumb_1_cinematic.jpg').convert('RGB')).astype(np.float32) / 255
r, g, b = im[..., 0], im[..., 1], im[..., 2]
H, W = r.shape
yy, xx = np.mgrid[0:H, 0:W]
# Character region: ellipse around the figure, never left of the text block (x < 615).
area = (((xx - 870) / 330) ** 2 + ((yy - 380) / 330) ** 2 < 1) & (xx > 615)
area = np.asarray(Image.fromarray((area * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(25))) / 255.0
area = area * np.clip((xx - 605) / 70.0, 0, 1)  # feathered, text block untouched
# Subject = warm/neutral pixels (not the teal glass behind).
subj = np.clip((r - g + 0.08) * 6, 0, 1) * area
subj = np.asarray(Image.fromarray((subj * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))) / 255.0
# 1. +15% light on the character.
out = im * (1 + 0.15 * subj[..., None])
# 2. Rim light: outer edge of the subject mask, cool teal-white to match the scene light.
m = Image.fromarray((subj * 255).astype(np.uint8))
edge = np.asarray(m.filter(ImageFilter.MaxFilter(9))).astype(np.float32) - np.asarray(m.filter(ImageFilter.MinFilter(9)))
edge = np.asarray(Image.fromarray(np.clip(edge, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4))) / 255.0 * area
out = out + edge[..., None] * np.array([0.32, 0.55, 0.52]) * 0.45
# 3. Reds: -15% saturation on strongly red pixels only.
red = np.clip((r - np.maximum(g, b) - 0.25) * 4, 0, 1)
lum = (0.299 * out[..., 0] + 0.587 * out[..., 1] + 0.114 * out[..., 2])[..., None]
out = out + (lum - out) * (0.15 * red)[..., None]
res = Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8))
p = D / 'GLITCHLAB_BioShock_thumb_FINAL_1280x720.png'
res.save(p, optimize=True)
res.resize((160, 90), Image.LANCZOS).save(D / 'check_160x90.png')
res.resize((160, 90), Image.LANCZOS).resize((640, 360), Image.NEAREST).save(D / 'check_160x90_zoom4x.png')
print(p.name, p.stat().st_size, res.size)
