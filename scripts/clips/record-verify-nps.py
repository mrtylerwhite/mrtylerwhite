"""Verify's NPS loop for the case study: a low score opens the $50 interview invite (rebuilt from the original
design, wp-content/uploads/2023/11/Rectangle-36-2.png), and the customer books. Full desktop frame, on phones too.
Serve the repo first:  python3 -m http.server 4329    then:  python3 scripts/clips/record-verify-nps.py"""
import importlib.util, os
from playwright.sync_api import sync_playwright
sp = importlib.util.spec_from_file_location("rk", os.path.join(os.path.dirname(os.path.abspath(__file__)), "record-kepler.py")); rk = importlib.util.module_from_spec(sp); sp.loader.exec_module(rk)
CSS = """
.rec,.scrim,.toast{display:none!important} .nv{font-family:"Open Sans",sans-serif;color:#fff;box-sizing:border-box} .nv *{box-sizing:border-box;margin:0}
#lab{position:fixed;z-index:60;left:50%;top:var(--labt);transform:translateX(-50%);height:34px;padding:0 15px 0 12px;border-radius:99px;background:#fff;color:#17181b;font-size:14px;font-weight:600;display:flex;align-items:center;gap:9px;white-space:nowrap;opacity:0;transition:opacity .3s} #lab.on{opacity:1} #lab i{width:9px;height:9px;border-radius:9px;background:#EA3632} #lab.hi i{background:#1fbf97}
#veil{position:fixed;inset:0;z-index:40;background:rgba(0,0,0,.78);opacity:0;pointer-events:none;transition:opacity .35s} #veil.on{opacity:1}
#nps{position:fixed;z-index:50;left:50%;bottom:28px;width:var(--w);transform:translate(-50%,calc(100% + 60px));transition:transform .5s cubic-bezier(.22,1,.36,1);background:#26282d;border:1px solid #42454d;border-radius:10px;padding:18px 20px 16px;box-shadow:0 24px 60px -16px #000} #nps.on{transform:translate(-50%,0)}
#nps h4{font-size:15.5px;font-weight:600;text-align:center;line-height:1.4} #nps .r{display:grid;grid-template-columns:repeat(var(--cols),1fr);gap:6px;margin-top:14px} #nps button{height:38px;border:1px solid #464951;border-radius:5px;background:#1c1e22;color:#fff;font:600 14px "Open Sans"} #nps button:hover{border-color:#8c9099;background:#33363d} #nps button.lo{background:#EA3632;border-color:#EA3632} #nps button.go{background:#2ED2AB;border-color:#2ED2AB;color:#06261e}
#nps .k{display:flex;justify-content:space-between;margin-top:9px;font-size:11.5px;color:#a9afb8}
.card{position:fixed;z-index:55;left:50%;top:calc(50% + 20px);width:var(--cw);transform:translate(-50%,-46%) scale(.96);opacity:0;pointer-events:none;transition:opacity .3s,transform .45s cubic-bezier(.22,1,.36,1);background:#26272c;border:1px solid #4a4c52;border-radius:9px;overflow:hidden;box-shadow:0 40px 90px -20px #000} .card.on{opacity:1;transform:translate(-50%,-50%);pointer-events:auto}
.ntop{position:relative;height:172px;background:radial-gradient(circle at 50% 46%,#1c1e20 0 74px,#17191b 75px 112px,#141617 113px 152px,#111214 153px);display:grid;place-items:center} .ntop .x{position:absolute;right:17px;top:14px;width:15px;height:15px;stroke:#EA3632;stroke-width:2;fill:none}
.tile{width:84px;height:84px;border-radius:15px;background:linear-gradient(135deg,#5c5e63,#36383c);display:grid;place-items:center;box-shadow:0 22px 30px -10px #000} .tile>span{width:62px;height:62px;border-radius:13px;background:#2b2d31;display:grid;place-items:center} .tile svg{width:44px;height:44px;fill:none;stroke:#35dcb4;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.body{padding:18px 26px 20px;text-align:center} .body h3{font-size:17px;font-weight:700;margin-bottom:10px} .body p{font-size:13px;line-height:1.5;color:#e4e6ea} .body p+p{margin-top:12px} .body em{font-style:normal;font-weight:700;color:#2ED2AB}
.ft{display:flex;align-items:center;justify-content:space-between;border-top:1px solid #35373c;padding:14px 18px} .ft b{font-size:25px;font-weight:700} .ft b sup{font-size:12px;vertical-align:9px} .ft small{font-size:11.5px;color:#b9bdc4;margin-left:2px}
.cta{height:36px;padding:0 16px;border:0;border-radius:3px;background:#EA2A33;color:#fff;font:600 13.5px "Open Sans";white-space:nowrap} .cta:hover{background:#ff3e47} .cta.gh{background:none;color:#c6cad1} 
.done{padding:34px 26px 32px;text-align:center} .done .c{width:54px;height:54px;border-radius:50%;margin:0 auto 14px;background:rgba(46,210,171,.14);display:grid;place-items:center} .done .c svg{width:27px;height:27px;fill:none;stroke:#2ED2AB;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round} .done h3{font-size:17px;margin-bottom:6px} .done p{font-size:13px;color:#cfd3d9;line-height:1.5}
"""
CAL = '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="1.5"/><path d="M3 10h18M8 3v4M16 3v4M8.5 15l2.4 2.4 4.6-4.6"/></svg>'
X = '<svg class="x" viewBox="0 0 16 16"><path d="M2 2l12 12M14 2 2 14"/></svg>'
OK = '<svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>'
HTML = f"""<div id="lab"><i></i><span></span></div><div id="veil"></div>
<div id="nps"><h4>How likely are you to recommend Verify to a colleague?</h4><div class="r">{''.join(f'<button data-s="{i}">{i}</button>' for i in range(11))}</div><div class="k"><span>Not likely</span><span>Very likely</span></div></div>
<div class="card" id="inv"><div class="ntop">{X}<div class="tile"><span>{CAL}</span></div></div><div class="body"><h3>Your feedback means the 🌎 to us!</h3><p>As a token of our gratitude, <em>we're offering a $50 reward</em> for those who book and complete a user interview session with us.</p><p>We would like to hear more about any issues you may be currently having</p></div><div class="ft"><span><b><sup>$</sup>50</b><small>/45min Session</small></span><button class="cta" id="book">Book your session now!</button></div></div>
<div class="card" id="d1"><div class="done"><div class="c">{OK}</div><h3>You're booked</h3><p>Thanks for helping us make Verify better.</p></div></div>"""
JS = "h=>{const d=document.createElement('div');d.className='nv';d.innerHTML=h;document.body.insertBefore(d,document.getElementById('cur'));window.on=(i,v=true)=>document.getElementById(i).classList.toggle('on',v)}"

def shoot(b, name, w, h):
    s = rk.Shot(b, w, h, CSS + ":root{--w:560px;--cols:11;--cw:400px;--labt:11px}", 2.5, page="verify", full=True, out="assets/images/case-studies/verify")
    s.pg.evaluate(JS, HTML); J = s.pg.evaluate; on = lambda i, v=True: J("([i,v])=>on(i,v)", [i, v])
    lab = lambda t, c: J("([t,c])=>{const l=document.getElementById('lab');l.className='on '+c;l.lastElementChild.textContent=t}", [t, c])
    rest = (w * .8, h * .8); s.x, s.y = rest; s.put(); s.hold(.5); on("nps"); s.hold(1.1)
    s.click('[data-s="3"]', .8); J("document.querySelector('[data-s=\"3\"]').classList.add('lo')"); s.hold(.35); lab("Low score: find out why", ""); s.hold(.35); on("nps", False); on("veil"); on("inv"); s.hold(2.4)
    s.click("#book", .7); on("inv", False); on("d1"); s.to(*rest, .6); s.hold(1.9)
    s.save(name, 3.9)

if __name__ == "__main__":
    with sync_playwright() as p:
        b = p.chromium.launch(); shoot(b, "verify-nps", 960, 600); b.close()
