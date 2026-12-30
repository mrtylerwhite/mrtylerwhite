// Dot illustrations for case studies: soft dots for the setting, strong dots for the subject, copper for the point.
// Colours come from CSS (.cs-dots i classes: d = soft, s = strong, a = accent). Add a drawing, then use <!-- cs-dots:name -->.
const P = 4; // dot pitch
const block = (x, y, w, h, c, d = 0) => Array.from({ length: w * h }, (_, i) => [x + (i % w), y + Math.floor(i / w), c, d]);
const line = (pts, c, d0 = 0, step = 0.08) => pts.map(([x, y], i) => [x, y, c, d0 + i * step]);
const ring = (x, y, c, d = 0) => [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2], [0, 1]].map(([a, b]) => [x + a, y + b, c, d]);
const DRAW = {
  // three blocks, wired in the order you think
  order: () => [...ring(0, 3, "s"), ...line([[3.5, 4], [4.5, 4], [5.5, 4]], "d", 0.2), ...ring(7, 3, "s", 0.4), ...line([[10.5, 4], [11.5, 4], [12.5, 4]], "d", 0.6), ...block(14, 3, 3, 3, "a", 0.8)],
  // a connection that says no
  stop: () => [...ring(0, 3, "s"), ...line([[3.5, 4], [4.5, 4]], "d", 0.2), ...[[6, 2], [7, 3], [8, 4], [9, 5], [10, 6], [10, 2], [9, 3], [7, 5], [6, 6]].map(([x, y]) => [x, y, "a", 0.4]), ...line([[11.5, 4], [12.5, 4]], "d", 0.6), ...ring(14, 3, "d", 0.6)],
  // a shelf of solved blocks, one of them picked up again
  library: () => [0, 1, 2].flatMap((r) => [0, 1, 2, 3].flatMap((c) => block(2 + c * 3.5, r * 3.2, 2, 2, r === 1 && c === 2 ? "a" : "d", (r + c) * 0.08))),
  form: () => [0, 1, 2].flatMap((r) => line(Array.from({ length: r === 2 ? 5 : 13 }, (_, i) => [2 + i, r * 3 + 1]), r === 2 ? "s" : "d", r * 0.2, 0.02)),
  canvas: () => [...ring(0, 0, "s"), ...ring(0, 6, "s", 0.1), ...line([[4, 1], [5.2, 1.4], [6.2, 2.2], [7.2, 3], [8.4, 3.6]], "d", 0.2), ...line([[4, 7], [5.2, 6.6], [6.2, 5.8], [7.2, 5], [8.4, 4.4]], "d", 0.2), ...block(10.4, 3, 3, 3, "a", 0.7), ...line([[14.4, 4], [15.4, 4], [16.4, 4]], "d", 0.9)],
};
const col = (x, y, n, c, d = 0) => Array.from({ length: n }, (_, i) => [x, y + i, c, d]);
Object.assign(DRAW, {
  // a gate you pass once something is on file
  gate: () => [...ring(0, 3, "s"), ...line([[3.6, 4], [4.6, 4]], "d", 0.2), ...col(6.4, 0, 9, "a", 0.4), ...line([[8.2, 4], [9.2, 4]], "d", 0.6), ...ring(10.8, 3, "d", 0.7)],
  // many bills, one place
  access: () => [0, 3.2, 6.4].flatMap((y, i) => [...block(0, y, 2, 2, "d", i * 0.1), ...line([[3, y + 0.5 + (3.7 - y - 0.5) * 0.25], [4.2, y + 0.5 + (3.7 - y - 0.5) * 0.6], [5.4, 3.7 + (y - 3.2) * 0.12]], "d", 0.3)]).concat(block(7.4, 2.2, 4, 4, "a", 0.6)),
  // two versions, matched for you
  pair: () => [0, 3.2, 6.4].flatMap((y, i) => [...block(0, y, 2, 2, "s", i * 0.1), ...line([[3.2, y + 0.5], [4.4, y + 0.5], [5.6, y + 0.5]], "a", 0.3 + i * 0.12), ...block(6.8, y, 2, 2, "s", i * 0.1)]),
  // one difference, marked in place
  flag: () => Array.from({ length: 63 }, (_, i) => [i % 9, Math.floor(i / 9)]).filter(([x, y]) => !(x > 4 && x < 8 && y > 1 && y < 5)).map(([x, y]) => [x, y, "d", x * 0.03]).concat(ring(5, 2, "a", 0.5)),
  // only the results that matter
  focus: () => [0, 1, 2, 3].flatMap((r) => line(Array.from({ length: 11 }, (_, i) => [i, r * 2.2]), r === 1 ? "a" : "d", r * 0.12, 0.02)),
  // the machinery folded behind one button
  hide: () => [...Array.from({ length: 35 }, (_, i) => [i % 7, 1 + Math.floor(i / 7), "d", (i % 7) * 0.04]), ...line([[8, 3], [9, 3], [10, 3]], "d", 0.4), ...block(11.4, 2, 3, 3, "a", 0.7)],
  // always says how far along it is
  progress: () => [...line(Array.from({ length: 9 }, (_, i) => [i, 2]), "s", 0, 0.05), ...line([[9, 2]], "a", 0.6), ...line(Array.from({ length: 5 }, (_, i) => [10 + i, 2]), "d", 0.6, 0.03), ...line(Array.from({ length: 6 }, (_, i) => [i, 5]), "d", 0.2, 0.02)],
});
// 35 loose notebooks on the left, one wired pipeline on the right.
DRAW.notebooks = () => {
  let r = 7; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280 - 0.5);
  const out = [];
  for (let i = 0; i < 35; i++) out.push(...block((i % 7) * 4 + rnd() * 1.3, Math.floor(i / 7) * 4.6 + rnd() * 1.2, 2, 3, "d", (i % 7) * 0.05));
  out.push(...line(Array.from({ length: 6 }, (_, i) => [31 + i * 1.6, 10.6]), "d", 0.4));
  [0, 1, 2, 3].forEach((k) => { out.push(...block(44 + k * 7, 9.2, 3, 3, k === 3 ? "a" : "s", 0.8 + k * 0.18)); if (k < 3) out.push(...line([[48 + k * 7, 10.2], [49 + k * 7, 10.2], [50 + k * 7, 10.2]].map(([x, y]) => [x - 0.5, y]), "s", 0.9 + k * 0.18)); });
  return out;
};
// Homepage "What brings you here?" cards (index.html holds the rendered SVGs).
Object.assign(DRAW, {
  // a target line, and the bar that finally clears it
  target: () => [...line(Array.from({ length: 10 }, (_, i) => [i, 2]), "s", 0, 0.03), ...block(0, 7, 2, 2, "d", 0.3), ...block(3.5, 6, 2, 3, "d", 0.4), ...block(7, 5, 2, 4, "d", 0.5), ...block(10.5, 0, 2, 9, "a", 0.7)],
  // everyone around one decision
  agree: () => [...ring(0, 0, "s"), ...ring(0, 6, "s", 0.1), ...ring(12, 3, "s", 0.2), ...line([[3.4, 2], [4.4, 2.7]], "d", 0.4), ...line([[3.4, 6], [4.4, 5.3]], "d", 0.4), ...line([[10.6, 4], [9.6, 4]], "d", 0.4), ...block(5.8, 3, 3, 3, "a", 0.7)],
  // fifteen minutes on a clock
  quarter: () => [...Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return [4 + 4 * Math.sin(a), 4 - 4 * Math.cos(a), i <= 6 ? "a" : "d", i * 0.03]; }), ...line([[4, 4], [4, 3], [4, 2]], "s", 0.7), ...line([[5, 4], [6, 4]], "s", 0.8)],
});
// ---- Moving parts. tag() names the piece a dot belongs to; scripts/dot-loops.mjs animates the names. ----
const tag = (pts, m) => pts.map((p, i) => [p[0], p[1], p[2], p[3], { ...(p[4] || {}), ...(typeof m === "function" ? m(p, i) : m) }]);
const G = (g, pts, o) => tag(pts, { g, o }); // whole piece moves together (o = turns around its centre)
const K = (k, pts, m = () => ({})) => tag(pts, (p, i) => ({ k, o: 1, ...m(p, i) })); // every dot moves on its own
const s = (n) => `${+n.toFixed(2)}s`;
const ball = (k, x, y, r = 2) => [[x, y, "a", 0, { k, o: 1, hid: 1, r }]];
const bits = (x, y, v = [[-12, -6, "a"], [-6, -11, "s"], [1, -13, "a"], [8, -10, "s"], [12, -4, "a"]]) => v.map(([dx, dy, c]) => [x, y, c, 0, { k: "pop", o: 1, hid: 1, r: 1.2, st: `--x:${dx}px;--y:${dy}px` }]);
const base = { ...DRAW };
const cut = (name, ...n) => { const p = base[name](); let i = 0; return n.map((k) => p.slice(i, (i += k))); };
Object.assign(DRAW, {
  order: () => { const [a, w1, b, w2, c] = cut("order", 8, 3, 8, 3, 9); return [...K("w", w1, (p, i) => ({ st: `--l:${s(i * 0.1)}` })), ...K("w", w2, (p, i) => ({ st: `--l:${s(1.5 + i * 0.12)}` })), ...G("a", a), ...G("b", b), ...G("c", c, 1), ...ball("ball", 1, 4), ...bits(15, 3)]; },
  stop: () => { const [a, w1, x, w2, b] = cut("stop", 8, 2, 9, 2, 8); return [...w1, ...w2, ...G("a", a), ...G("x", x, 1), ...G("b", b), ...ball("ball", 1, 4), ...bits(6.6, 4, [[-9, -9, "a"], [-10, 7, "s"], [-4, -13, "s"]])]; },
  library: () => { const p = base.library(), out = []; for (let i = 0; i < 12; i++) { const r = Math.floor(i / 4), c = i % 4, b = p.slice(i * 4, i * 4 + 4); if (r === 1 && c === 2) continue; const dx = c - 2, dy = r - 1, n = Math.hypot(dx, dy); out.push(...tag(b, { g: `wave${i}`, gc: "wave", gs: `--l:${s((r + c) * 0.09)}`, h: `bump${i}`, hc: "bump", hs: `--x:${((dx / n) * 4 / n).toFixed(1)}px;--y:${((dy / n) * 4 / n).toFixed(1)}px` })); } return [...out, ...G("star", p.slice(24, 28), 1), ...bits(9.5, 1)]; },
  form: () => { const p = base.form(); return [...K("t", p.slice(0, 26), (q, i) => ({ st: `--l:${s((i % 13) * 0.075 + Math.floor(i / 13) * 0.95)}` })), ...G("btn", p.slice(26), 1), ...bits(4, 7, [[-11, 3, "a"], [-7, -7, "s"], [1, -9, "a"], [9, -6, "s"], [13, 3, "a"]])]; },
  canvas: () => { const [a, b, w1, w2, c, t] = cut("canvas", 8, 8, 5, 5, 9, 3); return [...K("l", w1, (p, i) => ({ st: `--l:${s(i * 0.07)}` })), ...K("l", w2, (p, i) => ({ st: `--l:${s(0.15 + i * 0.07)}` })), ...K("o", t, (p, i) => ({ st: `--l:${s(i * 0.09)}` })), ...G("a", a, 1), ...G("b", b, 1), ...G("c", c, 1), ...ball("b1", 1, 1), ...ball("b2", 1, 7), ...bits(11.4, 3)]; },
  gate: () => { const [a, w1, g, w2, b] = cut("gate", 8, 2, 9, 2, 8); return [...K("w", w1), ...K("w", w2, (p, i) => ({ st: `--l:${s(0.2 + i * 0.1)}` })), ...K("g", g, (p, i) => ({ st: `--u:${(-i * 4 - 3 + i * 0.9).toFixed(1)}px` })), ...G("a", a), ...G("b", b), ...ball("ball", 1, 4), ...bits(11.8, 3)]; },
  access: () => { const p = base.access(), out = []; for (let i = 0; i < 3; i++) out.push(...K("w", p.slice(i * 7 + 4, i * 7 + 7), (q, j) => ({ st: `--l:${s(i * 0.48 + j * 0.07)}` }))); out.push(...G("c", p.slice(21), 1)); for (let i = 0; i < 3; i++) out.push(...G(`p${i + 1}`, p.slice(i * 7, i * 7 + 4), 1)); return [...out, ...bits(8.9, 2.4)]; },
  pair: () => { const p = base.pair(), out = []; for (let i = 0; i < 3; i++) { out.push(...p.slice(i * 11, i * 11 + 4), ...K("l", p.slice(i * 11 + 4, i * 11 + 7), (q, j) => ({ st: `--l:${s(i * 0.2 + j * 0.06)}` })), ...G(`r${i + 1}`, p.slice(i * 11 + 7, i * 11 + 11), i === 1)); } return [...out, ...bits(7.3, 0)]; },
  flag: () => { const p = base.flag(), n = p.length - 8; return [...K("g", p.slice(0, n), ([x, y]) => { const dx = x - 6, dy = y - 3, h = Math.hypot(dx, dy) || 1; return { st: `--x:${((dx / h) * 3.4).toFixed(1)}px;--y:${((dy / h) * 3.4).toFixed(1)}px;--l:${s(h * 0.035)}` }; }), ...G("ring", p.slice(n), 1), ...bits(6, 3, [[-10, -12, "a"], [2, -17, "s"], [13, -11, "a"], [15, 4, "s"]])]; },
  focus: () => { const p = base.focus(), out = []; [0, 2, 3].forEach((r) => out.push(...G(`r${r + 1}`, p.slice(r * 11, r * 11 + 11), 1))); return [...out, ...tag(p.slice(11, 22), (q, i) => ({ g: "r2", o: 1, k: "f", st: `--l:${s(i * 0.045)}` }))]; },
  hide: () => { const [m, w, b] = cut("hide", 35, 3, 9); return [...K("m", m, ([x, y]) => ({ st: `--x:${((12.4 - x) * 4).toFixed(1)}px;--y:${(3 - y) * 4}px;--l:${s((6 - x) * 0.11 + Math.abs(3 - y) * 0.05)}` })), ...K("w", w, (p, i) => ({ st: `--l:${s(i * 0.06)}` })), ...G("b", b, 1)]; },
  progress: () => { const [d9, h, d5, t] = cut("progress", 9, 1, 5, 6); return [...K("s", d9, (p, i) => ({ st: `--l:${s(i * 0.204)}` })), ...K("d", d5, (p, i) => ({ st: `--l:${s(i * 0.05)}` })), ...K("t", t, (p, i) => ({ st: `--l:${s(i * 0.12)}` })), ...K("h", h), ...bits(9, 2)]; },
  notebooks: () => { const p = base.notebooks(), out = []; let r = 11; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280 - 0.5);
    for (let i = 0; i < 35; i++) out.push(...tag(p.slice(i * 6, i * 6 + 6), { g: `n${i}`, gc: "n", o: 1, gs: `--x:${(rnd() * 9).toFixed(1)}px;--y:${(rnd() * 9).toFixed(1)}px;--r:${(rnd() * 60).toFixed(0)}deg;--l:${s((i % 7) * 0.05 + Math.abs(rnd()) * 0.5)}` }));
    let j = 210; out.push(...K("q", p.slice(j, j + 6), (q, i) => ({ st: `--l:${s(i * 0.06)}` }))); j += 6;
    for (let k = 0; k < 4; k++) { out.push(...G(`p${k + 1}`, p.slice(j, j + 9), k === 3)); j += 9; if (k < 3) { out.push(...K("w", p.slice(j, j + 3), (q, i) => ({ st: `--l:${s(k * 0.3 + i * 0.05)}` }))); j += 3; } }
    return [...out, ...ball("ball", 31, 10.2, 2.2), ...bits(66, 9.2)]; },
});
export function dots(name) {
  const pts = DRAW[name] && DRAW[name]();
  if (!pts) throw new Error(`cs-dots: no drawing called "${name}"`);
  const f = (n) => Math.round(n * 100) / 100;
  const real = pts.filter((p) => !(p[4] && p[4].hid));
  const x0 = Math.min(...real.map((p) => p[0])), y0 = Math.min(...real.map((p) => p[1])), w = Math.max(...real.map((p) => p[0])) - x0, h = Math.max(...real.map((p) => p[1])) - y0;
  const W = f(w * P + 4), H = f(h * P + 4);
  let open = "", tail = "", body = "";
  for (const [x, y, c, d, m = {}] of pts) {
    if ((m.g || "") !== open) {
      body += tail; tail = ""; open = m.g || "";
      if (open) { body += `<g class="w-p k-${m.gc || m.g}${m.o ? " w-o" : ""}"${m.gs ? ` style="${m.gs}"` : ""}>`; tail = "</g>"; if (m.h) { body += `<g class="w-p k-${m.hc} w-o" style="${m.hs}">`; tail += "</g>"; } }
    }
    const cls = [c, m.k && `w-p k-${m.k}`, m.k && m.o && "w-o", m.hid && "w-hid"].filter(Boolean).join(" ");
    const st = [d && `--d:${f(d)}s`, m.st].filter(Boolean).join(";");
    body += `<circle class="${cls}" cx="${f((x - x0) * P + 2)}" cy="${f((y - y0) * P + 2)}" r="${m.r || (c === "d" ? 1.05 : 1.35)}"${st ? ` style="${st}"` : ""}/>`;
  }
  return `<svg class="cs-dots cs-dots--${name}" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${body}${tail}</svg>`;
}
