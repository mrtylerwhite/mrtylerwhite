// Playful 6s loops for the case study dot icons (scripts/dot-icons.mjs draws them).
// Each entry = [selector part, keyframes, delay]. Only transform and opacity move. Frames are [when, transform, opacity, easing].
const OUT = "cubic-bezier(.2,.7,.3,1)", IN = "cubic-bezier(.6,0,.9,.4)", IO = "ease-in-out";
const at = (t) => (Array.isArray(t) ? t : [t]).map((n) => `${+n.toFixed(2)}%`).join(", ");
const kf = (name, frames) => `@keyframes ${name} { ${frames.map(([t, tr, o, e]) => `${at(t)} {${tr ? ` transform: ${tr};` : ""}${o == null ? "" : ` opacity: ${o};`}${e ? ` animation-timing-function: ${e};` : ""} }`).join(" ")} }`;
const N = "none";
// squash, jump, land. s = when it starts, h = how high, r = lean in the air
const hop = (s, h = 6, r = 0) => [[s, N, null, IO], [s + 1.6, "scale(1.14, .78)", null, OUT], [s + 4.4, `translateY(${-h}px) rotate(${r}deg) scale(.94, 1.1)`, null, IN], [s + 7.2, "scale(1.16, .76)", null, OUT], [s + 9, "scale(.97, 1.05)", null, IO], [s + 10.8, N]];
const rest = (f) => [[0, N], ...f, [100, N]];
// catch something: gulp, swell, settle
const gulp = (s, k = 1.3) => [[s, N, null, OUT], [s + 1.6, "scale(.84)", null, OUT], [s + 4, `scale(${k})`, null, IO], [s + 6.4, "scale(.92)", null, IO], [s + 8.4, "scale(1.05)", null, IO], [s + 10.2, N]];
const shake = (s, a = 14) => [[s, N, null, IO], ...[-1, 1, -0.8, 0.7, -0.4].map((k, i) => [s + 1.8 + i * 1.9, `rotate(${(k * a).toFixed(1)}deg)`, null, IO]), [s + 11.4, N]];
const pop = (s) => [[[0, s], N, 0, OUT], [s + 1, null, 1], [s + 7, "translate(var(--x), var(--y))", 1, IN], [[s + 14, 100], "translate(calc(var(--x) * 1.15), calc(var(--y) + 8px))", 0]];
// a ball on a path: [when, x, y] stops, joined by little arcs of height a
const roll = (stops, a = 4) => {
  const f = [[[0, stops[0][0] - 1], `translate(${stops[0][1]}px, ${stops[0][2]}px) scale(.3)`, 0]];
  stops.forEach(([t, x, y], i) => {
    f.push([t, `translate(${x}px, ${y}px)`, 1, OUT]);
    const n = stops[i + 1];
    if (n && a) f.push([(t + n[0]) / 2, `translate(${(x + n[1]) / 2}px, ${(y + n[2]) / 2 - a}px)`, 1, IN]);
  });
  const l = stops[stops.length - 1];
  f.push([[l[0] + 0.8, 100], `translate(${l[1]}px, ${l[2]}px) scale(.3)`, 0]);
  return f;
};

