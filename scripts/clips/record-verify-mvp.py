"""Rebuilds Verify's first graphics tool for the case study: the reviewer drags a box around every graphic in the source,
the tool tries to match it in the new file, the reviewer confirms, then does it again. Fifteen times.
The documents are a made-up pharma carton (flat dieline), v3 for 30 tablets and v4 for 60, so the same 15 graphics move and resize.
Zone boxes, tag and toolbar follow the original design (wp-content/uploads/2023/11/Rectangle-36-1.webp).
Serve the repo first:  python3 -m http.server 4329    then:  python3 scripts/clips/record-verify-mvp.py <lucide icons dir>"""
import os, random, re, shutil, subprocess, sys, tempfile
from PIL import Image
from playwright.sync_api import sync_playwright
OUT, FPS, W, H, SCALE = "assets/images/case-studies/verify/verify-mvp", 30, 1000, 625, 2
ico = lambda n: re.search(r"<svg.*?>(.*)</svg>", open(f"{sys.argv[1]}/{n}.svg").read(), re.S).group(1)
svg = lambda body, s=16, w=2: f'<svg width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round">{body}</svg>'
CSS = """
#app,.rec,.scrim,.toast{display:none!important}
.vbar{position:fixed;inset:56px 0 auto;height:46px;background:#1f2126;border-bottom:1px solid #000;display:flex;align-items:center;justify-content:center;gap:8px;font-size:12px}
.vbar i{white-space:nowrap;font-style:normal;height:28px;min-width:28px;padding:0 9px;border:1px solid #3a3c42;border-radius:4px;background:#292b30;display:inline-flex;align-items:center;gap:7px;justify-content:center}
.vbar span{white-space:nowrap;color:#b0b7bd} .vbar .half{flex:1;display:flex;gap:7px;align-items:center;justify-content:center}
.docs{position:fixed;inset:102px 0 0;background:#000;display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:0 10px}
.col{min-width:0} .file{height:36px;display:flex;align-items:center;gap:8px;font-size:12.5px} .file em{font-style:normal;color:#8c9298} .file .x{margin-left:auto;color:#EA3632}
.file b{width:14px;height:16px;border-radius:2px;background:#f15642;font:700 5px/16px "Open Sans";text-align:center}
.page{position:relative;background:#fff;color:#111;height:477px;box-shadow:0 0 0 3px #2a2c31}
.slug{position:absolute;left:20px;right:20px;top:12px;display:flex;justify-content:space-between;font-size:8px;color:#6b7080;border-bottom:1px solid #dfe2e8;padding-bottom:5px} .slug b{color:#111;font-size:9.5px;display:block}
.art{position:absolute;left:20px;top:54px;width:440px;height:374px} .art>svg.die{position:absolute;inset:0;overflow:visible}
.art p{position:absolute;margin:0;font-size:5.6px;line-height:1.35;color:#33413f} .art p.h{font-weight:700;font-size:7.5px;color:#0b6b5f} .art p.n{font-weight:800;letter-spacing:-.02em;color:#0b6b5f;line-height:1} .art p.s{font-size:8.5px;font-weight:600;color:#17302c} .art p.q{font-size:8px;font-weight:700;color:#fff}
.t{position:absolute;display:block} .t svg{display:block;width:100%;height:100%}
.inks{position:absolute;left:20px;bottom:12px;display:flex;gap:10px;font-size:7px;color:#6b7080} .inks i{width:9px;height:9px;display:inline-block;margin-right:4px;vertical-align:-1px}
.zone{position:absolute;border:2px solid #3f8cff;z-index:3} .zone.done{border-color:rgba(63,140,255,.75)}
.zone u{position:absolute;width:8px;height:8px;background:#fff;border:1.5px solid #3f8cff}
.tag{position:absolute;left:-2px;bottom:100%;height:17px;padding:0 6px;background:#3f8cff;color:#fff;font-size:9.5px;font-weight:600;display:flex;align-items:center;gap:3px;white-space:nowrap;border-radius:2px 2px 0 0}
.tag em{font-style:normal} .done .tag em{display:none}
.tools{position:absolute;left:50%;top:calc(100% + 5px);transform:translateX(-50%);height:30px;padding:0 9px;background:#2d2f34;color:#fff;border-radius:4px;display:flex;align-items:center;gap:11px;box-shadow:0 6px 16px -4px rgba(0,0,0,.55);z-index:6}
.tools s{width:1px;height:14px;background:#4a4d55} .tools .ok.on{color:#2ED2AB}
#ring{position:fixed;z-index:98;width:34px;height:34px;margin:-17px;border-radius:50%;border:3px solid #3f8cff;opacity:0}
#cur{position:fixed;z-index:99;left:0;top:0;width:26px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.5))}"""
CUR = '<svg viewBox="0 0 24 24"><path d="M5 3l14 8-6.2 1.6L9.6 19z" fill="#fff" stroke="#111" stroke-width="1.2" stroke-linejoin="round"/></svg>'
G, L = "#0b6b5f", "#8fd3b6"
random.seed(7)
def pict(n, no=False):   # pharma pictogram: ring + symbol
    return f'<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18.5" fill="#fff" stroke="{"#c8372d" if no else G}" stroke-width="2.2"/><g transform="translate(8 8)" fill="none" stroke="{"#c8372d" if no else G}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{ico(n)}</g></svg>'
