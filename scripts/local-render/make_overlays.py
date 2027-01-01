"""Transparent PNG sequence from Remotion -> small layers for the PC: cropped, and equal frames stored once.
  npx remotion render <Composition> DIR --sequence --image-format=png      then
  python make_overlays.py DIR OUT"""
import glob, hashlib, json, os, sys
import numpy as np, OpenImageIO as oiio
src, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True); index, seen = {}, {}
for f, p in enumerate(sorted(glob.glob(src + '/*.png'))):
    cfg = oiio.ImageSpec(); cfg['oiio:UnassociatedAlpha'] = 1; x = oiio.ImageBuf(p, 0, 0, cfg).get_pixels(oiio.UINT8)
    if x.shape[2] < 4 or not x[..., 3].any(): continue
    a = x[..., 3] > 0; ys, xs = np.where(a.any(1))[0], np.where(a.any(0))[0]; y0, y1, x0, x1 = ys[0], ys[-1] + 1, xs[0], xs[-1] + 1; c = np.ascontiguousarray(x[y0:y1, x0:x1]); h = hashlib.sha256(c.tobytes() + bytes(str(c.shape), 'ascii')).hexdigest()[:16]
    if h not in seen:
        seen[h] = f'{len(seen):04d}.png'; s = oiio.ImageSpec(c.shape[1], c.shape[0], 4, 'uint8'); s.alpha_channel = 3; s['oiio:UnassociatedAlpha'] = 1; s['png:compressionLevel'] = 9; o = oiio.ImageOutput.create('x.png'); o.open(os.path.join(out, seen[h]), s); o.write_image(c); o.close()
    index[str(f)] = [[seen[h], int(x0), int(y0)]]
json.dump(index, open(os.path.join(out, 'indice.json'), 'w')); print('frames', len(index), 'files', len(seen), 'KB', sum(os.path.getsize(q) for q in glob.glob(out + '/*.png')) // 1024)
