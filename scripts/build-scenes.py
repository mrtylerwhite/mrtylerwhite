"""Desktop-wallpaper scenes that sit behind product shots on case studies.
Original artwork: layered ridges in brand burgundy, copper and off-white.  python3 scripts/build-scenes.py"""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, gaussian_filter1d
W, H = 1800, 1125
hexc = lambda h: np.array([int(h[i:i+2], 16) for i in (1, 3, 5)], float)

def scene(name, sky, near, far, sun, seed, layers=6, horizon=.40):
    r = np.random.default_rng(seed)
    y, x = np.mgrid[0:H, 0:W].astype(float); v = y / H; u = x / W
    stops = np.linspace(0, .75, len(sky)); img = np.stack([np.interp(v, stops, [hexc(c)[k] for c in sky]) for k in range(3)], -1)
    d = np.hypot((u - sun[0]) * W / H, v - sun[1])
    img += (hexc(sun[2]) - img) * (np.exp(-(d / .34) ** 2) * .75)[..., None]
    cloud = sum(gaussian_filter(r.standard_normal((H, W)), (s, s * 7)) * s ** 1.45 for s in (6, 14, 30)); cloud = np.clip(cloud / cloud.std(), 0, 3) / 3
    img += (hexc(sun[2]) - img) * (cloud * np.clip(1 - v / .55, 0, 1) * .55)[..., None]
    for i in range(layers):
        t = i / (layers - 1)
        line = sum(gaussian_filter1d(r.standard_normal(W * 2), s)[W // 2:W // 2 + W] * s ** 1.02 for s in (5, 16, 50, 140))
        line = (line - line.mean()) / line.std()
        top = (horizon + t ** 1.15 * .5) - line * (.030 + .022 * t)
        depth = v - top[None, :]
        m = np.clip(depth * H / 1.6, 0, 1)
        c = hexc(far) * (1 - t) + hexc(near) * t
        haze = np.clip(depth / .22, 0, 1) * (1 - t) * .55
        tex = gaussian_filter(r.standard_normal((H, W)), (2.2, 9)); tex /= tex.std()
        rim = np.exp(-np.clip(depth, 0, 1) / .012) * .22 * (1 - t * .6)
        lay = c + (hexc(sun[2]) - c)[None, None] * np.clip(haze * .5 + rim, 0, 1)[..., None]
        lay = lay * (1 + tex * .028)[..., None]
        img = img * (1 - m[..., None]) + lay * m[..., None]
    img += r.standard_normal((H, W, 1)) * 2.4
    Image.fromarray(np.clip(img, 0, 255).astype("uint8")).resize((1600, 1000), Image.LANCZOS).save(f"assets/images/case-studies/scenes/{name}.webp", quality=72, method=6)

scene("dusk", ["#3A1024", "#7A2F35", "#D16D54", "#F2B79B"], "#1E0711", "#A34F48", (.70, .40, "#FFD9BF"), 11)
scene("dawn", ["#D9C3BA", "#F0D9CB", "#FBEBDD", "#FFF4EA"], "#7C3A3A", "#DDB4A2", (.28, .36, "#FFF6EC"), 24)