def barcode():
    x, o = 6, ""
    while x < 104: w = random.choice([1, 1, 1.6, 2.4]); o += f'<rect x="{x}" y="4" width="{w}" height="27" fill="#111"/>'; x += w + random.choice([1, 1.4, 2.2])
    return f'<svg viewBox="0 0 110 42"><rect width="110" height="42" fill="#fff"/>{o}<text x="55" y="38.5" font-size="6.5" text-anchor="middle" font-family="Open Sans" fill="#111" letter-spacing="1.6">0 00000 12345 7</text></svg>'
def matrix():
    n = 16; o = "".join(f'<rect x="{x}" y="{y}" width="1.03" height="1.03"/>' for y in range(n) for x in range(n) if x == 0 or y == n - 1 or (y == 0 and x % 2 == 0) or (x == n - 1 and y % 2) or (0 < x < n - 1 and 0 < y < n - 1 and random.random() < .5))
    return f'<svg viewBox="-1 -1 18 18"><rect x="-1" y="-1" width="18" height="18" fill="#fff"/><g fill="#111">{o}</g></svg>'
def blister():
    p = "".join(f'<g transform="translate({17 + c * 21.5} {17 + r * 26})"><ellipse rx="9.4" ry="10.6" fill="#c3ccd0"/><ellipse cy="-.8" rx="7.6" ry="8.8" fill="url(#pl)"/><path d="M-5 -.8h10" stroke="#5fae93" stroke-width="1"/></g>' for r in range(2) for c in range(5))
    return f'<svg viewBox="0 0 120 60" preserveAspectRatio="none"><defs><linearGradient id="fo" x2="1" y2="1"><stop stop-color="#eef2f3"/><stop offset=".5" stop-color="#cfd8db"/><stop offset="1" stop-color="#e8edef"/></linearGradient><radialGradient id="pl" cx=".4" cy=".3"><stop stop-color="#e6fff3"/><stop offset="1" stop-color="#8fd3b6"/></radialGradient></defs><rect x=".5" y=".5" width="119" height="59" rx="6" fill="url(#fo)" stroke="#aab6ba"/>{p}</svg>'
ART = {
 0: f'<svg viewBox="0 0 40 40"><path d="M20 2 36 11v18L20 38 4 29V11Z" fill="{G}"/><path d="M20 9c7 5 7 17 0 22-7-5-7-17 0-22Z" fill="{L}"/><path d="M20 12v17" stroke="{G}" stroke-width="1.6"/></svg>',
 1: f'<svg viewBox="0 0 40 40"><rect x="1" y="1" width="38" height="38" rx="5" fill="#fff" stroke="#c8372d" stroke-width="2"/><text x="20" y="21" font-size="16" font-weight="800" text-anchor="middle" font-family="Open Sans" fill="#c8372d">Rx</text><text x="20" y="32" font-size="8.5" font-weight="700" text-anchor="middle" font-family="Open Sans" fill="#c8372d">only</text></svg>',
 2: blister(),
 3: f'<svg viewBox="0 0 72 24"><circle cx="11" cy="12" r="9" fill="none" stroke="#fff" stroke-width="3"/><circle cx="11" cy="12" r="3" fill="{L}"/><text x="25" y="15.3" font-size="9" font-weight="700" font-family="Open Sans" fill="#fff">Sample Co</text></svg>',
 4: pict("sun"), 5: pict("moon"), 6: pict("glass-water"), 7: pict("utensils"), 8: barcode(),
 9: pict("thermometer"), 10: pict("umbrella"), 11: pict("baby", True), 12: pict("wine-off", True), 13: matrix(), 14: pict("recycle")}
