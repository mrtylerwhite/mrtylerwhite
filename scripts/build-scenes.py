"""Wallpapers behind the case study covers. Original brand artwork: the Builder Loop's target rings, as dark
burgundy grooves catching copper light. No landscapes or photos.  python3 scripts/build-scenes.py"""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
W, H = 1920, 1440  # 4:3, same as the cards
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
y, x = np.mgrid[0:H, 0:W].astype(float); u, v = x / H, y / H

def render(name, height, pitch, light, glow, line, seed):
    """Shade a field of grooves (height, in groove units) with one copper light."""
    r = np.random.default_rng(seed)
    p = height % 1
    groove = np.sin(np.pi * p) ** .8                       # rounded track, dark seam between tracks
    gy, gx = np.gradient(height); n = np.hypot(gx, gy) + 1e-9; gx, gy = gx / n, gy / n
    side = np.cos(np.pi * p)                               # which wall of the track faces the light
    lx, ly = light[0] - u, light[1] - v; d = np.hypot(lx, ly); lx, ly = lx / d, ly / d
    facing = np.clip(-(gx * lx + gy * ly) * side, 0, 1)
    fall = np.exp(-(d / glow) ** 1.7)
    img = rgb("#14050C")[None, None] + (rgb("#2A0B18") - rgb("#14050C")) * groove[..., None]
    img = img + (rgb("#7E2F2B") - img) * (facing ** 1.4 * fall * .85)[..., None]
    img = img + (rgb("#D16D54") - img) * (facing ** 7 * fall ** 1.5 * .7)[..., None]
    k = np.abs(height - line)                              # one lit track: the loop itself
    core = np.exp(-(k / .045) ** 2) * (.25 + .75 * fall); halo = np.exp(-(k / .55) ** 2) * (.1 + .5 * fall)
    img = img + (rgb("#C95336") - img) * (halo * .45)[..., None]
    img = img + (rgb("#F4BEB1") - img) * (core * .85)[..., None]
    img *= (1 - .35 * np.clip(np.hypot(u - .667, v - .5) - .45, 0, 1))[..., None]
    img += r.standard_normal((H, W, 1)) * 1.6
    Image.fromarray(np.clip(img, 0, 255).astype("uint8")).resize((1280, 960), Image.LANCZOS).save(f"assets/images/case-studies/scenes/{name}.webp", quality=80, method=6)

# loop: rings around a target just off the lower right corner
render("loop", np.hypot(u - 1.16, v - .86) / .075, .075, (.95, -.05), 1.05, 12, 3)
# aim: two targets pulling the rings together, light from the left
a, b = np.hypot(u + .02, v - .10), np.hypot(u - 1.42, v - 1.02)
s = .16; blend = -s * np.log(np.exp(-a / s) + np.exp(-b / s))
render("aim", blend / .068, .068, (.20, 1.08), 1.0, 8, 7)
