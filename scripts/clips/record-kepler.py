"""Re-shoots single pieces of the Kepler prototype for the case study, frame by frame.
Serve the repo first:  python3 -m http.server 4329     then:  python3 scripts/clips/record-kepler.py [connect|status|data ...]
Virtual clock + stepped CSS animations, so every frame is sharp and the timing never drifts."""
import math, os, shutil, subprocess, sys, tempfile
from playwright.sync_api import sync_playwright
OUT, FPS = "assets/images/case-studies/kepler", 30
HOOK = "\n  window.__k = { S: function () { return S; }, ui: function () { return ui; }, pipe: pipe, addNode: addNode, renderCanvas: renderCanvas, renderBuilder: renderBuilder, openPipe: openPipe, select: select, run: run, viz: vizModal, id: id };\n})();"
BASE = """
*{caret-color:transparent!important} .top,.rail,.lib,.zoom,.steps,.save,.rec,.sbar{display:none!important}
#app{position:fixed!important;inset:0!important;margin:0!important;padding:0!important;height:100vh!important} .props{display:none}
.toast{left:50%!important;top:28px!important;width:max-content;max-width:calc(100vw - 72px);white-space:normal!important;line-height:1.45;font-size:16px!important;padding:14px 18px!important}
.node .ibtn{display:none} .node__n{overflow:visible!important}
.banner{left:36px!important;right:36px;bottom:32px!important;min-width:0!important;transform:none!important;animation:none!important;font-size:16px;padding:14px 18px!important}
#cur{position:fixed;z-index:999;left:0;top:0;width:26px;pointer-events:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.5))}"""
CUR = '<svg viewBox="0 0 24 24"><path d="M5 3l14 8-6.2 1.6L9.6 19z" fill="#fff" stroke="#111" stroke-width="1.2" stroke-linejoin="round"/></svg>'

