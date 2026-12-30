"""Shoots every Kepler clip for both case studies, frame by frame.
Serve the repo first:  python3 -m http.server 4329     then:  python3 scripts/clips/record-kepler.py [build|connect|status|data|reuse|lab|gen ...]
"gen" records one full run of the prebuilt workflow (gen-e2e) and cuts the five step clips out of it.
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
.banner{left:36px!important;right:36px;bottom:32px!important;min-width:0!important;transform:none!important;animation:none!important;font-size:16px;padding:14px 18px!important;width:auto!important;max-width:none!important}
#cur{position:fixed;z-index:999;left:0;top:0;width:26px;pointer-events:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.5))}"""
FULL = "*{caret-color:transparent!important} #cur" + BASE.split("#cur")[1]
CUR = '<svg viewBox="0 0 24 24"><path d="M5 3l14 8-6.2 1.6L9.6 19z" fill="#fff" stroke="#111" stroke-width="1.2" stroke-linejoin="round"/></svg>'

class Shot:
    def __init__(s, b, w, h, css="", scale=1.5, page="kepler", full=False, out=OUT):
        s.d = tempfile.mkdtemp(); s.n = 0; s.out = out; s.marks = {}; s.pg = b.new_page(viewport={"width": w, "height": h}, device_scale_factor=scale)
        s.pg.clock.install()
        def js(r):
            t = r.fetch(); body = t.text(); i = body.rstrip().rfind("})();"); r.fulfill(response=t, body=body[:i] + HOOK.lstrip("\n"))
        s.pg.route("**/kepler.js*", js)
        s.pg.goto(f"http://localhost:4329/prototypes/{page}/?clean"); s.pg.evaluate("document.fonts.ready")
        s.pg.add_style_tag(content=(FULL if full else BASE) + css)
        s.pg.evaluate("h=>{const c=document.createElement('div');c.id='cur';c.innerHTML=h;document.body.append(c)}", CUR)
        s.x, s.y = w * .5, h * .9; s.put()
    def put(s): s.pg.mouse.move(s.x, s.y); s.pg.evaluate("([x,y])=>{const c=document.getElementById('cur');c.style.transform=`translate(${x-5}px,${y-3}px)`}", [s.x, s.y])
    def frame(s):
        dt = 1000 / FPS
        s.pg.clock.run_for(round(dt))
        s.pg.evaluate("dt=>document.getAnimations().forEach(a=>{if(a.playState==='finished')return;a.pause();const t=(a.currentTime||0)+dt,e=a.effect.getComputedTiming().endTime;if(e!==Infinity&&t>=e)a.finish();else a.currentTime=t})", dt)
        s.pg.screenshot(path=f"{s.d}/{s.n:05d}.jpg", type="jpeg", quality=96); s.n += 1
    def hold(s, sec):
        for _ in range(round(sec * FPS)): s.frame()
    def to(s, x, y, sec=.7):
        x0, y0, n = s.x, s.y, max(1, round(sec * FPS))
        for i in range(1, n + 1):
            k = i / n; e = 4 * k ** 3 if k < .5 else 1 - (-2 * k + 2) ** 3 / 2
            s.x = x0 + (x - x0) * e; s.y = y0 + (y - y0) * e + math.sin(k * math.pi) * -10; s.put(); s.frame()
    def at(s, sel):
        b = s.pg.locator(sel).first.bounding_box(); return b["x"] + b["width"] / 2, b["y"] + b["height"] / 2
    def mark(s, name): s.marks[name] = s.n
    def ease(s, js, sec):
        n = round(sec * FPS)
        for i in range(1, n + 1): k = i / n; s.pg.evaluate(js, k * k * (3 - 2 * k)); s.frame()
    def type(s, text, gap=.055):
        for c in text: s.pg.keyboard.type(c); s.hold(gap)
    def click(s, sel, sec=.7): s.to(*s.at(sel), sec); s.pg.mouse.down(); s.frame(); s.pg.mouse.up(); s.frame()
    def drag(s, a, b, sec=1.0): s.to(*s.at(a), .6); s.hold(.12); s.pg.mouse.down(); s.frame(); s.to(*s.at(b), sec); s.hold(.35); s.pg.mouse.up(); s.frame()
    def save(s, name, poster, a=0, z=None, keep=False):
        from PIL import Image
        z = s.n if z is None else z; o = f"{s.out}/{name}"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(FPS), "-start_number", str(a), "-i", f"{s.d}/%05d.jpg", "-frames:v", str(z - a), "-c:v", "libx264", "-preset", "medium", "-crf", "24", "-maxrate", "1500k", "-bufsize", "4M", "-pix_fmt", "yuv420p", "-color_range", "tv", "-vf", "scale=in_range=pc:out_range=tv", "-movflags", "+faststart", o + ".mp4"], check=True)
        Image.open(f"{s.d}/{min(z - 1, a + round(poster * FPS)):05d}.jpg").convert("RGB").save(o + ".webp", quality=82, method=6)
        print(name, round((z - a) / FPS, 1), "s", os.path.getsize(o + ".mp4") // 1024, "KB", flush=True)
        if not keep: shutil.rmtree(s.d); s.pg.close()
    def cover(s, name, sec):
        from PIL import Image
        Image.open(f"{s.d}/{round(sec * FPS):05d}.jpg").convert("RGB").resize((1600, 1000), Image.LANCZOS).save(f"{s.out}/{name}.webp", quality=84, method=6)

SETUP = """nodes=>{const k=__k,p=k.S().pipelines[0];p.nodes=[];p.edges=[];p.zoom=1.42;p.pan=[0,0];k.openPipe(p.id);p.zoom=1.42;p.pan=[0,0];
 const m={};nodes.forEach(([key,kind,x,y])=>{const n=k.addNode(p,kind,x,y);m[key]=n.id});window.__m=m;k.renderCanvas();return m}"""
LINK = "([a,b])=>{const p=__k.pipe();p.edges.push({id:'x'+a+b,from:__m[a],to:__m[b],o:0,i:0});__k.renderCanvas()}"

def connect(b):
    s = Shot(b, 880, 880)
    m = s.pg.evaluate(SETUP, [["one", "onehot", 60, 110], ["rf", "rf", 330, 440]])
    s.hold(.7); s.drag(f'[data-out="{m["one"]}"]', f'[data-in="{m["rf"]}"]', 1.1); s.to(180, 640, .8); s.hold(1.7)
    sp = s.pg.evaluate("()=>{const p=__k.pipe(),n=__k.addNode(p,'split',195,275);n.fresh=true;__m.sp=n.id;__k.renderCanvas();return n.id}"); s.hold(.7)
    s.drag(f'[data-out="{m["one"]}"]', f'[data-in="{sp}"]', .8); s.hold(.4)
    s.drag(f'[data-out="{sp}"][data-i="0"]', f'[data-in="{m["rf"]}"]', .8); s.to(150, 690, .8); s.hold(1.9)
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

def full(b, page="kepler", out=OUT): return Shot(b, 1200, 750, scale=2, page=page, full=True, out=out)
NID = "k=>__k.pipe().nodes.filter(n=>n.k===k||n.label===k)[0].id"

def build(b):
    s = full(b); s.x, s.y = 640, 520; s.put(); s.hold(.7)
    s.click("#new-pipe", .8); s.hold(.35); s.click("#np-n", .5); s.type("Churn v3"); s.hold(.25); s.click("#np-go", .6); s.hold(.9)
    for k, x, y in (("csv", 560, 230), ("fill", 690, 330), ("split", 580, 430)):
        s.to(*s.at(f'.lb[data-k="{k}"]'), .6); s.pg.mouse.down(); s.frame(); s.to(x, y, .8); s.hold(.1); s.pg.mouse.up(); s.frame(); s.hold(.45)
    s.pg.evaluate("()=>document.getElementById('toast').classList.remove('is-on')")
    i = lambda k: s.pg.evaluate(NID, k)
    s.drag(f'[data-out="{i("csv")}"]', f'[data-in="{i("fill")}"]', .9); s.hold(.5)
    s.drag(f'[data-out="{i("fill")}"]', f'[data-in="{i("split")}"]', .9); s.to(800, 560, .7); s.hold(1.8)
    s.save("kepler-build", s.n / FPS - 1)

def reuse(b):
    s = full(b)
    s.pg.evaluate("""()=>{const k=__k,p=k.S().pipelines[0],y={csv:0,fill:104,onehot:168,split:262,rf:326,eval:390};p.nodes.forEach(n=>{n.y=y[n.k];n.st='ok'});k.openPipe(p.id);k.renderCanvas()}""")
    s.x, s.y = 860, 560; s.put(); s.hold(.6); i = lambda k: s.pg.evaluate(NID, k)
    s.click(f'[data-n="{i("onehot")}"] .node__n', .7); s.hold(.6); s.click("#sblk", .8); s.hold(.9); s.click("#sb-go", .7); s.hold(1.1)
    s.to(180, 230, .7); s.hold(.7)
    s.click(f'[data-n="{i("fill")}"] .node__n', .8); s.hold(.2); s.pg.keyboard.down("Shift"); s.click(f'[data-n="{i("onehot")}"] .node__n', .5); s.pg.keyboard.up("Shift"); s.hold(.4)
    s.click("#grp", .8); s.to(820, 560, .7); s.hold(1.6)
    s.save("kepler-reuse", s.n / FPS - 1)

def lab(b):
    s = full(b); s.pg.evaluate("()=>{const k=__k;k.openPipe(k.S().pipelines[2].id)}"); s.x, s.y = 800, 560; s.put(); s.hold(1.0)
    i = lambda k: s.pg.evaluate(NID, k)
    s.click(f'[data-n="{i("Tenure in years")}"] .node__n', .8); s.hold(1.1); s.cover("cover", s.n / FPS - .4)
    s.click(f'[data-n="{i("Evaluate · XGB PCA")}"] .node__n', .8); s.hold(1.0)
    s.pg.evaluate("""()=>{const p=__k.pipe(),z0=p.zoom,a0=p.pan.slice(),c=document.getElementById('canvas').getBoundingClientRect(),z1=.86,n=p.nodes.filter(n=>n.label==='Tenure in years')[0];
      const a1=[c.width/2-(n.x+100)*z1+20, 190-n.y*z1];window.__zoom=k=>{p.zoom=z0*Math.pow(z1/z0,k);const q=(p.zoom-z0)/(z1-z0);p.pan=[a0[0]+(a1[0]-a0[0])*q,a0[1]+(a1[1]-a0[1])*q];__k.renderCanvas()}}""")
    s.ease("k=>__zoom(k)", 1.1); s.hold(.5); s.click("#run", .8); s.to(900, 640, .6); s.hold(3.2)
    s.ease("k=>__zoom(1-k)", 1.1); s.hold(4.2)
    s.save("kepler-lab", 2.6)

def gen(b):
    s = full(b, "kepler-generator", OUT + "-gen"); s.x, s.y = 760, 560; s.put(); s.hold(.6)
    s.to(*s.at('[data-task="ts"], [data-task]:nth-child(2)'), .7); s.click("[data-task]", .7); s.hold(.6); s.click("#next", .8); s.hold(.9)
    s.click("[data-ds].is-bad", .8); s.hold(1.5); s.click('[data-ds="0"]', .7); s.hold(.8); s.mark("data")
    s.click("#next", .8); s.hold(.8); s.click('[data-menu="t"]', .8); s.hold(.4); s.click('[data-tgt="churned"]', .8); s.hold(1.1)
    s.click('[data-col="customer_id"]', .8); s.hold(1.3); s.click('[data-col="total_spend"]', .8); s.hold(1.5); s.mark("target")
    s.click("#next", .8); s.hold(.9)
    x = s.pg.locator("#budget").bounding_box(); f = lambda v: (x["x"] + 8 + (x["width"] - 16) * (v - 1350) / 10650, x["y"] + x["height"] / 2)
    s.to(*f(4000), .8); s.pg.mouse.down(); s.frame(); s.to(*f(8050), 1.6); s.pg.mouse.up(); s.hold(.5); s.click('[data-opt="Accuracy"]', .8); s.hold(1.4); s.mark("budget")
    s.click("#next", .8); s.to(980, 640, .7); s.hold(8.6); s.click("#bell", .8); s.hold(1.4); s.to(900, 660, .5); s.pg.mouse.down(); s.pg.mouse.up(); s.hold(1.0); s.mark("train")
    s.click("#next", .8); s.hold(.8); s.click("[data-pupl]", .8); s.hold(3.0); s.to(*s.at(".results tbody tr:nth-child(1) td:nth-child(2)"), .7); s.hold(.9); s.click("[data-secret]", .9); s.hold(.9); s.click("[data-secret]", .1); s.to(620, 700, .7); s.hold(1.4); s.mark("predict")
    a = 0
    for n in ("data", "target", "budget", "train", "predict"):
        z = s.marks[n]; s.save("gen-" + n, (z - a) / FPS - 1.2, a, z, True); a = max(0, z - 12)
    s.cover("cover", s.marks["predict"] / FPS - 1.2)
    s.save("gen-e2e", s.n / FPS - 1.2)

if __name__ == "__main__":
  with sync_playwright() as p:
      b = p.chromium.launch(); want = sys.argv[1:] or ["build", "connect", "status", "data", "reuse", "lab", "gen"]
      for n in want: globals()[n](b)
      b.close()