# x, y, w, h of each graphic on the flat carton
SRC = {8: (24, 262, 110, 42), 4: (30, 78, 38, 38), 5: (90, 78, 38, 38), 6: (30, 144, 38, 38), 7: (90, 144, 38, 38), 9: (160, 62, 36, 36), 10: (160, 124, 36, 36), 11: (160, 186, 36, 36), 12: (160, 248, 36, 36),
       0: (226, 62, 38, 38), 1: (326, 62, 34, 34), 2: (230, 180, 124, 66), 3: (226, 284, 72, 24), 13: (384, 70, 44, 44), 14: (388, 252, 36, 36)}
NEW = {1: (12, 64, 34, 34), 0: (116, 60, 48, 48), 2: (16, 180, 144, 76), 3: (92, 284, 76, 25), 14: (189, 74, 36, 36), 13: (184, 246, 46, 46), 6: (256, 80, 38, 38), 4: (322, 80, 38, 38), 7: (256, 148, 38, 38), 5: (322, 148, 38, 38), 8: (250, 262, 116, 44),
       11: (391, 64, 36, 36), 9: (391, 126, 36, 36), 12: (391, 188, 36, 36), 10: (391, 250, 36, 36)}
ORDER = [0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 8, 13, 14]
def die(panels, front):   # cut line, fold lines, flaps, brand band on the front
    T, B, F = 48, 318, 44; o = ""; f = dict(zip("xw", panels[front]))
    o += f'<rect x="{f["x"]}" y="{T}" width="{f["w"]}" height="{B - T}" fill="#f1faf6"/><path d="M{f["x"]} 274q{f["w"] * .5} -22 {f["w"]} 0V{B}h-{f["w"]}Z" fill="{G}"/>'
    for i, (x, w) in enumerate(panels):
        big = w > 100; h = F if big else 30; k = 7
        if big: o += f'<rect x="{x}" y="{T - F}" width="{w}" height="{F}" fill="{G if i == front else "#fff"}"/><rect x="{x}" y="{B}" width="{w}" height="{F}" fill="{G if i == front else "#fff"}"/>'
        o += f'<path d="M{x} {T}l{0 if big else k} -{h}h{w - (0 if big else 2 * k)}l{0 if big else k} {h}M{x} {B}l{0 if big else k} {h}h{w - (0 if big else 2 * k)}l{0 if big else k} -{h}" fill="none" stroke="#e0218a" stroke-width=".9"/>'
        o += f'<path d="M{x} {T}h{w}M{x} {B}h{w}M{x + w} {T}V{B}" fill="none" stroke="#e0218a" stroke-width=".7" stroke-dasharray="3 2.4"/>'
    x0, x1 = panels[0][0], panels[-1][0] + panels[-1][1]
    return f'<svg class="die" width="440" height="374">{o}<path d="M{x0} {T}V{B}M{x1} {T}V{B}" stroke="#e0218a" stroke-width=".9"/></svg>'
P = lambda x, y, w, t, c="", st="": f'<p class="{c}" style="left:{x}px;top:{y}px;width:{w}px;{st}">{t}</p>'
def words(front, back, sideA, sideB, count, size):   # the copy that surrounds the graphics
    fx, fw = front; bx, bw = back; c = "text-align:center"
    return (P(fx + 14, 114, fw, "Examplin", "n", f"font-size:{size}px") + P(fx + 14, 114 + size + 4, fw - 20, "200 mg film-coated tablets", "s") + P(fx + 14, 114 + size + 18, fw - 28, "For oral use. Read the package leaflet before use.")
      + P(fx + 14, 14, fw, f"Examplin 200 mg · {count} tablets", "q") + P(fx + 14, 332, fw, f"{count} film-coated tablets", "q")
      + P(bx + 12, 56, bw, "How to take", "h") + P(bx + 12, 206 if count == 30 else 206, bw - 22, "Each tablet contains 200 mg of examplin. Also contains lactose. See leaflet for further information. Swallow whole with water. Do not exceed the stated dose. Keep this carton with the leaflet inside.")
      + P(sideA[0] + 4, sideA[2], sideA[1] - 8, "LOT 000000<br>EXP 00/0000<br>SN 0000000000", "", c))
