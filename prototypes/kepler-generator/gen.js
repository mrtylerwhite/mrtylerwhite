/* Kepler guided ML workflows: an analyst goes from a business question to predictions, with no code. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var app = $('#app');
  var I = {
    check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    arrow: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    back: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>',
    search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    up: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7 9l5-5 5 5M4 20h16"/></svg>',
    spark: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4z"/></svg>',
    card: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20"/></svg>',
    branch: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="6" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="12" r="2.5"/><path d="M6 7.5v9M8.3 6.2c5 1 7.2 2.4 7.4 4.3"/></svg>',
    mail: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    stop: '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="5" width="14" height="14" rx="2"/></svg>',
    dl: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v12M7 11l5 5 5-5M4 20h16"/></svg>',
    info: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>'
  };
  var TI = {
    tab: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10"/></svg>',
    time: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l5-6 4 3 4-7 5 5"/></svg>',
    clus: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><circle cx="7" cy="8" r="2.5"/><circle cx="16" cy="6" r="2"/><circle cx="12" cy="15" r="3"/><circle cx="19" cy="16" r="1.8"/></svg>',
    anom: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 14h4l2-6 3 12 2-8h7"/></svg>',
    rec: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3l2.6 5.6 6.1.6-4.6 4.1 1.3 6L12 16.3 6.6 19.3l1.3-6L3.3 9.2l6.1-.6z"/></svg>',
    img: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-9 8"/></svg>',
    reg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20 20 4"/><circle cx="7" cy="14" r="1.3" fill="currentColor"/><circle cx="12" cy="9" r="1.3" fill="currentColor"/><circle cx="16" cy="10" r="1.3" fill="currentColor"/><circle cx="10" cy="15" r="1.3" fill="currentColor"/></svg>',
    text: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 6h16M4 12h10M4 18h13"/></svg>'
  };
  var TASKS = [
    { k: 'tab', name: 'Tabular classification', q: 'Which customers will churn?', c: '#4aa8ff' },
    { k: 'time', name: 'Time series forecast', q: 'How many orders next month?', c: '#3cc6c6' },
    { k: 'clus', name: 'Clustering', q: 'What groups do my customers fall into?', c: '#9be15d' },
    { k: 'anom', name: 'Anomaly detection', q: 'Which transactions look unusual?', c: '#20c3a7' },
    { k: 'rec', name: 'Recommender system', q: 'What should we offer next?', c: '#ff7ac6' },
    { k: 'img', name: 'Image segmentation', q: 'Where is the defect in this photo?', c: '#7c8cff', soon: true },
    { k: 'reg', name: 'Tabular regression', q: 'How much will this customer spend?', c: '#ff3d9a' },
    { k: 'text', name: 'Text classification', q: 'Is this ticket urgent?', c: '#2ef59a' }
  ];
  var DATASETS = [
    { n: 'customers_2020.csv', rows: 7043, cols: 9, by: 'Jill Smith', when: 'Today', ok: true },
    { n: 'loyalty_members.csv', rows: 18226, cols: 12, by: 'Marc Dubé', when: 'Yesterday', ok: true },
    { n: 'support_tickets_q3.csv', rows: 12880, cols: 14, by: 'Ana Ruiz', when: 'Oct 2', ok: false, why: 'No column can be a target' },
    { n: 'store_visits_weekly.csv', rows: 52410, cols: 9, by: 'Jill Smith', when: 'Sep 28', ok: true },
    { n: 'web_sessions_sept.csv', rows: 1204331, cols: 31, by: 'Data team', when: 'Sep 19', ok: false, why: 'Over your plan’s 500k row limit' }
  ];
  var COLS = [
    { k: 'customer_id', t: 'ID', uniq: 7043, miss: 0, id: true },
    { k: 'tenure_months', t: 'Number', uniq: 73, miss: 0, mean: '32.4', hist: [9, 6, 5, 4, 4, 4, 3, 4, 5, 8] },
    { k: 'plan', t: 'Category', uniq: 3, miss: 0, top: 'Monthly (55%)', hist: [10, 4, 5] },
    { k: 'monthly_spend', t: 'Number', uniq: 1585, miss: 0, mean: '$64.76', hist: [7, 3, 2, 4, 5, 6, 6, 5, 4, 2] },
    { k: 'total_spend', t: 'Number', uniq: 6531, miss: 11, mean: '$2,283', hist: [10, 6, 4, 3, 3, 2, 2, 2, 1, 1] },
    { k: 'support_calls', t: 'Number', uniq: 9, miss: 0, mean: '1.6', hist: [10, 7, 4, 2, 1, 1] },
    { k: 'region', t: 'Category', uniq: 4, miss: 0, top: 'Ontario (38%)', hist: [8, 5, 4, 3] },
    { k: 'autopay', t: 'Yes / No', uniq: 2, miss: 0, top: 'No (61%)', hist: [10, 6] },
    { k: 'churned', t: 'Yes / No', uniq: 2, miss: 0, top: 'No (73%)', hist: [10, 4], target: true }
  ];
  var MODELS = ['XGBoost', 'Random forest', 'Logistic regression', 'Neural network'];
  var STEPS = [['task', 'Task'], ['data', 'Data'], ['target', 'Target'], ['prefs', 'Training'], ['train', 'Results'], ['predict', 'Predict']];
  var seed = 3; function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
  var ROWS = []; for (var r = 0; r < 18; r++) { ROWS.push(['C-' + (40211 + r * 37), Math.round(1 + rnd() * 71), ['Monthly', 'Annual', 'Two-year'][Math.floor(rnd() * 3)], '$' + (20 + rnd() * 90).toFixed(2), r === 4 || r === 11 ? null : '$' + fmt(100 + rnd() * 6000), Math.floor(rnd() * 5), ['Ontario', 'Quebec', 'BC', 'Alberta'][Math.floor(rnd() * 4)], rnd() > .6 ? 'Yes' : 'No', rnd() > .72 ? 'Yes' : 'No']); }

  var S, timers = [];
  function fresh() {
    timers.forEach(clearTimeout); timers = [];
    return { step: 'task', name: 'Churn risk, fall 2020', task: null, data: null, target: null, feats: null, col: 'tenure_months', menu: null, budget: 4000, credits: 12000, opt: 'Balanced', mods: ['XGBoost', 'Random forest', 'Logistic regression'], email: true, pipes: [], phase: 0, training: false, trained: false, pick: null, notes: [], unread: false, predTab: 'upload', pred: null, secret: false };
  }
  S = fresh();

  function toast(t, warn) { var el = $('#toast'); el.className = 'toast is-on' + (warn ? ' is-warn' : ''); el.innerHTML = (warn ? '<span style="color:var(--red)">' + I.info + '</span>' : '<span style="color:var(--green)">' + I.check + '</span>') + '<span>' + t + '</span>'; clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.remove('is-on'); }, 3200); }
  function credits() { $('#credits').innerHTML = I.card + 'Credits <b>' + fmt(S.credits) + '</b>'; }
  function go(step) { S.step = step; S.menu = null; render(); $('#app .page') && ($('#app .page').scrollTop = 0); }

  function stepper() {
    var idx = STEPS.map(function (s) { return s[0]; }).indexOf(S.step);
    return '<div class="stepper"><div class="crumb">' + I.back + 'Projects / <b>' + esc(S.name) + '</b></div><div class="tabrow"><div class="steps" role="list">' + STEPS.map(function (s, i) {
      return '<span role="listitem" class="step' + (i < idx ? ' is-done' : i === idx ? ' is-on' : '') + '"><i>' + (i < idx ? I.check : i + 1) + '</i>' + s[1] + '</span>';
    }).join('') + '</div>' + (S._acts || '') + '</div></div>';
  }
  function foot(msg, back, next, nextLabel, ok) {
    S._acts = '<div class="acts"><span class="acts__msg">' + msg + '</span>' + (back ? '<button class="btn btn--ghost" data-back="' + back + '">' + I.back + 'Back</button>' : '') +
      (next ? '<button class="btn btn--pri" id="next" data-next="' + next + '"' + (ok ? '' : ' aria-disabled="true"') + '>' + nextLabel + I.arrow + '</button>' : '') + '</div>';
    return '';
    return '<div class="foot"><div class="foot__msg">' + msg + '</div><div class="foot__r">' + (back ? '<button class="btn btn--ghost" data-back="' + back + '">' + I.back + 'Back</button>' : '') +
      (next ? '<button class="btn btn--pri" id="next" data-next="' + next + '"' + (ok ? '' : ' aria-disabled="true"') + '>' + nextLabel + I.arrow + '</button>' : '') + '</div></div>';
  }
  function render() {
    credits();
    var v = { task: vTask, data: vData, target: vTarget, prefs: vPrefs, train: vTrain, predict: vPredict }[S.step]();
    var same = render.last === S.step; render.last = S.step;
    app.innerHTML = stepper().replace('class="stepper"', same ? 'class="stepper"' : 'class="stepper is-enter"') + (same ? v.replace(/ fade"/g, '"') : v);
    bind();
  }

  /* 1. Task */
  function vTask() {
    return '<div class="page"><div class="wrap fade"><div class="head"><div><h1 class="h1">What do you want to predict?</h1><p class="lead">Pick the kind of question you’re asking. Kepler sets up the right pipeline behind it, so there’s nothing to code.</p></div></div>' +
      '<label class="search">' + I.search + '<input id="tq" placeholder="Search by question, like “churn” or “forecast”"></label>' +
      '<div class="tasks" id="tasks">' + TASKS.map(function (t) {
        return '<button class="task' + (S.task === t.k ? ' is-sel' : '') + (t.soon ? ' task--soon' : '') + '" data-task="' + t.k + '" style="--c:' + t.c + '"' + (t.soon ? ' aria-disabled="true"' : '') + '><span class="task__ico">' + TI[t.k] + '</span><b>' + t.name + '</b><small>' + t.q + '</small>' + (t.soon ? '' : '<span class="task__chk">' + I.check + '</span>') + '</button>';
      }).join('') + '</div></div></div>' +
      foot(S.task ? 'Workflow: <b>' + TASKS.filter(function (t) { return t.k === S.task; })[0].name + '</b>' : 'Choose a workflow to continue', null, 'data', 'Choose data', !!S.task);
  }
  /* 2. Data */
  function vData() {
    return '<div class="page"><div class="wrap fade"><div class="head"><div><h1 class="h1">Choose your data</h1><p class="lead">Use a dataset your team already uploaded, or add a new one. Kepler checks each file before you can use it.</p></div></div>' +
      '<div class="glass" style="padding:6px 6px 0"><table class="tbl"><thead><tr><th>Dataset</th><th>Rows</th><th>Columns</th><th>Added by</th><th>Updated</th><th>Status</th></tr></thead><tbody>' +
      DATASETS.map(function (d, i) {
        return '<tr class="row' + (S.data === i ? ' is-sel' : '') + (d.ok ? '' : ' is-bad') + '" data-ds="' + i + '"><td><span class="radio"></span>' + esc(d.n) + '</td><td class="dim">' + fmt(d.rows) + '</td><td class="dim">' + d.cols + '</td><td class="dim">' + esc(d.by) + '</td><td class="dim">' + d.when + '</td><td><span class="status' + (d.ok ? '' : ' bad') + '"><i></i>' + (d.ok ? 'Ready' : d.why) + '</span></td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<button class="upload" data-upl>' + I.up + 'Drop a CSV here or <b style="color:var(--blue);font-weight:500">browse</b></button></div></div>' +
      foot(S.data != null ? 'Using <b>' + DATASETS[S.data].n + '</b> · ' + fmt(DATASETS[S.data].rows) + ' rows' : 'Pick a dataset with a green status', 'task', 'target', 'Set target', S.data != null);
  }
  /* 3. Target + features */
  function vTarget() {
    var tgt = S.target, feats = S.feats || [];
    var col = COLS.filter(function (c) { return c.k === S.col; })[0] || COLS[1];
    var max = Math.max.apply(null, col.hist || [1]);
    return '<div class="page"><div class="wrap fade"><div class="head"><div><h1 class="h1">What should the model predict?</h1><p class="lead">Pick the column you want answered. Kepler uses the others to learn from, and leaves out anything that would skew the result.</p></div></div>' +
      '<div class="pickers"><div class="pick' + (tgt ? ' is-set' : ' is-req') + '" id="pk-t"><button class="pick__btn" data-menu="t"><small>Target · what to predict</small><span>' + (tgt || 'Choose a column') + '</span></button>' +
      (S.menu === 't' ? '<div class="menu">' + COLS.filter(function (c) { return !c.id; }).map(function (c) { return '<button data-tgt="' + c.k + '">' + c.k + (c.target ? '<small style="color:var(--green)">Suggested</small>' : '<small>' + c.t + '</small>') + '</button>'; }).join('') + '</div>' : '') + '</div>' +
      '<div class="pick' + (tgt ? ' is-set' : '') + '" id="pk-f"><button class="pick__btn" data-menu="f"' + (tgt ? '' : ' disabled') + '><small>Features · what to learn from</small><span>' + (tgt ? feats.length + ' of ' + (COLS.length - 2) + ' columns' : 'Set a target first') + '</span></button>' +
      (S.menu === 'f' ? '<div class="menu">' + COLS.filter(function (c) { return !c.id && c.k !== tgt; }).map(function (c) { return '<label data-feat="' + c.k + '"><span class="chk' + (feats.indexOf(c.k) > -1 ? ' on' : '') + '"></span>' + c.k + '<small>' + c.t + '</small></label>'; }).join('') + '</div>' : '') + '</div></div>' +
      '<div class="tf"><div class="glass grid"><table><thead><tr>' + COLS.map(function (c) {
        var cls = c.k === tgt ? 'is-tgt' : c.id ? 'is-off' : tgt && feats.indexOf(c.k) < 0 ? 'is-off' : tgt ? 'is-feat' : '';
        return '<th class="' + cls + (c.k === S.col ? ' is-col' : '') + '" data-col="' + c.k + '">' + c.k + '<em>' + (c.k === tgt ? 'Target' : c.id ? 'ID, left out' : c.t) + '</em></th>';
      }).join('') + '</tr></thead><tbody>' + ROWS.map(function (row) { return '<tr>' + row.map(function (v) { return v === null ? '<td class="is-null">missing</td>' : '<td>' + esc(v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' +
      '<div class="glass colviz" id="colviz"><h3>' + col.k + '</h3><span class="dim">' + col.t + (col.k === tgt ? ' · target' : '') + '</span>' +
      (col.hist ? '<div class="bars">' + col.hist.map(function (h, i) { return '<i style="height:' + Math.round(h / max * 100) + '%;animation-delay:' + i * 30 + 'ms"></i>'; }).join('') + '</div>' : '<div class="bars" style="align-items:center;justify-content:center;color:var(--dim)">Unique per row</div>') +
      '<div class="kv"><span>Unique values</span><b>' + fmt(col.uniq) + '</b><span>Missing</span><b style="' + (col.miss ? 'color:var(--red)' : '') + '">' + col.miss + '</b>' + (col.mean ? '<span>Average</span><b>' + col.mean + '</b>' : '') + (col.top ? '<span>Most common</span><b>' + col.top + '</b>' : '') + '</div>' +
      (col.miss ? '<div class="hint">' + I.spark + '<span>' + col.miss + ' rows are missing a value. Kepler fills them in during training, so you don’t have to clean this file.</span></div>' : col.id ? '<div class="hint">' + I.info + '<span>IDs are unique to each row, so they can’t predict anything. Left out automatically.</span></div>' : col.target ? '<div class="hint">' + I.spark + '<span>Yes / No with enough of each answer. A good target for classification.</span></div>' : '') +
      '</div></div></div></div>' +
      foot(tgt ? 'Predicting <b>' + tgt + '</b> from <b>' + feats.length + ' columns</b>' : 'Choose the column to predict', 'data', 'prefs', 'Training preferences', !!tgt && feats.length > 0);
  }
  /* 4. Training preferences */
  function est() { var b = S.budget, f = 1 - Math.exp(-(b - 1350) / 3600), o = S.opt === 'Accuracy' ? .02 : S.opt === 'Speed' ? -.025 : 0; return { acc: Math.min(.95, .79 + .11 * f + o), mins: Math.round((6 + 52 * f) * (S.opt === 'Speed' ? .6 : S.opt === 'Accuracy' ? 1.3 : 1)) }; }
  function gauge() {
    var R = 110, C = Math.PI * 1.5 * R, p = S.budget / 12000, mn = 1350 / 12000;
    return '<svg width="280" height="230" viewBox="0 0 280 230">' +
      '<g transform="rotate(135 140 140)"><circle cx="140" cy="140" r="' + R + '" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="10" stroke-dasharray="' + C + ' 999"/>' +
      '<circle cx="140" cy="140" r="' + R + '" fill="none" stroke="#ff4d6d" stroke-width="10" stroke-dasharray="' + (C * mn) + ' 999" opacity=".55"/>' +
      '<circle id="arcg" cx="140" cy="140" r="' + R + '" fill="none" stroke="none" stroke-width="0" stroke-dasharray="' + (C * p) + ' 999"/>' +
      '<circle id="arc" cx="140" cy="140" r="' + R + '" fill="none" stroke="#3d8bff" stroke-width="10" stroke-dasharray="' + (C * p) + ' 999"/></g>' +
      '<text x="38" y="226" fill="#5d6782" font-size="11">0</text><text x="218" y="226" fill="#5d6782" font-size="11">12,000</text></svg>';
  }
  function vPrefs() {
    var e = est();
    return '<div class="page"><div class="wrap fade"><div class="head"><div><h1 class="h1">How much should Kepler try?</h1><p class="lead">More credits let Kepler try more models and settings. You set the budget, Kepler does the tuning.</p></div></div>' +
      '<div class="prefs"><div class="glass gauge">' + gauge() + '<div class="gauge__v"><small>Credit budget</small><b id="bv">' + fmt(S.budget) + '</b></div>' +
      '<input class="range" id="budget" type="range" min="1350" max="12000" step="50" value="' + S.budget + '" style="--p:' + ((S.budget - 1350) / (12000 - 1350) * 100) + '%" aria-label="Credit budget">' +
      '<div class="est"><div><span>Expected accuracy <b id="ea">' + (e.acc * 100).toFixed(1) + '%</b></span><div class="meter"><i id="eam" style="width:' + ((e.acc - .7) / .25 * 100) + '%"></i></div></div><div><span>Estimated time <b id="et">~' + e.mins + ' min</b></span><div class="meter"><i id="etm" style="width:' + Math.min(100, e.mins / 75 * 100) + '%"></i></div></div></div>' +
      '<p class="note">1,350 credits is the minimum for a dataset this size. You only pay for what training actually uses.</p></div>' +
      '<div class="glass opts"><div class="opt"><h4>Optimize for</h4><div class="seg">' + ['Speed', 'Balanced', 'Accuracy'].map(function (o) { return '<button data-opt="' + o + '" aria-pressed="' + (S.opt === o) + '">' + o + '</button>'; }).join('') + '</div></div>' +
      '<div class="opt"><h4>Models to try</h4><div class="mods">' + MODELS.map(function (m) { return '<button class="mod' + (S.mods.indexOf(m) > -1 ? ' on' : '') + '" data-mod="' + m + '"><span class="chk' + (S.mods.indexOf(m) > -1 ? ' on' : '') + '"></span>' + m + '</button>'; }).join('') + '</div></div>' +
      '<div class="opt"><h4>When it’s done</h4><button class="switch' + (S.email ? ' on' : '') + '" data-email><i></i>Email me and notify me in Kepler</button><p class="note" style="margin-top:8px">Training can take a while. Close the tab, Kepler keeps going.</p></div>' +
      '<div class="opt"><h4>Kepler handles</h4><p class="dim" style="font-size:12px">Train / test split, missing values, encoding categories, scaling, and picking the best settings for each model.</p></div></div></div></div></div>' +
      foot('Budget <b>' + fmt(S.budget) + ' credits</b> · ' + S.mods.length + ' models', 'target', 'train', 'Start training', S.mods.length > 0);
  }
  /* 5. Training + results */
  var PHASES = ['Preparing your data', 'Filling 11 missing values', 'Training models', 'Validating on held-out customers', 'Ranking results'];
  function vTrain() {
    var best = bestPipe();
    var title = S.training ? 'Training in progress' : S.stopped ? 'Training stopped' : 'Your model is ready';
    return '<div class="page"><div class="train fade"><div class="train__t"><h1 class="h1">' + (S.training ? '<span class="pulse"></span>' : '') + title + '</h1><p class="phase" id="phase">' + (S.training ? '<b>' + PHASES[S.phase] + '</b>…' : S.stopped ? 'You stopped training. Results so far are saved.' : 'Kepler tried ' + S.pipes.length + ' models. <b>' + best.m + '</b> predicts churn best.') + '</p>' +
      '<div class="timeline">' + PHASES.map(function (p, i) { return '<span class="' + (i < S.phase || S.trained ? 'done' : i === S.phase && S.training ? 'on' : '') + '">' + (i < S.phase || S.trained ? I.check : '') + p + '</span>'; }).join('') + '</div></div>' +
      '<div class="glass exp"><div class="exp__h"><span class="task__ico" style="--c:#4aa8ff">' + TI.tab + '</span><div><b>' + esc(S.name) + '</b><small>Tabular classification · predicting churned · ' + DATASETS[S.data || 0].n + '</small></div>' +
      (S.training ? '<button class="btn btn--danger" data-stop>' + I.stop + 'Stop training</button>' : '<button class="btn btn--ghost" data-more>+ Keep training</button>') + '</div>' +
      S.pipes.map(function (p, i) {
        var done = p.p >= 100, isBest = !S.training && p === best, isPick = !S.training && S.pick === i;
        return '<div class="pipe' + (done && !S.training ? ' is-done' : '') + (isBest ? ' is-best' : '') + (isPick && !isBest ? ' is-pick' : '') + '" data-pipe="' + i + '"><span class="pipe__i">' + I.branch + '</span><div class="pipe__n"><b>' + p.m + '</b><div class="meter"><i style="width:' + p.p + '%;' + (done ? 'background:var(--green)' : '') + '"></i></div></div>' +
          ['Accuracy', 'Precision', 'Recall', 'Time'].map(function (k, j) { var v = p.p < 20 ? '–' : j === 3 ? Math.max(1, Math.round(p.t * p.p / 100)) + ' min' : ((j === 0 ? p.acc : j === 1 ? p.pr : p.rc) * (0.9 + p.p / 1000)).toFixed(3); return '<div class="pipe__m"><small>' + k + '</small><b>' + v + '</b></div>'; }).join('') +
          '<div class="pipe__st">' + (isBest ? '<span class="badge">' + I.spark + 'Best</span>' : done ? (isPick ? '<span class="badge" style="background:rgba(61,139,255,.15);color:var(--blue)">Selected</span>' : '<span style="color:var(--green)">' + I.check + '</span>') : p.p > 0 ? '<span class="spin"></span>' : '<span class="badge badge--q">Queued</span>') + '</div></div>';
      }).join('') + '</div>' +
      '<div class="glass trainfoot"><div class="burn">' + I.card + 'Credits used <b id="used">' + fmt(S.used || 0) + '</b> of ' + fmt(S.budget) + '<div class="meter"><i id="usedm" style="width:' + ((S.used || 0) / S.budget * 100) + '%"></i></div></div>' +
      (S.email ? '<span class="dim" style="display:flex;align-items:center;gap:8px;font-size:12px">' + I.mail + 'We’ll email jill.smith@northwind.com when it’s done</span>' : '') + '</div></div></div>' +
      foot(S.training ? 'You can leave this page. Training keeps going.' : 'Deploying <b>' + S.pipes[S.pick == null ? S.pipes.indexOf(best) : S.pick].m + '</b>', S.training ? null : 'prefs', S.training ? null : 'predict', 'Deploy and predict', !S.training);
  }
  function bestPipe() { var b = S.pipes[0]; S.pipes.forEach(function (p) { if (p.p >= 100 && p.acc > b.acc) b = p; }); return b; }
  function startTraining(extra) {
    S.training = true; S.stopped = false; S.trained = false; S.phase = extra ? 2 : 0; S.pick = null;
    if (!extra) { S.used = 0; S.pipes = S.mods.map(function (m, i) { var base = { 'XGBoost': .912, 'Random forest': .897, 'Logistic regression': .861, 'Neural network': .889 }[m]; return { m: m, p: 0, acc: base + (S.opt === 'Accuracy' ? .006 : S.opt === 'Speed' ? -.008 : 0), pr: base - .04, rc: base - .07, t: [14, 11, 4, 22][MODELS.indexOf(m)] }; }); }
    else S.pipes.push({ m: 'XGBoost, deeper search', p: 0, acc: .921, pr: .884, rc: .857, t: 18 });
    go('train');
    var tick = 0;
    (function step() {
      if (!S.training) return;
      tick++;
      if (!extra) S.phase = tick < 6 ? 0 : tick < 10 ? 1 : tick < 34 ? 2 : tick < 40 ? 3 : 4;
      var active = S.phase >= 2 ? S.pipes.filter(function (p) { return p.p < 100; }) : [];
      active.slice(0, 2).forEach(function (p, i) { p.p = Math.min(100, p.p + (i ? 4.5 : 7)); });
      S.used = Math.min(S.budget * .92, (S.used || 0) + S.budget * .012);
      S.credits = 12000 - Math.round(S.used); $('#credits').classList.add('is-burn');
      var done = S.pipes.every(function (p) { return p.p >= 100; }) && (extra || tick > 42);
      if (done) { finish(); return; }
      render(); timers.push(setTimeout(step, 180));
    })();
  }
  function finish() {
    S.training = false; S.trained = true; S.phase = PHASES.length; $('#credits').classList.remove('is-burn');
    var b = bestPipe();
    S.notes.unshift({ t: 'Your churn model is ready', d: b.m + ' scored ' + (b.acc * 100).toFixed(1) + '% accuracy on customers it hadn’t seen.', unread: true });
    S.unread = true; $('#bell-dot').hidden = false;
    render(); toast('Training complete. ' + (S.email ? 'We emailed you the results.' : ''));
  }
  /* 6. Predict */
  function vPredict() {
    var p = S.pipes[S.pick == null ? S.pipes.indexOf(bestPipe()) : S.pick];
    var pr = S.pred;
    return '<div class="page"><div class="wrap fade"><div class="head"><div><h1 class="h1">Make predictions</h1><p class="lead">Your model is live. Upload new customers to score them, or hand the API to your developers.</p></div></div>' +
      '<div class="summary"><div><span>Workflow</span><b>Tabular classification</b></div><div><span>Best model</span><b>' + p.m + '</b></div><div><span>Accuracy</span><b style="color:var(--green)">' + (p.acc * 100).toFixed(1) + '%</b></div><div><span>Trained on</span><b>' + DATASETS[S.data || 0].n + '</b></div></div>' +
      '<div class="pred"><div class="glass" style="padding:18px"><div class="model"><span class="model__ok">' + I.check + '</span><div><b style="font-weight:600">' + esc(S.name) + '</b><div class="dim" style="font-size:12px">Deployed just now · predicts churned</div></div></div>' +
      '<div class="tabs" role="tablist"><button role="tab" aria-selected="' + (S.predTab === 'upload') + '" data-ptab="upload">Upload a file</button><button role="tab" aria-selected="' + (S.predTab === 'sheet') + '" data-ptab="sheet">Connect a sheet</button></div>' +
      (!pr ? '<button class="drop" data-pupl style="width:100%">' + I.up + '<div><b>Drop new customers here</b>Same columns as your training data, without churned.</div><span class="btn btn--ghost" style="height:32px">Browse files</span></button>'
        : pr.p < 100 ? '<div class="drop"><div class="prog"><span><b style="font-weight:500">' + (pr.p < 40 ? 'Uploading customers_oct.csv' : 'Scoring 2,317 customers') + '</b><span class="dim">' + Math.round(pr.p) + '%</span></span><div class="meter"><i style="width:' + pr.p + '%"></i></div></div></div>'
          : '<div class="results"><div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px"><span><b style="font-weight:600">2,317 customers scored</b> <span class="dim">· 312 at high risk</span></span><button class="btn btn--pri" data-dl style="height:34px">' + I.dl + 'Download CSV</button></div><table class="tbl"><thead><tr><th>Customer</th><th>Churn risk</th><th>Prediction</th><th>Top reason</th></tr></thead><tbody>' +
            [['C-58112', .94, 'Monthly plan, 3 support calls'], ['C-58307', .91, 'No autopay, tenure 2 months'], ['C-58019', .87, 'Spend dropped 40%'], ['C-58450', .82, 'Monthly plan, no autopay'], ['C-58233', .12, 'Two-year plan'], ['C-58376', .08, 'Autopay, tenure 61 months']].map(function (r) {
              var hi = r[1] > .5; return '<tr><td>' + r[0] + '</td><td><span class="prob' + (hi ? '' : ' lo') + '" style="--w:' + r[1] * 100 + '%"><i></i>' + Math.round(r[1] * 100) + '%</span></td><td><span class="tag ' + (hi ? 'risk' : 'ok') + '">' + (hi ? 'Will churn' : 'Will stay') + '</span></td><td class="dim">' + r[2] + '</td></tr>';
            }).join('') + '</tbody></table></div>') +
      '</div><div class="glass api"><h3>For developers</h3><p class="dim" style="font-size:12px">Score customers from your CRM in real time.</p>' +
      '<div><span class="lbl">Pipeline ID</span><div class="code"><span>2fb89c90-6168-4755-b0c7-f538425fa0f4</span><button data-copy>Copy</button></div></div>' +
      '<div><span class="lbl">Client ID</span><div class="code"><span>kp_live_northwind_7Q2M</span><button data-copy>Copy</button></div></div>' +
      '<div><span class="lbl">Client secret</span><div class="code"><span>' + (S.secret ? 'sk_9f41c2b7e08a4d6f9b13' : '••••••••••••••••••••••') + '</span><button data-secret>' + (S.secret ? 'Hide' : 'Reveal') + '</button></div></div>' +
      '<div><span class="lbl">Request</span><div class="code" style="align-items:flex-start"><span style="white-space:pre;line-height:1.6">POST /v1/pipelines/2fb89c90/predict\n{ "rows": [ { "plan": "Monthly", ... } ] }</span></div></div>' +
      '<button class="link" data-docs style="color:var(--blue);font-weight:500;text-align:left">API documentation ↗</button></div></div></div></div>' +
      foot('Model <b>' + p.m + '</b> is live', 'train', null, '', true);
  }
  function predict() {
    S.pred = { p: 0 }; render();
    (function step() { S.pred.p = Math.min(100, S.pred.p + (S.pred.p < 40 ? 9 : 6)); render(); if (S.pred.p < 100) timers.push(setTimeout(step, 120)); else toast('2,317 customers scored'); })();
  }

  /* Events */
  function bind() {
    $$('[data-task]').forEach(function (b) { b.addEventListener('click', function () { var t = TASKS.filter(function (x) { return x.k === b.getAttribute('data-task'); })[0]; if (t.soon) { toast('Image segmentation is coming soon', true); return; } S.task = t.k; render(); }); });
    var tq = $('#tq'); if (tq) tq.addEventListener('input', function () { var q = tq.value.toLowerCase(); $$('[data-task]').forEach(function (b) { b.hidden = q && b.textContent.toLowerCase().indexOf(q) < 0; }); });
    $$('[data-ds]').forEach(function (r) { r.addEventListener('click', function () { var d = DATASETS[+r.getAttribute('data-ds')]; if (!d.ok) { toast(d.n + ': ' + d.why, true); return; } S.data = +r.getAttribute('data-ds'); render(); }); });
    var up = $('[data-upl]'); if (up) up.addEventListener('click', function () { toast('Uploading is off in this prototype. Pick customers_2020.csv.'); });
    $$('[data-menu]').forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); var m = b.getAttribute('data-menu'); S.menu = S.menu === m ? null : m; render(); }); });
    $$('[data-tgt]').forEach(function (b) { b.addEventListener('click', function () { S.target = b.getAttribute('data-tgt'); S.feats = COLS.filter(function (c) { return !c.id && c.k !== S.target; }).map(function (c) { return c.k; }); S.col = S.target; S.menu = null; render(); toast('Target set. ' + S.feats.length + ' columns picked to learn from, customer_id left out.'); }); });
    $$('[data-feat]').forEach(function (l) { l.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); var k = l.getAttribute('data-feat'), i = S.feats.indexOf(k); if (i > -1) S.feats.splice(i, 1); else S.feats.push(k); S.col = k; render(); }); });
    $$('[data-col]').forEach(function (th) { th.addEventListener('click', function () { S.col = th.getAttribute('data-col'); S.menu = null; render(); }); });
    var bg = $('#budget'); if (bg) bg.addEventListener('input', function () {
      S.budget = +bg.value; var e = est(), C = Math.PI * 1.5 * 110, p = S.budget / 12000;
      bg.style.setProperty('--p', ((S.budget - 1350) / (12000 - 1350) * 100) + '%'); $('#bv').textContent = fmt(S.budget);
      $('#arc').setAttribute('stroke-dasharray', (C * p) + ' 999'); $('#arcg').setAttribute('stroke-dasharray', (C * p) + ' 999');
      $('#ea').textContent = (e.acc * 100).toFixed(1) + '%'; $('#eam').style.width = ((e.acc - .7) / .25 * 100) + '%'; $('#et').textContent = '~' + e.mins + ' min'; $('#etm').style.width = Math.min(100, e.mins / 75 * 100) + '%';
      $('.acts__msg').innerHTML = 'Budget <b>' + fmt(S.budget) + ' credits</b> · ' + S.mods.length + ' models';
    });
    $$('[data-opt]').forEach(function (b) { b.addEventListener('click', function () { S.opt = b.getAttribute('data-opt'); render(); }); });
    $$('[data-mod]').forEach(function (b) { b.addEventListener('click', function () { var m = b.getAttribute('data-mod'), i = S.mods.indexOf(m); if (i > -1) S.mods.splice(i, 1); else S.mods.push(m); render(); }); });
    var em = $('[data-email]'); if (em) em.addEventListener('click', function () { S.email = !S.email; render(); });
    var st = $('[data-stop]'); if (st) st.addEventListener('click', function () {
      modal('<h3>Stop training?</h3><p>Models that finished keep their results. You won’t be charged for the rest of the budget.</p><div class="modal__f"><button class="btn btn--ghost" data-x>Keep training</button><button class="btn btn--danger" data-ok>Stop</button></div>', function (m) { $('[data-ok]', m).addEventListener('click', function () { closeModal(); S.training = false; S.stopped = true; S.pipes = S.pipes.filter(function (p) { return p.p >= 100; }); if (!S.pipes.length) S.pipes = [{ m: 'XGBoost', p: 100, acc: .884, pr: .85, rc: .82, t: 6 }]; render(); toast('Training stopped. Unused credits returned.'); }); });
    });
    var more = $('[data-more]'); if (more) more.addEventListener('click', function () { modal('<h3>Keep training?</h3><p>Spend up to 2,000 more credits searching deeper around the best model.</p><div class="modal__f"><button class="btn btn--ghost" data-x>Cancel</button><button class="btn btn--pri" data-ok>Add 2,000 credits</button></div>', function (m) { $('[data-ok]', m).addEventListener('click', function () { closeModal(); S.budget += 2000; startTraining(true); }); }); });
    $$('.pipe.is-done, .pipe.is-best, .pipe.is-pick').forEach(function (r) { r.addEventListener('click', function () { S.pick = +r.getAttribute('data-pipe'); render(); }); });
    $$('[data-ptab]').forEach(function (b) { b.addEventListener('click', function () { if (b.getAttribute('data-ptab') === 'sheet') { toast('Sheets aren’t connected in this prototype'); return; } }); });
    var pu = $('[data-pupl]'); if (pu) pu.addEventListener('click', predict);
    var dl = $('[data-dl]'); if (dl) dl.addEventListener('click', function () { toast('churn_predictions_oct.csv downloaded'); });
    $$('[data-copy]').forEach(function (b) { b.addEventListener('click', function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1400); }); });
    var sc = $('[data-secret]'); if (sc) sc.addEventListener('click', function () { S.secret = !S.secret; render(); });
    var dc = $('[data-docs]'); if (dc) dc.addEventListener('click', function () { toast('Docs open in a new tab in the real product'); });
    $$('[data-back]').forEach(function (b) { b.addEventListener('click', function () { go(b.getAttribute('data-back')); }); });
    var nx = $('#next'); if (nx) nx.addEventListener('click', function () {
      if (nx.getAttribute('aria-disabled')) { var msg = { data: 'Choose a workflow first', target: 'Pick a dataset first', prefs: 'Choose what to predict first', train: 'Pick at least one model' }[nx.getAttribute('data-next')]; toast(msg || 'Not yet', true); return; }
      var n = nx.getAttribute('data-next'); if (n === 'train') startTraining(); else go(n);
    });
  }
  function modal(html, fn) { var m = $('#modal'); m.innerHTML = html; $('#scrim').classList.add('is-on'); $$('[data-x]', m).forEach(function (b) { b.addEventListener('click', closeModal); }); fn && fn(m); }
  function closeModal() { $('#scrim').classList.remove('is-on'); }
  $('#scrim').addEventListener('click', function (e) { if (e.target === e.currentTarget) closeModal(); });
  document.addEventListener('click', function (e) {
    if (S.menu && !e.target.closest('.pick')) { S.menu = null; render(); }
    var n = $('#notes'); if (!n.hidden && !e.target.closest('#notes') && !e.target.closest('#bell')) n.hidden = true;
    var rt = e.target.closest('[data-rtoast]'); if (rt) toast(rt.getAttribute('data-rtoast'));
    var g = e.target.closest('[data-go]'); if (g) { if (g.getAttribute('data-go') === 'home') { S = fresh(); $('#bell-dot').hidden = true; go('task'); } }
    var j = e.target.closest('[data-jump]'); if (j) { S.task = 'tab'; S.data = 0; S.target = 'churned'; S.feats = COLS.filter(function (c) { return !c.id && !c.target; }).map(function (c) { return c.k; }); startTraining(); }
  });
  $('#bell').addEventListener('click', function () {
    var n = $('#notes'); n.hidden = !n.hidden; $('#bell-dot').hidden = true;
    n.innerHTML = '<h4>Notifications</h4>' + (S.notes.length ? S.notes.map(function (x) { var h = '<div class="nt' + (x.unread ? ' unread' : '') + '"><span class="nt__i">' + I.check + '</span><div><b>' + x.t + '</b><small>' + x.d + '</small><br><button data-gores>View results</button></div></div>'; x.unread = false; return h; }).join('') : '<div class="nt"><small>Nothing yet. We’ll let you know when training finishes.</small></div>');
    var gr = $('[data-gores]', n); if (gr) gr.addEventListener('click', function () { n.hidden = true; go('train'); });
  });
  document.addEventListener('keydown', function (e) { if (/INPUT|TEXTAREA/.test(e.target.tagName)) return; if (e.key === 'h' || e.key === 'H') $('#rec').classList.toggle('is-hidden'); });
  if (new URLSearchParams(location.search).has('clean')) $('#rec').classList.add('is-hidden');
  render();
})();
