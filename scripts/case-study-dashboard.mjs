// Case study KPI tiles (top of the page) and the results dashboard (in the Results section).
// Light theme by default; set "theme": "dark" in a dashboard spec for the burgundy version.
// Tiles come from the study's `stats` front matter: "value|label|icon|trend:chip".
// The dashboard comes from scripts/data/case-study-dashboards.json, keyed by slug.
// Real numbers only in tiles. Chart shapes between real endpoints are labeled illustrative.
import fs from "fs";
import path from "path";

const esc = (s) => String(s ?? "").replace(/&(?![#a-z0-9]+;)/gi, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Lucide icons (24px grid, stroke 2), inlined.
const ICONS = {
  "credit-card": '<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>',
  "trending-up": '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
  receipt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/>',
  layers: '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
  dollar: '<line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  click: '<path d="m9 9 5 12 1.8-5.2L21 14Z"/><path d="M7.2 2.2 8 5.1"/><path d="m5.1 8-2.9-.8"/><path d="M14 4.1 12 6"/><path d="m6 12-1.9 2"/>',
  timer: '<line x1="10" x2="14" y1="2" y2="2"/><line x1="12" x2="15" y1="14" y2="11"/><circle cx="12" cy="14" r="8"/>',
  calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
  files: '<path d="M20 7h-3a2 2 0 0 1-2-2V2"/><path d="M9 18a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h7l4 4v10a2 2 0 0 1-2 2Z"/><path d="M3 7.6v12.8A1.6 1.6 0 0 0 4.6 22h9.8"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  rocket: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
  checks: '<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/>',
  sliders: '<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/>',
  store: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  arrow: '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
  down: '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
  bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
};
const icon = (name, cls = "") =>
  ICONS[name] ? `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>` : "";

export function parseStat(s) {
  const [value, label, iconName, chip] = s.split("|").map((x) => (x || "").trim());
  let trend = "", chipText = "";
  if (chip) {
    const m = chip.match(/^(up|down):(.*)$/);
    trend = m ? m[1] : "";
    chipText = m ? m[2].trim() : chip;
  }
  return { value, label, icon: iconName, trend, chip: chipText };
}

const chipHtml = (t) =>
  t.chip ? `<span class="cs-kpi__chip${t.trend ? ` cs-kpi__chip--${t.trend}` : ""}">${t.trend ? `<i aria-hidden="true">${t.trend === "up" ? "&#9650;" : "&#9660;"}</i>` : ""}${esc(t.chip)}</span>` : "";

function tile(t, i, { href, detail, id } = {}) {
  const tag = href ? "a" : "div";
  return `<${tag} class="cs-kpi"${id ? ` id="${id}"` : ""}${href ? ` href="${href}" data-track-event="case_study_kpi_click"` : ""}>
      <span class="cs-kpi__top"><span class="cs-kpi__label">${icon(t.icon, "cs-kpi__icon")}${esc(t.label)}</span>${href ? `<span class="cs-kpi__go">${icon("arrow")}</span>` : ""}</span>
      <span class="cs-kpi__row"><span class="cs-kpi__value">${esc(t.value)}</span>${chipHtml(t)}</span>${detail ? `
      <span class="cs-kpi__detail">${detail}</span>` : ""}
    </${tag}>`;
}

// Top of the page: number, label, one line of context. Same three lines in the same place on every card,
// so a card without context never sits differently. The whole card links to the breakdown when there is one.
export function kpiStrip(stats, hasDashboard, spec) {
  if (!stats.length) return "";
  const n = Math.min(stats.length, 4);
  return `<section class="cs-stats cs-stats--${n}" style="--ch:${Math.max(6, ...stats.map((t) => String(t.value).length))}" aria-label="Results at a glance">
    ${stats.map((t, i) => {
      // Compact dashboards have no tile per stat: a card links to its chart tab when there is one.
      const tab = spec?.compact ? spec.statTabs?.[i] ?? undefined : undefined;
      const href = !hasDashboard ? "" : spec?.compact ? (tab === undefined ? "" : "#results-dashboard") : `#kpi-${i + 1}`;
      const tag = href ? "a" : "div";
      return `<${tag} class="cs-stat"${href ? ` href="${href}"${tab === undefined ? "" : ` data-tab="${tab}"`} data-track-event="case_study_kpi_click"` : ""}><span class="cs-stat__value">${esc(t.value)}</span><span class="cs-stat__label">${esc(t.label)}</span>${t.chip ? `<span class="cs-stat__note">${t.trend ? `<i aria-hidden="true">${t.trend === "up" ? "&#9650;" : "&#9660;"}</i>` : ""}${esc(t.chip)}</span>` : ""}</${tag}>`;
    }).join("\n    ")}
  </section>`;
}

// ── Charts (dark surface) ────────────────────────────────────────────────
const f1 = (v) => (Math.round(v * 10) / 10).toString();

// SVG presentation attributes can't read CSS variables, so move var() colours into style="".
const cssVars = (svg) => svg.replace(/<([a-zA-Z]+)((?:\s+[\w:-]+="[^"]*")*)\s*(\/?)>/g, (m, tag, attrs, close) => {
  const moved = [];
  const kept = attrs.replace(/\s+(fill|stroke|stop-color)="([^"]*var\([^"]+)"/g, (mm, k, v) => { moved.push(`${k}:${v}`); return ""; });
  return moved.length ? `<${tag}${kept} style="${moved.join(";")}"${close ? " /" : ""}>` : m;
});

function lineSvg(c, W, H, mobile) {
  const L = mobile ? 8 : 12, R = mobile ? 40 : 48, T = 34, B = H - 30;
  const n = c.main.length;
  const x = (i) => L + ((W - L - R) * i) / (n - 1);
  const y = (v) => B - ((v - c.ymin) / (c.ymax - c.ymin)) * (B - T);
  const pts = (arr) => arr.map((v, i) => `${i ? "L" : "M"}${f1(x(i))} ${f1(y(v))}`).join(" ");
  const fmt = (v) => (c.tickLabels ? c.tickLabels[c.ticks.indexOf(v)] : c.unit ? c.unit.replace("{v}", v) : String(v));
  const pfmt = (v) => (c.pointUnit || "{v}").replace("{v}", v);
  const tips = c.main.map((v, i) => `${c.xl[i]}|${pfmt(v)}${c.base ? `|${c.baseName || "Without"}: ${pfmt(c.base[i])}` : ""}`).join(";");
  let s = `<svg class="cs-chart2 cs-chart2--${mobile ? "m" : "d"} cs-line" viewBox="0 0 ${W} ${H}" fill="none" font-family="Inter, var(--ds-font-body)" data-x="${c.main.map((_, i) => f1(x(i))).join(",")}" data-y="${c.main.map((v) => f1(y(v))).join(",")}"${c.base ? ` data-yb="${c.base.map((v) => f1(y(v))).join(",")}"` : ""} data-top="${T}" data-bottom="${B}" data-tips="${esc(tips)}">`;
  const gid = `${c.id}${mobile ? "m" : "d"}`;
  s += `<defs><linearGradient id="${gid}" x1="0" y1="${T}" x2="0" y2="${B}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="var(--cs-chart)" stop-opacity=".32"/><stop offset="1" stop-color="var(--cs-chart)" stop-opacity="0"/></linearGradient></defs>`;
  // 4 light gridlines, y-axis on the right.
  for (const t of c.ticks) s += `<path d="M${L} ${f1(y(t))} H${W - R}" stroke="rgb(var(--cs-ink) / .07)"/><text x="${W - R + 8}" y="${f1(y(t) + 4)}" font-size="11" fill="rgb(var(--cs-ink) / .45)">${esc(fmt(t))}</text>`;
  const show = mobile ? [0, Math.floor((n - 1) / 2), n - 1] : c.xshow || c.xl.map((_, i) => i);
  for (const i of show) s += `<text x="${f1(x(i))}" y="${H - 8}" font-size="11" text-anchor="${i === 0 ? "start" : i === n - 1 ? "end" : "middle"}" fill="rgb(var(--cs-ink) / .45)">${esc(c.xl[i])}</text>`;
  if (c.marker) {
    const mx = x(c.marker[0]);
    s += `<path d="M${f1(mx)} ${T - 14} V${B}" stroke="rgb(var(--cs-ink) / .22)" stroke-dasharray="3 4"/><text x="${f1(c.marker[0] / (n - 1) > 0.55 ? mx - 6 : mx + 6)}" y="${T - 4}" font-size="11" text-anchor="${c.marker[0] / (n - 1) > 0.55 ? "end" : "start"}" fill="rgb(var(--cs-ink) / .62)">${esc(c.marker[1])}</text>`;
  }
  const main = pts(c.main);
  s += `<path class="cs-area" d="${main} L${f1(x(n - 1))} ${B} L${f1(x(0))} ${B} Z" fill="url(#${gid})"/>`;
  if (c.base) s += `<path class="cs-draw cs-draw--base" pathLength="1" d="${pts(c.base)}" stroke="rgb(var(--cs-ink) / .35)" stroke-width="1.75" stroke-dasharray="1" stroke-linecap="round"/>`;
  s += `<path class="cs-draw" pathLength="1" d="${main}" stroke="var(--cs-chart)" stroke-width="2.5" stroke-dasharray="1" stroke-linecap="round" stroke-linejoin="round"/>`;
  const ex = x(n - 1), ey = y(c.main[n - 1]);
  s += `<g class="cs-ends"><circle class="cs-pop" cx="${f1(ex)}" cy="${f1(ey)}" r="5" fill="var(--cs-base)" stroke="var(--cs-chart)" stroke-width="2.5"/>`;
  if (c.endMain) s += `<text x="${f1(ex - 10)}" y="${f1(c.main[n - 1] < c.main[n - 2] ? ey + 22 : ey - 10)}" text-anchor="end" font-size="12" font-weight="600" fill="var(--cs-chart-text)">${esc(c.endMain)}</text>`;
  if (c.base && c.endBase) {
    const by = y(c.base[n - 1]);
    s += `<circle cx="${f1(ex)}" cy="${f1(by)}" r="4" fill="var(--cs-base)" stroke="rgb(var(--cs-ink) / .45)" stroke-width="2"/><text x="${f1(ex - 10)}" y="${f1(by + 18)}" text-anchor="end" font-size="12" fill="rgb(var(--cs-ink) / .55)">${esc(c.endBase)}</text>`;
  }
  s += `</g>`;
  // Scrubber: moved by the dashboard script on hover / touch.
  s += `<g class="cs-scrub" aria-hidden="true"><path class="cs-scrub__line" d="M0 ${T - 6} V${B}" stroke="rgb(var(--cs-ink) / .35)"/>${c.base ? `<circle class="cs-scrub__b" r="4" fill="var(--cs-base)" stroke="rgb(var(--cs-ink) / .6)" stroke-width="2"/>` : ""}<circle class="cs-scrub__m" r="6" fill="var(--cs-chart)" stroke="var(--cs-base)" stroke-width="2.5"/></g>`;
  return s + `</svg>`;
}

