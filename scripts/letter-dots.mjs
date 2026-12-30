// Animated dot covers for letters (front matter: coverDots: <name>). Same family as the case study dot icons.
// The still version of each drawing is the cover image used in lists and share tags.
const f = (n) => +n.toFixed(2);
const DIGIT = { 1: ["010", "110", "010", "010", "111"], 2: ["111", "001", "111", "100", "111"], 3: ["111", "001", "111", "001", "111"] };
let seed = 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);

function lostFiles() {
  seed = 7;
  const parts = []; // {dots:[[x,y,c]], cls, last}
  const row = (x0, x1, y, c, step = 4) => { const o = []; for (let x = x0; x <= x1; x += step) o.push([x, y, c]); return o; };
  // browser frame, in short strips so it can fall apart
  for (const y of [20, 32, 140]) for (let x = 68; x < 172; x += 36) parts.push(row(x, Math.min(x + 32, 172), y, "d"));
  for (const x of [68, 172]) for (let y = 24; y < 140; y += 32) { const o = []; for (let k = y; k < y + 32 && k < 140; k += 4) if (k !== 32) o.push([x, k, "d"]); parts.push(o); }
  parts.push(row(76, 84, 26, "s"));
  // picture: sun over hills
  const pic = [[], [], [], []];
  for (let i = 0; i < 11; i++) for (let j = 0; j < 10; j++) {
    const x = 76 + i * 4, y = 44 + j * 4, hill = j >= Math.min(9 - 0.9 * i + 1.2, 4 + Math.abs(i - 7) * 1.1), edge = !i || i === 10 || !j || j === 9;
    if (hill || edge) pic[(i > 5 ? 1 : 0) + (j > 4 ? 2 : 0)].push([x, y, hill ? "s" : "d"]);
  }
  parts.push(...pic.filter((p) => p.length), [[84, 52, "s"], [88, 52, "s"], [84, 56, "s"], [88, 56, "s"]]);
  // headline, copy
  parts.push([...row(128, 164, 46, "s"), ...row(128, 164, 50, "s")], row(128, 144, 60, "d"), row(148, 164, 60, "d"), row(128, 156, 67, "d"));
  // 1-2-3 section
  [80, 114, 148].forEach((x, i) => {
    const o = []; DIGIT[i + 1].forEach((r, j) => [...r].forEach((b, k) => +b && o.push([x + k * 4, 98 + j * 4, "s"])));
    parts.push(o, row(x - 4, x + 12, 124, "d"), row(x - 4, x + 8, 130, "d"));
  });
  const btn = []; for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) btn.push([128 + i * 4, 76 + j * 4, "a"]);
  const c = ([x, y, k]) => `<circle class="${k}" cx="${f(x)}" cy="${f(y)}" r="${k === "d" ? 1.05 : 1.35}"/>`;
  const body = parts.map((p) => {
    const mx = p.reduce((s, q) => s + q[0], 0) / p.length, my = p.reduce((s, q) => s + q[1], 0) / p.length;
    const dx = (mx - 120) * (0.45 + rnd() * 0.5) + (rnd() - 0.5) * 34, dy = (my - 80) * (0.3 + rnd() * 0.3) + (rnd() - 0.4) * 26;
    // the lens goes left to right on the top half, then back along the bottom half
    const t = my < 92 ? (mx - 68) / 104 * 0.95 : 1.35 + (172 - mx) / 104 * 0.95;
    return `<g class="w-p w-o k-bit" style="--x:${f(dx)}px;--y:${f(dy)}px;--r:${Math.round((rnd() - 0.5) * 150)}deg;--l:${f(Math.max(0, t))}s">${p.map(c).join("")}</g>`;
  }).join("");
  const lens = []; for (let i = 0; i < 18; i++) lens.push([Math.cos((i / 18) * Math.PI * 2) * 14, Math.sin((i / 18) * Math.PI * 2) * 14, "a"]);
  for (let i = 0; i < 5; i++) lens.push([12.5 + i * 3.4, 12.5 + i * 3.4, "a"]);
  const pops = [[-24, -10, "a"], [-14, -19, "s"], [0, -22, "a"], [14, -18, "s"], [25, -8, "a"], [-20, 12, "s"], [21, 13, "a"]]
    .map(([x, y, k]) => `<circle class="${k} w-p w-o w-hid k-pop" cx="140" cy="80" r="1.6" style="--x:${x}px;--y:${y}px"/>`).join("");
  const svg = `<svg class="cs-dots cs-dots--lost" viewBox="0 0 240 160" width="1536" height="1024" role="img" aria-label="%ALT%">${body}<g class="w-p w-o k-btn">${btn.map(c).join("")}</g><g class="w-p w-hid k-lens">${lens.map(c).join("")}</g>${pops}</svg>`;
  const css = `.letter__dots { margin: 24px 0 0; border-radius: var(--ds-radius-md); overflow: hidden; background: radial-gradient(120% 90% at 50% 45%, #4A1A2C 0%, #2C0B19 55%, #1D0711 100%); }
.letter__dots .cs-dots { display: block; width: 100%; height: auto; }
.letter__dots .cs-dots .d { fill: rgb(252 247 244 / .3); } .letter__dots .cs-dots .s { fill: #FCF7F4; } .letter__dots .cs-dots .a { fill: #D16D54; }
.cs-dots [class*="w-"] { transform-box: fill-box; transform-origin: center; } .cs-dots .k-lens { transform-box: view-box; transform-origin: 0 0; } .cs-dots .w-hid { opacity: 0; } .cs-dots:is(.is-in, .is-waiting) .w-hid { animation: none; opacity: 0; }
.cs-dots--lost.is-live :is(.k-bit, .k-btn, .k-lens, .k-pop) { animation: ld-out 9s linear infinite; }
.cs-dots--lost.is-live .k-bit { animation-name: ld-bit; animation-delay: var(--l); }
.cs-dots--lost.is-live .k-btn { animation-name: ld-btn; } .cs-dots--lost.is-live .k-lens { animation-name: ld-lens; } .cs-dots--lost.is-live .k-pop { animation-name: ld-pop; }
@keyframes ld-bit { 0%, 8% { transform: none; opacity: 1; animation-timing-function: cubic-bezier(.5,0,.8,.5); } 11% { transform: rotate(calc(var(--r) * -.05)); opacity: 1; animation-timing-function: cubic-bezier(.4,0,.3,1); } 24% { transform: translate(var(--x), var(--y)) rotate(var(--r)); opacity: .22; animation-timing-function: ease-in-out; } 38% { transform: translate(calc(var(--x) * 1.08), calc(var(--y) * 1.08 + 3px)) rotate(calc(var(--r) * 1.12)); opacity: .22; animation-timing-function: cubic-bezier(.3,.9,.3,1); } 44% { transform: scale(1.12); opacity: 1; animation-timing-function: ease-in-out; } 47% { transform: scale(.97); opacity: 1; } 49%, 100% { transform: none; opacity: 1; } }
@keyframes ld-lens { 0%, 30% { transform: translate(20px, 60px) scale(.4); opacity: 0; animation-timing-function: cubic-bezier(.2,.7,.3,1); } 34% { transform: translate(56px, 58px) scale(1.1); opacity: 1; animation-timing-function: ease-in-out; } 37% { transform: translate(64px, 60px); opacity: 1; animation-timing-function: ease-in-out; } 43% { transform: translate(118px, 50px) rotate(-8deg); opacity: 1; animation-timing-function: ease-in-out; } 49% { transform: translate(172px, 62px); opacity: 1; animation-timing-function: ease-in-out; } 53% { transform: translate(174px, 112px) rotate(10deg); opacity: 1; animation-timing-function: ease-in-out; } 59% { transform: translate(120px, 120px); opacity: 1; animation-timing-function: ease-in-out; } 65% { transform: translate(66px, 114px) rotate(-6deg); opacity: 1; animation-timing-function: ease-in-out; } 70% { transform: translate(100px, 96px); opacity: 1; animation-timing-function: cubic-bezier(.6,0,.9,.4); } 74%, 100% { transform: translate(140px, 80px) scale(.3); opacity: 0; } }
@keyframes ld-btn { 0%, 15% { transform: none; opacity: 1; animation-timing-function: ease-in-out; } 17% { transform: rotate(-6deg); opacity: 1; } 19% { transform: rotate(6deg); opacity: 1; animation-timing-function: cubic-bezier(.5,0,.8,.5); } 25% { transform: translateY(70px) rotate(40deg); opacity: 0; } 72.9% { transform: scale(.2); opacity: 0; } 73% { transform: scale(.2); opacity: 1; animation-timing-function: cubic-bezier(.2,.7,.3,1); } 77% { transform: scale(1.45) rotate(-5deg); opacity: 1; animation-timing-function: ease-in-out; } 80% { transform: scale(.88) rotate(3deg); opacity: 1; animation-timing-function: ease-in-out; } 83% { transform: scale(1.06); opacity: 1; animation-timing-function: ease-in-out; } 86%, 100% { transform: none; opacity: 1; } }
@keyframes ld-pop { 0%, 75% { transform: none; opacity: 0; animation-timing-function: cubic-bezier(.2,.7,.3,1); } 75.5% { opacity: 1; } 81% { transform: translate(var(--x), var(--y)); opacity: 1; animation-timing-function: cubic-bezier(.6,0,.9,.4); } 88%, 100% { transform: translate(calc(var(--x) * 1.15), calc(var(--y) + 14px)); opacity: 0; } }
.cs-dots.is-paused * { animation-play-state: paused !important; }`;
  return { svg, css };
}
const COVERS = { "lost-files": lostFiles };
export function letterDots(name, alt) {
  if (!COVERS[name]) throw new Error(`coverDots: no drawing called "${name}"`);
  const { svg, css } = COVERS[name]();
  return `<style>${css}</style><div class="letter__dots">${svg.replace("%ALT%", alt)}</div>`;
}