class Shot:
    def __init__(s, b, w, h, css="", scale=1.5):
        s.d = tempfile.mkdtemp(); s.n = 0; s.pg = b.new_page(viewport={"width": w, "height": h}, device_scale_factor=scale)
        s.pg.clock.install()
        def js(r):
            t = r.fetch(); body = t.text(); i = body.rstrip().rfind("})();"); r.fulfill(response=t, body=body[:i] + HOOK.lstrip("\n"))
        s.pg.route("**/kepler.js*", js)
        s.pg.goto("http://localhost:4329/prototypes/kepler/?clean"); s.pg.evaluate("document.fonts.ready")
        s.pg.add_style_tag(content=BASE + css)
        s.pg.evaluate("h=>{const c=document.createElement('div');c.id='cur';c.innerHTML=h;document.body.append(c)}", CUR)
        s.x, s.y = w * .5, h * .9; s.put()
    def put(s): s.pg.mouse.move(s.x, s.y); s.pg.evaluate("([x,y])=>{const c=document.getElementById('cur');c.style.transform=`translate(${x-5}px,${y-3}px)`}", [s.x, s.y])
    def frame(s):
        dt = 1000 / FPS
        s.pg.clock.run_for(round(dt))
        s.pg.evaluate("dt=>document.getAnimations().forEach(a=>{if(a.playState==='finished')return;a.pause();const t=(a.currentTime||0)+dt,e=a.effect.getComputedTiming().endTime;if(e!==Infinity&&t>=e)a.finish();else a.currentTime=t})", dt)
        s.pg.screenshot(path=f"{s.d}/{s.n:05d}.png"); s.n += 1
    def hold(s, sec):
        for _ in range(round(sec * FPS)): s.frame()
    def to(s, x, y, sec=.7):
        x0, y0, n = s.x, s.y, max(1, round(sec * FPS))
        for i in range(1, n + 1):
            k = i / n; e = 4 * k ** 3 if k < .5 else 1 - (-2 * k + 2) ** 3 / 2
            s.x = x0 + (x - x0) * e; s.y = y0 + (y - y0) * e + math.sin(k * math.pi) * -10; s.put(); s.frame()
    def at(s, sel):
        b = s.pg.locator(sel).first.bounding_box(); return b["x"] + b["width"] / 2, b["y"] + b["height"] / 2
    def click(s, sel, sec=.7): s.to(*s.at(sel), sec); s.pg.mouse.down(); s.frame(); s.pg.mouse.up(); s.frame()
    def drag(s, a, b, sec=1.0): s.to(*s.at(a), .6); s.hold(.12); s.pg.mouse.down(); s.frame(); s.to(*s.at(b), sec); s.hold(.35); s.pg.mouse.up(); s.frame()
    def save(s, name, poster):
        o = f"{OUT}/{name}"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(FPS), "-i", f"{s.d}/%05d.png", "-c:v", "libx264", "-preset", "slow", "-crf", "21", "-pix_fmt", "yuv420p", "-movflags", "+faststart", o + ".mp4"], check=True)
        from PIL import Image
        Image.open(f"{s.d}/{min(s.n - 1, round(poster * FPS)):05d}.png").convert("RGB").save(o + ".webp", quality=82, method=6)
        print(name, s.n / FPS, "s", os.path.getsize(o + ".mp4") // 1024, "KB"); shutil.rmtree(s.d); s.pg.close()

SETUP = """nodes=>{const k=__k,p=k.S().pipelines[0];p.nodes=[];p.edges=[];p.zoom=1.42;p.pan=[0,0];k.openPipe(p.id);p.zoom=1.42;p.pan=[0,0];
 const m={};nodes.forEach(([key,kind,x,y])=>{const n=k.addNode(p,kind,x,y);m[key]=n.id});window.__m=m;k.renderCanvas();return m}"""
LINK = "([a,b])=>{const p=__k.pipe();p.edges.push({id:'x'+a+b,from:__m[a],to:__m[b]});__k.renderCanvas()}"

def connect(b):
    s = Shot(b, 880, 880)
    m = s.pg.evaluate(SETUP, [["one", "onehot", 60, 110], ["rf", "rf", 330, 440]])
    s.hold(.7); s.drag(f'[data-out="{m["one"]}"]', f'[data-in="{m["rf"]}"]', 1.1); s.to(180, 640, .8); s.hold(1.7)
    sp = s.pg.evaluate("()=>{const p=__k.pipe(),n=__k.addNode(p,'split',195,275);n.fresh=true;__m.sp=n.id;__k.renderCanvas();return n.id}"); s.hold(.7)
    s.drag(f'[data-out="{m["one"]}"]', f'[data-in="{sp}"]', .8); s.hold(.4)
    s.drag(f'[data-out="{sp}"]', f'[data-in="{m["rf"]}"]', .8); s.to(150, 690, .8); s.hold(1.9)
    s.save("piece-connect", 3.6)

def status(b):
    css = ".props{display:flex!important;position:fixed!important;right:36px;top:36px;width:300px!important;height:auto!important;border-radius:10px;overflow:hidden;z-index:20;box-shadow:0 0 0 1px #2a3643,0 30px 60px -20px #000} .props h2{display:none} .props__empty{display:none} .props:has(.props__empty){display:none!important} .props .btn{display:none}"
    s = Shot(b, 880, 880, css)
    m = s.pg.evaluate(SETUP, [["csv", "csv", 30, 60], ["fill", "fill", 90, 185], ["split", "split", 150, 310], ["rf", "rf", 330, 435]])
    for e in (["csv", "fill"], ["fill", "split"], ["split", "rf"]): s.pg.evaluate(LINK, e)
    s.pg.evaluate("()=>{const p=__k.pipe();p.nodes.filter(n=>n.k==='rf')[0].vals['Max depth']=''}")
    s.hold(.5); s.pg.evaluate("()=>__k.run(__k.pipe())"); s.hold(1.3)
    f = "#props .fld.is-bad input"; s.click(f, .9); s.hold(.25)
    for c in "12": s.pg.keyboard.type(c); s.hold(.16)
    s.pg.keyboard.press("Tab"); s.hold(.3); s.to(120, 700, .7)
    s.pg.evaluate("()=>{__k.select([]);__k.run(__k.pipe())}"); s.hold(3.2); s.hold(2.0)
    s.save("piece-status", 6.2)

def data(b):
    s = Shot(b, 1180, 760, ".scrim{background:var(--panel)!important} .modal--wide{width:100vw!important;height:100vh!important;max-width:none!important;max-height:none!important;box-shadow:none!important} .scrim.is-on .modal{animation:none!important} .m-h{padding:20px 24px!important} .m-h .ibtn{display:none}")
    m = s.pg.evaluate(SETUP, [["csv", "csv", 60, 60], ["fill", "fill", 60, 200]]); s.pg.evaluate(LINK, ["csv", "fill"])
    v = "k=>{const p=__k.pipe();__k.viz(p,p.nodes.filter(n=>n.k===k)[0])}"
    s.pg.evaluate(v, "csv"); s.x, s.y = 520, 640; s.put(); s.hold(.9)
    s.to(*s.at("td.is-null"), .9); s.hold(.6); s.to(*s.at(".viz__side .bad"), .9); s.hold(1.3)
    s.pg.evaluate(v, "fill"); s.hold(1.0); s.to(*s.at('[data-col="total_charges"]'), .9); s.hold(.5); s.to(1010, 420, .8); s.hold(1.7)
    s.save("piece-data", 3.2)

with sync_playwright() as p:
    b = p.chromium.launch(); want = sys.argv[1:] or ["connect", "status", "data"]
    for n in want: globals()[n](b)
    b.close()