function barsSvg(c, W, H, mobile) {
  const L = mobile ? 8 : 12, R = mobile ? 40 : 48, T = 30, B = H - (mobile ? 40 : 34);
  const y = (v) => B - (v / c.ymax) * (B - T);
  const fmt = (v) => (c.unit ? c.unit.replace("{v}", v) : String(v));
  let s = `<svg class="cs-chart2 cs-chart2--${mobile ? "m" : "d"} cs-bars" viewBox="0 0 ${W} ${H}" fill="none" font-family="Inter, var(--ds-font-body)">`;
  let bi = 0;
  const pid = `${c.id}${mobile ? "m" : "d"}h`;
  s += `<defs><pattern id="${pid}" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(45)"><rect width="7" height="7" fill="rgb(var(--cs-ink) / .05)"/><path d="M0 0V7" stroke="rgb(var(--cs-ink) / .2)" stroke-width="2.2"/></pattern></defs>`;
  for (const t of c.ticks) s += `<path d="M${L} ${f1(y(t))} H${W - R}" stroke="rgb(var(--cs-ink) / .07)"/><text x="${W - R + 8}" y="${f1(y(t) + 4)}" font-size="11" fill="rgb(var(--cs-ink) / .45)">${esc(fmt(t))}</text>`;
  const gw = (W - L - R) / c.groups.length;
  c.groups.forEach((g, gi) => {
    const bars = g.bars;
    const bw = Math.min(mobile ? 34 : 56, (gw * 0.7) / bars.length);
    const gap = 8;
    const total = bars.length * bw + (bars.length - 1) * gap;
    let bx = L + gi * gw + (gw - total) / 2;
    for (const b of bars) {
      const top = y(Math.max(b.v, c.ymax * 0.012));
      const h = B - top;
      const solid = b.kind === "solid";
      s += `<g class="cs-bar" style="--d:${(0.12 * bi++).toFixed(2)}s" tabindex="0" aria-label="${esc(g.label.replace("|", " "))}: ${b.text}"><rect class="cs-grow" x="${f1(bx)}" y="${f1(top)}" width="${f1(bw)}" height="${f1(h)}" rx="${Math.min(8, bw / 4)}" fill="${solid ? "var(--cs-chart)" : `url(#${pid})`}"${solid ? "" : ' stroke="rgb(var(--cs-ink) / .16)"'}/>`;
      s += `<text x="${f1(bx + bw / 2)}" y="${f1(top - 8)}" text-anchor="middle" font-size="12" font-weight="600" class="cs-barval" fill="${solid ? "var(--cs-chart-text)" : "rgb(var(--cs-ink) / .7)"}">${b.text}</text></g>`;
      bx += bw + gap;
    }
    const [l1, l2] = g.label.split("|");
    const cx = L + gi * gw + gw / 2;
    s += `<text x="${f1(cx)}" y="${B + 18}" text-anchor="middle" font-size="12" fill="rgb(var(--cs-ink) / .62)">${esc(l1)}</text>`;
    if (l2) s += `<text x="${f1(cx)}" y="${B + 32}" text-anchor="middle" font-size="11" fill="rgb(var(--cs-ink) / .4)">${esc(l2)}</text>`;
  });
  return s + `</svg>`;
}

function chartPanel(c, i, slug) {
  const legend = c.legend ? `<div class="cs-dash__legend">${c.legend.map(([k, l]) => `<span><i class="cs-sw cs-sw--${k}"></i>${esc(l)}</span>`).join("")}</div>` : "";
  const svg = c.type === "bars"
    ? cssVars(barsSvg(c, 620, 280, false) + barsSvg(c, 360, 270, true))
    : cssVars(lineSvg(c, 620, 280, false) + lineSvg(c, 360, 260, true));
  return `<div class="cs-dash__panel" role="tabpanel" id="${slug}-tab-${i}" aria-labelledby="${slug}-tabbtn-${i}"${i ? " hidden" : ""}>
        <div class="cs-dash__sum"><p class="cs-dash__kicker">${esc(c.kicker)}</p><p class="cs-dash__big">${esc(c.value)}<span>${esc(c.unitLabel || "")}</span></p><p class="cs-dash__range">${esc(c.range)}</p></div>
        ${legend}
        <div class="cs-dash__plot" role="img" aria-label="${esc(c.alt)}">${svg}${c.type === "bars" ? "" : `<div class="cs-tip" aria-hidden="true"><b></b><span></span><em></em><small>Illustrative shape</small></div>`}</div>
      </div>`;
}

// When there's no honest time series, show how the number was measured instead of a chart.
function methodCard(m) {
  return `<div class="cs-dash__card cs-dash__method">
        <div class="cs-dash__sum"><p class="cs-dash__kicker">${esc(m.kicker)}</p><p class="cs-dash__big">${esc(m.value)}<span>${esc(m.unitLabel || "")}</span></p><p class="cs-dash__range">${esc(m.range)}</p></div>
        <ol class="cs-dash__steps">${m.steps.map(([name, sub], i) => `<li><span class="cs-dash__stepn">${i + 1}</span><span><b>${esc(name)}</b><em>${esc(sub)}</em></span></li>`).join("")}</ol>
        <div class="cs-dash__facts">${m.facts.map(([k, v]) => `<div><p class="cs-dash__kicker">${esc(k)}</p><p>${esc(v)}</p></div>`).join("")}</div>
      </div>`;
}

export function dashboard(study, stats, spec) {
  if (!spec) return "";
  const slug = study.slug;
  const tiles = stats.map((t, i) => tile(t, i, { id: `kpi-${i + 1}`, detail: spec.details?.[i] })).join("\n      ");
  spec.charts = spec.charts || [];
  const tabs = spec.charts.length > 1
    ? `<div class="cs-dash__tabs" role="tablist" aria-label="Chart view">${spec.charts.map((c, i) => `<button type="button" role="tab" id="${slug}-tabbtn-${i}" aria-controls="${slug}-tab-${i}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ""}>${esc(c.tab)}</button>`).join("")}<span class="cs-dash__ind" aria-hidden="true"></span></div>`
    : "";
  // Compact version: the interactive chart and the insight stay open, everything else folds away.
  // The numbers already sit at the top of the page, so they aren't repeated here.
  if (spec.compact) {
    return `<figure class="cs-dash cs-dash--compact cs-light" id="results-dashboard" aria-label="${esc(study.client)} results">
  <div class="cs-dash__frame">
    <div class="cs-dash__main">
      ${spec.method ? methodCard(spec.method) : `<div class="cs-dash__card cs-dash__chart">
        ${tabs}
        ${spec.charts.map((c, i) => chartPanel(c, i, slug)).join("\n        ")}
      </div>`}
      <div class="cs-dash__insight"><p class="cs-dash__badge">${icon("bulb")}Insight</p><p>${esc(spec.insight)}</p></div>
    </div>
    <div class="cs-dash__folds">
      <details class="cs-dash__fold cs-dash__ledger"><summary>${esc(spec.ledger.title)}<span>${spec.ledger.items.length}</span></summary><ul>${spec.ledger.items.map(([name, tag]) => `<li>${icon("check", "cs-dash__check")}<span>${esc(name)}</span>${tag ? `<em>${esc(tag)}</em>` : ""}</li>`).join("")}</ul></details>
      <details class="cs-dash__fold"><summary>How we know</summary><p>${esc(spec.note)}</p></details>
    </div>
  </div>
</figure>`;
  }
  return `<figure class="cs-dash${spec.theme === "dark" ? "" : " cs-light"}" id="results-dashboard" aria-label="${esc(study.client)} results dashboard">
  <div class="cs-dash__frame">
    <div class="cs-dash__head">
      <div><p class="cs-dash__title">${esc(spec.title)}</p><p class="cs-dash__sub">${esc(spec.sub)}</p></div>
      <span class="cs-dash__pill"><span class="cs-kpis__dot" aria-hidden="true"></span>${esc(spec.pill)}</span>
    </div>
    <div class="cs-dash__kpis cs-kpis--${Math.min(stats.length, 4)}">
      ${tiles}
    </div>
    <div class="cs-dash__main">
      ${spec.method ? methodCard(spec.method) : `<div class="cs-dash__card cs-dash__chart">
        ${tabs}
        ${spec.charts.map((c, i) => chartPanel(c, i, slug)).join("\n        ")}
      </div>`}
      <div class="cs-dash__card cs-dash__ledger">
        <p class="cs-dash__cardtitle">${esc(spec.ledger.title)}</p>
        <ul>${spec.ledger.items.map(([name, tag]) => `<li>${icon("check", "cs-dash__check")}<span>${esc(name)}</span>${tag ? `<em>${esc(tag)}</em>` : ""}</li>`).join("")}</ul>
      </div>
    </div>
    <div class="cs-dash__foot">
      <div class="cs-dash__insight"><p class="cs-dash__badge">${icon("bulb")}Insight</p><p>${esc(spec.insight)}</p></div>
      <div class="cs-dash__card cs-dash__notecard"><p class="cs-dash__cardtitle">${icon("info")}How to read this</p><p>${esc(spec.note)}</p></div>
    </div>
  </div>
</figure>`;
}

// Entrance, chart animations, tabs and the line scrubber.
export const DASH_JS = `<script>
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function play(panel) {
    if (!panel || reduce) return;
    panel.classList.remove("is-play");
    void panel.offsetWidth;
    panel.classList.add("is-play");
  }
  var dashes = document.querySelectorAll(".cs-dash");
  if (!reduce) dashes.forEach(function (d) { d.classList.add("lf-armed", "is-armed"); });
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        play(e.target.querySelector(".cs-dash__panel:not([hidden])"));
        io.unobserve(e.target);
      });
    }, { threshold: 0.12 });
    dashes.forEach(function (d) { io.observe(d); });
  } else {
    dashes.forEach(function (d) { d.classList.add("is-in"); d.querySelectorAll(".cs-dash__panel").forEach(function (p) { p.classList.add("is-play"); }); });
  }

  // Tabs (WAI-ARIA pattern) with a sliding indicator.
  document.querySelectorAll(".cs-dash__tabs").forEach(function (list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll("[role=tab]"));
    var ind = list.querySelector(".cs-dash__ind");
    function move(t) {
      if (!ind) return;
      ind.style.width = t.offsetWidth + "px";
      ind.style.transform = "translateX(" + (t.offsetLeft - 3) + "px)";
    }
    list.classList.add("has-ind");
    function pick(t, focus) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.setAttribute("aria-selected", String(on));
        x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute("aria-controls")).hidden = !on;
      });
      move(t);
      play(document.getElementById(t.getAttribute("aria-controls")));
      if (focus) t.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { if (t.getAttribute("aria-selected") !== "true") pick(t); });
      t.addEventListener("keydown", function (e) {
        var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (d) { e.preventDefault(); pick(tabs[(i + d + tabs.length) % tabs.length], true); }
      });
    });
    var sel = list.querySelector("[aria-selected=true]");
    requestAnimationFrame(function () { list.classList.add("no-anim"); move(sel); requestAnimationFrame(function () { list.classList.remove("no-anim"); }); });
    // Re-measure whenever the tabs change size: late CSS, web fonts, rotation.
    function remeasure() { move(list.querySelector("[aria-selected=true]")); }
    if ("ResizeObserver" in window) new ResizeObserver(remeasure).observe(list);
    window.addEventListener("resize", remeasure);
    window.addEventListener("load", remeasure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure);
  });

  // Stat cards at the top open their own chart tab.
  document.querySelectorAll(".cs-stat[data-tab]").forEach(function (a) {
    a.addEventListener("click", function () {
      var t = document.querySelectorAll("#results-dashboard [role=tab]")[+a.getAttribute("data-tab")];
      if (t) t.click();
    });
  });

  // Line scrubber: nearest point follows the pointer, with a tooltip.
  document.querySelectorAll(".cs-dash__plot").forEach(function (plot) {
    var tip = plot.querySelector(".cs-tip");
    if (!tip) return;
    function svg() {
      var all = plot.querySelectorAll("svg.cs-line");
      for (var k = 0; k < all.length; k++) if (all[k].getBoundingClientRect().width) return all[k];
    }
    function nums(el, a) { return (el.getAttribute(a) || "").split(",").map(Number); }
    function at(e) {
      var s = svg(); if (!s) return;
      var r = s.getBoundingClientRect(), vb = s.viewBox.baseVal, k = r.width / vb.width;
      var xs = nums(s, "data-x"), ys = nums(s, "data-y"), yb = s.hasAttribute("data-yb") ? nums(s, "data-yb") : null;
      var px = (e.clientX - r.left) / k, i = 0;
      for (var j = 1; j < xs.length; j++) if (Math.abs(xs[j] - px) < Math.abs(xs[i] - px)) i = j;
      var g = s.querySelector(".cs-scrub");
      g.setAttribute("transform", "translate(" + xs[i] + " 0)");
      g.querySelector(".cs-scrub__m").setAttribute("cy", ys[i]);
      if (yb) g.querySelector(".cs-scrub__b").setAttribute("cy", yb[i]);
      s.classList.add("is-scrub");
      var t = s.getAttribute("data-tips").split(";")[i].split("|");
      tip.querySelector("b").textContent = t[1];
      tip.querySelector("span").textContent = t[0];
      tip.querySelector("em").textContent = t[2] || "";
      var pr = plot.getBoundingClientRect();
      var left = r.left - pr.left + xs[i] * k, top = r.top - pr.top + ys[i] * k;
      tip.style.left = Math.max(70, Math.min(pr.width - 70, left)) + "px";
      tip.style.top = top + "px";
      tip.classList.add("is-on");
    }
    function off() {
      var s = svg(); if (s) s.classList.remove("is-scrub");
      tip.classList.remove("is-on");
    }
    plot.addEventListener("pointermove", at);
    plot.addEventListener("pointerdown", at);
    plot.addEventListener("pointerleave", off);
  });
})();
</script>
`;

const SPECS_FILE = (root) => path.join(root, "scripts", "data", "case-study-dashboards.json");
export const loadDashboards = (root) => (fs.existsSync(SPECS_FILE(root)) ? JSON.parse(fs.readFileSync(SPECS_FILE(root), "utf8")) : {});
