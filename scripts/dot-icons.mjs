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
export function dots(name) {
  const pts = DRAW[name] && DRAW[name]();
  if (!pts) throw new Error(`cs-dots: no drawing called "${name}"`);
  const f = (n) => Math.round(n * 100) / 100;
  const x0 = Math.min(...pts.map((p) => p[0])), y0 = Math.min(...pts.map((p) => p[1])), w = Math.max(...pts.map((p) => p[0])) - x0, h = Math.max(...pts.map((p) => p[1])) - y0;
  const W = f(w * P + 4), H = f(h * P + 4);
  return `<svg class="cs-dots cs-dots--${name}" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${pts.map(([x, y, c, d]) => `<circle class="${c}" cx="${f((x - x0) * P + 2)}" cy="${f((y - y0) * P + 2)}" r="${c === "d" ? 1.05 : 1.35}"${d ? ` style="--d:${f(d)}s"` : ""}/>`).join("")}</svg>`;
}