def labels(pos, names): return "".join(P(pos[k][0] - 14, pos[k][1] + pos[k][3] + 2, pos[k][2] + 28, t, "", "text-align:center") for k, t in names.items())
CAP = {4: "Morning", 5: "Evening", 6: "With water", 7: "With food", 9: "Below 25°C", 10: "Keep dry", 11: "Keep from children", 12: "No alcohol", 14: "Recycle carton"}
arts = lambda pos: "".join(f'<div class="t" data-k="{k}" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px">{ART[k]}</div>' for k, (x, y, w, h) in pos.items())
BODY = {"src": die([(14, 130), (144, 68), (212, 160), (372, 68)], 2) + words((212, 160), (14, 130), (372, 68, 122), 0, 30, 27) + labels(SRC, CAP) + arts(SRC),
        "new": die([(0, 176), (176, 62), (238, 140), (378, 62)], 0) + words((0, 176), (238, 140), (176, 62, 210), 0, 60, 31) + labels(NEW, CAP) + arts(NEW)}
inks = "".join(f'<span><i style="background:{c}"></i>{t}</span>' for c, t in ((G, "Green 1"), (L, "Green 2"), ("#c8372d", "Warning red"), ("#111", "Black"), ("#e0218a", "Dieline, does not print")))
page = lambda cls, name, n: f'<div class="col {cls}"><div class="file"><b>PDF</b>{name} <em>({"Source" if cls == "src" else "New"})</em><span class="x">{svg(ico("x"), 15)}</span></div><div class="page"><div class="slug"><span><b>Examplin 200 mg, {n} tablets</b>Folding carton, flat</span><span style="text-align:right">Artwork for approval<br>Sample artwork, not a real product</span></div><div class="art">{BODY[cls]}</div><div class="inks">{inks}</div></div></div>'
half = f'<div class="half"><i>1</i><span>of 1</span><i>{svg(ico("minus"), 13)}</i><i>{svg(ico("plus"), 13)}</i><i>Fit to width {svg(ico("chevron-down"), 12)}</i><i>{svg(ico("rotate-cw"), 13)}</i></div>'
HTML = f'<div class="vbar">{half}<i>{svg(ico("lock"), 13)} Sync Scrolling</i>{half}</div><div class="docs">{page("src", "Examplin_Carton_v3.pdf", 30)}{page("new", "Examplin_Carton_v4.pdf", 60)}</div><div id="ring"></div><div id="cur">{CUR}</div>'
JS = """()=>{const q=(c,k)=>document.querySelector('.'+c+' [data-k="'+k+'"]');const P=4;
window.rect=(c,k)=>{const r=q(c,k).getBoundingClientRect();return [r.left-P,r.top-P,r.right+P,r.bottom+P]};
window.box=(c,id,x0,y0,x1,y1)=>{const p=document.querySelector('.'+c+' .page'),o=p.getBoundingClientRect();let z=document.getElementById(id);if(!z){z=document.createElement('div');z.id=id;z.className='zone';p.append(z)}z.style.cssText+=`;left:${x0-o.left}px;top:${y0-o.top}px;width:${x1-x0}px;height:${y1-y0}px`;return z};
window.handles=id=>{const z=document.getElementById(id);[[0,0],[.5,0],[1,0],[0,.5],[1,.5],[0,1],[.5,1],[1,1]].forEach(([a,b])=>{const u=document.createElement('u');u.style.cssText=`left:calc(${a*100}% - 4px);top:calc(${b*100}% - 4px)`;z.append(u)})};
window.match=(k,n,I)=>{const r=rect('new',k),z=box('new','n'+k,...r);z.innerHTML='<span class="tag"'+(r[0]>900?' style="left:auto;right:-2px"':'')+'>'+I.img+'<em>Graphic Zone:&nbsp;</em>'+n+'</span><span class="tools">'+I.match+'<s></s>'+I.trash+'<span class="ok">'+I.check+'</span></span>'};
window.confirmZ=k=>{document.querySelectorAll('#s'+k+' u').forEach(u=>u.remove());document.querySelector('#n'+k+' .tools').remove();['s','n'].forEach(p=>document.getElementById(p+k).classList.add('done'))}}"""