export const LOOPS = {
  // an idea gets passed down the line, in order
  order: [
    ["a", rest([...hop(14, 4)])],
    ["ball", roll([[18, 6, 0], [21, 14, 0], [24, 22, 0], [28, 34, 0]], 5).slice(0, -1).concat([[[28.8, 42], "translate(34px, 0) scale(.3)", 0], [43, "translate(34px, 0)", 1, OUT], [45, "translate(39px, -5px)", 1, IN], [47, "translate(44px, 0)", 1, OUT], [49, "translate(48px, -5px)", 1, IN], [51, "translate(52px, 0)", 1, OUT], [54, "translate(57px, -7px)", 1, IN], [56, "translate(62px, 0)", 1], [[56.8, 100], "translate(62px, 0) scale(.3)", 0]])],
    ["b", rest([...gulp(28), ...hop(39.5, 4).slice(1)])],
    ["c", rest([[56, N, null, OUT], [57.6, "scale(1.2, .7)", null, OUT], [62, "translateY(-8px) rotate(190deg) scale(1.1)", null, IN], [66, "rotate(360deg) scale(1.22, .74)", null, OUT], [69, "rotate(360deg) scale(.95, 1.08)", null, IO], [71.5, "rotate(360deg)"]]).slice(0, -1).concat([[100, "rotate(360deg)"]])],
    ["w", rest([[20, N, null, IO], [22, "translateY(2px)", null, IO], [25, "translateY(-1px)", null, IO], [27, N]]), "var(--l, 0s)"],
    ["pop", pop(60)],
  ],
  // it tries to get through; the X is having none of it
  stop: [
    ["a", rest([...hop(13, 4), [46, N, null, OUT], [48, "translateX(-3px) scale(.8, 1.12)", null, IO], [51, "translateX(1px) scale(1.06, .96)", null, IO], [54, N]])],
    ["ball", [[[0, 16], "translate(6px, 0) scale(.3)", 0], [17, "translate(6px, 0)", 1, OUT], [20, "translate(12px, -5px)", 1, IN], [23, "translate(17px, 0)", 1, OUT], [26, "translate(21px, -4px)", 1, IN], [29, "translate(24px, 0) scale(.7, 1.2)", 1, OUT], [32, "translate(17px, -6px)", 1, IN], [35, "translate(13px, 0)", 1, IO], [37, "translate(12px, 0)", 1, IN], [40, "translate(24px, 0) scale(.6, 1.3)", 1, OUT], [44, "translate(14px, -10px)", 1, IN], [47, "translate(6px, 0)", 1], [[47.8, 100], "translate(6px, 0) scale(.3)", 0]]],
    ["x", rest([[24, N, null, OUT], [27, "scale(1.12)", null, IO], [29, "translateX(2px) scale(.94)", null, OUT], [32, "scale(1.22)", null, IO], [35, N, null, IO], [38, "rotate(-10deg) scale(1.1)", null, IN], [40.5, "translateX(-2px) scale(1.42)", null, IO], ...[-15, 14, -12, 9, -5].map((r, i) => [43 + i * 2.4, `rotate(${r}deg) scale(${(1.3 - i * 0.06).toFixed(2)})`, null, IO]), [56, N]])],
    ["b", rest([[26, N, null, IO], [29, "translateY(-3px)", null, IO], [33, "translateY(-3px)", null, IO], [36, N, null, IO], [43, N, null, IN], [47, "translateY(3px) scale(1.12, .76)", null, IO], [55, "translateY(3px) scale(1.12, .76)", null, IO], [60, N]])],
    ["pop", pop(40)],
  ],
  // a stadium wave through the shelf, then the solved block takes a bow
  library: [
    ["wave", rest(hop(13, 5)), "var(--l, 0s)"],
    ["star", rest([...hop(17.5, 5), [39, N, null, IO], [41, "scale(1.2, .7)", null, OUT], [46, "translateY(-11px) rotate(200deg) scale(1.7)", null, IO], [50, "translateY(-10px) rotate(352deg) scale(1.8)", null, IO], [53, "translateY(-11px) rotate(366deg) scale(1.75)", null, IO], [55, "translateY(-11px) rotate(360deg) scale(1.75)", null, IN], [59, "rotate(360deg) scale(1.3, .66)", null, OUT], [62, "rotate(360deg) scale(.94, 1.1)", null, IO], [64.5, "rotate(360deg)"]]).slice(0, -1).concat([[100, "rotate(360deg)"]])],
    ["bump", rest([[57.5, N, null, OUT], [60.5, "translate(var(--x), var(--y))", null, IO], [64, "translate(calc(var(--x) * -.3), calc(var(--y) * -.3))", null, IO], [67, N]])],
    ["pop", pop(47)],
  ],
  // fills itself in, line by line, then presses its own button
  form: [
    ["t", [[[0, 13], N, 1, IN], [16, "scale(.2)", 0.1], [18, "scale(.2)", 0.1, OUT], [20, "translateY(-4px) scale(1.7)", 1, IO], [23, "translateY(1px)", 1, IO], [[25.5, 100], N, 1]], "var(--l, 0s)"],
    ["btn", rest([[53, N, null, IO], [56, "scale(1.1, .4)", null, OUT], [59.5, "translateY(-4px) scale(1.12, 1.5)", null, IN], [62.5, "scale(1.08, .7)", null, OUT], [65, N]])],
    ["pop", pop(57)],
  ],
  // two ideas wander about until they click into one
  canvas: [
    ["a", rest([[12, N, null, IO], [18, "translate(4px, -3px) rotate(14deg)", null, IO], [24, "translate(-2px, 3px) rotate(-10deg)", null, IO], [30, "translate(5px, 1px) rotate(8deg)", null, IO], [35, N, null, IO], ...hop(38, 4).slice(1)])],
    ["b", rest([[12, N, null, IO], [19, "translate(-2px, 2px) rotate(-12deg)", null, IO], [25, "translate(5px, -3px) rotate(12deg)", null, IO], [31, "translate(1px, 3px) rotate(-8deg)", null, IO], [36, N, null, IO], ...hop(39.5, 4).slice(1)])],
    ["c", rest([[12, N, null, IO], [17, "translate(-6px, -8px) scale(.8)", null, IO], [22, "translate(3px, 9px) scale(.8)", null, IO], [27, "translate(8px, -6px) scale(.8)", null, IO], [32, "translate(-3px, 2px) scale(.8)", null, IO], [36, "scale(.8)", null, IO], [51, "scale(.8)", null, OUT], [55, "scale(1.5) rotate(10deg)", null, IO], [58.5, "scale(.88) rotate(-5deg)", null, IO], [61.5, "scale(1.08)", null, IO], [64, N]])],
    ["l", rest([[13, N, null, IO], [17, "translateY(-3px)", null, IO], [22, "translateY(3px)", null, IO], [27, "translateY(-2.5px)", null, IO], [32, "translateY(2px)", null, IO], [36, N]]), "var(--l, 0s)"],
    ["b1", [[[0, 41], "translate(0, 0) scale(.3)", 0], [42, "translate(0, 0)", 1, IO], [47, "translate(18px, 4px)", 1, IN], [51.5, "translate(41px, 12px)", 1], [[52.2, 100], "translate(41px, 12px) scale(.3)", 0]]],
    ["b2", [[[0, 42], "translate(0, 0) scale(.3)", 0], [43, "translate(0, 0)", 1, IO], [48, "translate(18px, -4px)", 1, IN], [51.8, "translate(41px, -12px)", 1], [[52.4, 100], "translate(41px, -12px) scale(.3)", 0]]],
    ["o", rest([[54, N, null, OUT], [56.5, "translateX(5px) scale(1.7)", null, IO], [60, "translateX(-1px)", null, IO], [63, N]]), "var(--l, 0s)"],
    ["pop", pop(53)],
  ],
  // bounces off once; with something on file, the gate flies open
  gate: [
    ["a", rest([...hop(13, 5), [31, N, null, IO], ...shake(31, 9).slice(1), ...hop(44, 6).slice(1)])],
    ["ball", [[[0, 16.5], "translate(4px, 0) scale(.3)", 0], [17.5, "translate(4px, 0)", 1, IN], [22, "translate(18px, 0) scale(.7, 1.2)", 1, OUT], [26, "translate(9px, -9px)", 1, IN], [30, "translate(3px, 0)", 1], [[30.8, 47.5], "translate(4px, 0) scale(.3)", 0], [48.5, "translate(4px, 0) scale(1.3)", 1, IN], [56, "translate(43px, 0) scale(1.3)", 1], [[56.8, 100], "translate(43px, 0) scale(.3)", 0]]],
    ["g", rest([[21.5, N, null, OUT], [23.5, "translateX(3.5px)", null, IO], [26, "translateX(-2px)", null, IO], [28.5, "translateX(1px)", null, IO], [31, N, null, IO], [46, N, null, IN], [51, "translateY(var(--u))", null, IO], [60, "translateY(var(--u))", null, IN], [64, N, null, OUT], [66, "translateY(calc(var(--u) * .16))", null, IN], [68.5, N]])],
    ["b", rest([...gulp(56, 1.4), ...hop(66.4, 6, 8).slice(1)])],
    ["w", rest([[48, N, null, IO], [51, "translateY(2px)", null, IO], [54, "translateY(-1px)", null, IO], [57, N]]), "var(--l, 0s)"],
    ["pop", pop(57)],
  ],
  // loose bills leap into one place
  access: [
    ...[0, 1, 2].map((i) => [`p${i + 1}`, [[[0, 14 + i * 8], N, 1, IO], [16 + i * 8, "scale(1.2, .72)", 1, OUT], [20 + i * 8, `translate(18px, ${[-2, -10, -20][i]}px) rotate(${[60, -70, 80][i]}deg)`, 1, IN], [24 + i * 8, `translate(34px, ${[13, 0, -13][i]}px) rotate(${[160, -170, 180][i]}deg) scale(.6)`, 1], [[24.8 + i * 8, 64 + i * 2], `translate(34px, ${[13, 0, -13][i]}px) scale(0)`, 0], [64.6 + i * 2, "scale(0)", 0, OUT], [68 + i * 2, "scale(1.3)", 1, IO], [70.5 + i * 2, "scale(.92)", 1, IO], [[73 + i * 2, 100], N, 1]]]),
    ["c", rest([[24, N, null, OUT], [26, "scale(1.18, .9)", null, IO], [29, "scale(1.08)", null, IO], [32, "scale(1.08)", null, OUT], [34, "scale(1.28, 1)", null, IO], [37, "scale(1.18)", null, IO], [40, "scale(1.18)", null, OUT], [42, "scale(1.4, 1.1)", null, IO], [45, "scale(1.28)", null, IO], [48, "scale(1.34) rotate(-4deg)", null, IO], [50, "scale(1.34) rotate(4deg)", null, IO], [52, "scale(1.34) rotate(-4deg)", null, IO], [55, "scale(.8)", null, OUT], [58.5, "scale(1.16)", null, IO], [62, N]])],
    ["w", rest([[17, N, null, IO], [20, "translate(3px, -1px)", null, IO], [23, N]]), "var(--l, 0s)"],
    ["pop", pop(55.5)],
  ],
  // the right side gets shuffled, then snaps back to its match
  pair: [
    ["r1", rest([[18, N, null, IO], [24, "translate(7px, 13px)", null, IO], [29, "translate(0, 25.6px)", null, IO], [35, "translate(0, 25.6px)", null, IO], [40, "translate(-3px, 12px)", null, IO], [45, N, null, IO], ...hop(47, 3).slice(1)])],
    ["r2", rest([[24, N, null, IO], [27, "scale(.8)", null, IO], [30, "rotate(180deg)", null, IO], [40, "rotate(180deg)", null, IO], [46, "rotate(360deg) scale(1.15)", null, IO], [49, "rotate(360deg)"]]).slice(0, -1).concat([[100, "rotate(360deg)"]])],
    ["r3", rest([[18, N, null, IO], [24, "translate(-3px, -13px)", null, IO], [29, "translate(0, -25.6px)", null, IO], [35, "translate(0, -25.6px)", null, IO], [40, "translate(7px, -12px)", null, IO], [45, N, null, IO], ...hop(50, 3).slice(1)])],
    ["l", [[[0, 13], N, 1, IN], [16, "scale(.2)", 0.12], [47, "scale(.2)", 0.12, OUT], [49.5, "scale(1.9)", 1, IO], [52, "scale(.8)", 1, IO], [[54, 100], N, 1]], "var(--l, 0s)"],
    ["pop", pop(57)],
  ],
  // goes looking all over the page, then: there it is
  flag: [
    ["ring", rest([[13, N, null, IO], [20, "translate(-18px, -8px) rotate(-12deg)", null, IO], [23, "translate(-18px, -7px) rotate(8deg)", null, IO], [31, "translate(-12px, 7px) rotate(-8deg)", null, IO], [34, "translate(-13px, 7px) rotate(10deg)", null, IO], [40, "translate(3px, 7px)", null, IO], [43, "translate(3px, 6px) scale(.86)", null, IN], [48, "scale(.7)", null, OUT], [52, "scale(1.6)", null, IO], [55.5, "scale(.88) rotate(8deg)", null, IO], [58.5, "scale(1.16) rotate(-6deg)", null, IO], [61, N]])],
    ["g", rest([[48.5, N, null, OUT], [51.5, "translate(var(--x), var(--y))", null, IO], [55.5, "translate(calc(var(--x) * -.3), calc(var(--y) * -.3))", null, IO], [59, N]]), "var(--l, 0s)"],
    ["pop", pop(49)],
  ],
  // every line shouts; one steps forward and the rest sit down
  focus: [
    ...[1, 3, 4].map((k, i) => [`r${k}`, [[[0, 13], N, 1, IO], ...[0, 1, 2, 3, 4].map((j) => [16 + j * 3.4, `translate(${[3, -3, 2, -2, 0][j] * (i % 2 ? -1 : 1)}px, ${[-2, 1.5, -2, 1.5, 0][(j + i) % 5]}px)`, 1, IO]), [35, N, 1, IO], [40, `translateY(${[-3, 3, 4][i]}px) scale(.8)`, 0.45, IO], [58, `translateY(${[-3, 3, 4][i]}px) scale(.8)`, 0.45, OUT], [63, `translateY(${[1, -1, -1][i]}px) scale(1.03)`, 1, IO], [[66, 100], N, 1]]]),
    ["r2", rest([[13, N, null, IO], [17, "translateX(-3px)", null, IO], [21, "translateX(3px)", null, IO], [25, "translateX(-2px)", null, IO], [30, N, null, IO], [34, "scale(.92)", null, OUT], [39, "scale(1.22)", null, IO], [42, "scale(1.14)", null, IO], [57, "scale(1.14)", null, IO], [62, N]])],
    ["f", rest([[40, N, null, OUT], [42.5, "translateY(-6px)", null, IN], [45, N, null, OUT], [46.5, "translateY(-2px)", null, IN], [48, N]]), "var(--l, 0s)"],
  ],
  // press the button and all the machinery gets slurped away
  hide: [
    ["b", rest([[12, N, null, IO], [15, "scale(1.15, .6)", null, OUT], [18, "scale(1.12)", null, IO], [24, "scale(1.08)", null, IO], [30, "scale(1.24)", null, IO], [36, "scale(1.4)", null, IO], [40, "scale(1.55)", null, IO], [43, "scale(1.5) rotate(-5deg)", null, IO], [46, "scale(1.55) rotate(5deg)", null, IO], [49, "scale(1.5) rotate(-4deg)", null, IO], [52, "scale(1.6)", null, IN], [55, "translateX(3px) scale(.76)", null, OUT], [59, "scale(1.14)", null, IO], [63, N]])],
    ["m", [[[0, 16], N, 1, IN], [22, "translate(calc(var(--x) * .55), var(--y))", 1], [25, "translate(var(--x), var(--y)) scale(.7)", 1], [[25.8, 53], "translate(var(--x), var(--y)) scale(0)", 0], [54, "translate(var(--x), var(--y))", 1, OUT], [62, "translate(-3px, 0)", 1, IO], [66, "translate(1px, 0)", 1, IO], [[69, 100], N, 1]], "var(--l, 0s)"],
    ["w", rest([[18, N, null, IO], [21, "translateY(-2px)", null, IO], [24, "translateY(2px)", null, IO], [27, "translateY(-2px)", null, IO], [30, "translateY(2px)", null, IO], [34, N, null, IO], [53, N, null, OUT], [56, "translateX(-3px) scale(1.5)", null, IO], [60, N]]), "var(--l, 0s)"],
  ],
  // back to the start, then hops its way along and never goes quiet
  progress: [
    ["h", rest([[13, N, null, IO], [15, "translateX(2px)", null, IN], [21, "translateX(-36px)", null, OUT], [23, "translateX(-36px) scale(.7, 1.3)", null, IO], [25, "translateX(-36px)", null, OUT], ...Array.from({ length: 9 }, (_, i) => [[27 + i * 3.4, `translate(${-34 + i * 4}px, -6px)`, null, IN], [28.7 + i * 3.4, `translateX(${-32 + i * 4}px)`, null, OUT]]).flat(), [59, "scale(1.9)", null, IO], [62, "scale(.8)", null, IO], [64.5, N]])],
    ["s", [[[0, 14], N, 1, IO], [[17, 26], "scale(.75)", 0.2, OUT], [28.5, "translateY(2px) scale(1.5)", 1, IO], [31, "translateY(-1px)", 1, IO], [[33, 100], N, 1]], "var(--l, 0s)"],
    ["d", rest([[57, N, null, OUT], [59, "translateX(4px)", null, IO], [62, "translateX(-1px)", null, IO], [64, N]]), "var(--l, 0s)"],
    ["t", rest([[26, N, null, IO], [29, "translateY(-2.5px)", null, IO], [32, N]]), "var(--l, 0s)"],
    ["pop", pop(57.5)],
  ],
  // restless pages on the left, one calm line on the right
  notebooks: [
    ["n", rest([[12, N, null, IO], [16, "translate(var(--x), var(--y)) rotate(var(--r))", null, IO], [21, "translate(calc(var(--x) * -.8), calc(var(--y) * .5)) rotate(calc(var(--r) * -1))", null, IO], [26, "translate(calc(var(--x) * .5), calc(var(--y) * -.7)) rotate(calc(var(--r) * .6))", null, IO], [31, N]]), "var(--l, 0s)"],
    ["ball", [[[0, 37], "translate(0, 0) scale(.3)", 0], [38, "translate(0, 0)", 1, IN], [44, "translate(44px, 0)", 1, null], [[44.6, 100], "translate(48px, 0) scale(.3)", 0]]],
    ...[0, 1, 2].map((i) => [`p${i + 1}`, rest(hop(44 + i * 5, 6))]),
    ["p4", rest([[59, N, null, IO], [61, "scale(1.2, .7)", null, OUT], [66, "translateY(-11px) rotate(200deg) scale(1.12)", null, IN], [70, "rotate(360deg) scale(1.22, .74)", null, OUT], [73, "rotate(360deg) scale(.95, 1.08)", null, IO], [75.5, "rotate(360deg)"]]).slice(0, -1).concat([[100, "rotate(360deg)"]])],
    ["w", rest([[46, N, null, IO], [48, "translateY(-3px)", null, IO], [50.5, N]]), "var(--l, 0s)"],
    ["q", rest([[37, N, null, OUT], [39, "translateY(2px)", null, IO], [42, N]]), "var(--l, 0s)"],
    ["pop", pop(64)],
  ],
};
// Flat, sorted frames for one icon set, only for the drawings on the page.
export function dotsCss(names) {
  const css = ['.cs-dots [class*="w-"] { transform-box: fill-box; transform-origin: 50% 100%; } .cs-dots .w-o { transform-origin: center; } .cs-dots .w-hid { opacity: 0; } .cs-dots:is(.is-in, .is-waiting) .w-hid { animation: none; opacity: 0; }'];
  [...new Set(names)].forEach((n) => (LOOPS[n] || []).forEach(([part, frames, delay]) => {
    const clean = [];
    frames.map((f, i) => [f, i]).sort((x, y) => [].concat(x[0][0])[0] - [].concat(y[0][0])[0] || x[1] - y[1]).forEach(([f]) => clean.push(f));
    css.push(`.cs-dots--${n}.is-live .k-${part} { animation: dw-${n}-${part} 6s linear ${delay || "0s"} infinite; }`, kf(`dw-${n}-${part}`, clean));
  }));
  css.push(".cs-dots.is-paused * { animation-play-state: paused !important; }");
  return `<style>${css.join("\n")}</style>\n`;
}
export const DOTS_JS = `<script>(function(){var n=[].slice.call(document.querySelectorAll(".cs-dots"));if(!n.length||!("IntersectionObserver" in window)||(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches))return;n.forEach(function(el){el.classList.add("is-waiting");});var io=new IntersectionObserver(function(es){es.forEach(function(e){var el=e.target,k=[].indexOf.call(el.parentNode.parentNode.children,el.parentNode);if(e.isIntersecting&&!el.seen){el.seen=1;el.classList.remove("is-waiting");el.classList.add("is-in");setTimeout(function(){el.classList.remove("is-in");el.classList.add("is-live");},el.matches(".cs-dots--notebooks")?2400:1700+(k%3)*1100);}el.classList.toggle("is-paused",!!el.seen&&!e.isIntersecting);});},{threshold:0.2});n.forEach(function(el){io.observe(el);});})();</script>\n`;