with sync_playwright() as p:
    d = tempfile.mkdtemp(); n = 0
    g = p.chromium.launch().new_page(viewport={"width": W, "height": H}, device_scale_factor=SCALE)
    g.goto("http://localhost:4329/prototypes/verify/?clean"); g.evaluate("document.fonts.ready"); g.add_style_tag(content=CSS)
    g.evaluate("h=>{document.body.insertAdjacentHTML('beforeend',h)}", HTML); g.evaluate(JS); g.wait_for_timeout(300)
    I = {"img": svg(ico("image"), 11), "match": svg(ico("scan-search"), 15), "trash": svg(ico("trash-2"), 14), "check": svg(ico("check"), 16, 2.4)}
    cx, cy = 300, 560
    def put(): g.evaluate("([x,y])=>{document.getElementById('cur').style.transform=`translate(${x-5}px,${y-3}px)`}", [cx, cy])
    def frame():
        global n
        g.screenshot(path=f"{d}/{n:05d}.png"); n += 1
    def hold(s):
        for _ in range(round(s * FPS)): frame()
    def to(x, y, s, each=None):
        global cx, cy
        x0, y0, m = cx, cy, max(1, round(s * FPS))
        for i in range(1, m + 1):
            k = i / m; e = 4 * k ** 3 if k < .5 else 1 - (-2 * k + 2) ** 3 / 2
            cx, cy = x0 + (x - x0) * e, y0 + (y - y0) * e; put()
            if each: each()
            frame()
    def click(s):   # hold for s seconds with a ring so every press is visible
        m = max(2, round(s * FPS))
        for i in range(m):
            k = i / m; g.evaluate("([x,y,k])=>{const r=document.getElementById('ring');r.style.cssText=`left:${x}px;top:${y}px;opacity:${1-k};transform:scale(${.4+k})`}", [cx, cy, k]); frame()
        g.evaluate("()=>{document.getElementById('ring').style.opacity=0}")
    if len(sys.argv) > 2: g.evaluate("([k,I])=>{match(k,1,I);match(9,9,I)}", [0, I]); g.screenshot(path=sys.argv[2]); sys.exit()
    put(); hold(.5)
    for j, i in enumerate(ORDER):
        v = 1 if j < 2 else max(.16, .62 * .8 ** (j - 2))            # the first two in real time, then it speeds up so you get through all 15
        x0, y0, x1, y1 = g.evaluate("k=>rect('src',k)", i)
        to(x0, y0, .55 * v); click(.3 * v)
        to(x1, y1, .75 * v, lambda: g.evaluate("([id,a,b,c,d])=>{box('src',id,a,b,c,d)}", [f"s{i}", x0, y0, max(x0 + 1, cx), max(y0 + 1, cy)]))
        g.evaluate("id=>handles(id)", f"s{i}"); hold(.4 * v)
        g.evaluate("([k,n,I])=>match(k,n,I)", [i, j + 1, I]); hold(.45 * v)
        bx = g.locator(f"#n{i} .ok").bounding_box(); to(bx["x"] + 8, bx["y"] + 9, .6 * v)
        g.evaluate("k=>document.querySelector('#n'+k+' .ok').classList.add('on')", i); click(.36 * v)
        g.evaluate("k=>confirmZ(k)", i)
        if j == 6: shot = n - 2
    hold(1.8)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(FPS), "-i", f"{d}/%05d.png", "-c:v", "libx264", "-preset", "slow", "-crf", "22", "-pix_fmt", "yuv420p", "-movflags", "+faststart", OUT + ".mp4"], check=True)
    Image.open(f"{d}/{shot:05d}.png").convert("RGB").save(OUT + ".webp", quality=80, method=6)
    print(n / FPS, "s", os.path.getsize(OUT + ".mp4") // 1024, "KB"); shutil.rmtree(d)
