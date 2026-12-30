/* Kepler pipeline builder prototype: projects → canvas → connect (typed) → configure → run → visualize → reuse. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var app = $('#app');
  var NW = 200, NH = 36; // block size, keep in step with .node in tight.css
  // Page zoom (browser zoom or a recording zoom): pointer and rect values are zoomed, CSS lengths are not.
  function PZ() { return parseFloat(getComputedStyle(document.documentElement).zoom) || 1; }

  var I = {
    chev: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
    back: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>',
    plus: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 12h14"/></svg>',
    more: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>',
    x: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    warn: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3 1.5 21h21L12 3zm1 14h-2v-2h2v2zm0-4h-2V9h2v4z"/></svg>',
    search: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    play: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4v16l13-8z"/></svg>',
    stop: '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="5" width="14" height="14" rx="1"/></svg>',
    save: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>',
    folder: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M3 5h7l2 2h9v12H3z"/></svg>',
    fit: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>',
    hist: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>'
  };
  var CAT_ICO = {
    data: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/></svg>',
    prep: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m8 7-5 5 5 5M16 7l5 5-5 5"/></svg>',
    trans: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 7h10v10H4zM14 10h6v7h-6"/><circle cx="9" cy="12" r="2"/></svg>',
    est: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="6" height="6"/><rect x="14" y="4" width="6" height="6"/><rect x="4" y="14" width="6" height="6"/><rect x="14" y="14" width="6" height="6"/></svg>',
    model: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><path d="M12 4v16M4 12h16M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>',
    code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 8 5 12l4 4M15 8l4 4-4 4M13 6l-2 12"/></svg>'
  };
  var CAT = {
    data: ['Data sources', 'var(--c-data)'], prep: ['Preprocessing', 'var(--c-prep)'], trans: ['Transformers', 'var(--c-trans)'],
    est: ['Estimators', 'var(--c-est)'], model: ['Models', 'var(--c-model)'], code: ['Custom code', 'var(--c-code)']
  };
  var TYPE = { df: 'dataframe', train: 'training set', test: 'test set', rows: 'rows to score', model: 'trained model', metrics: 'metrics', preds: 'predictions' };

  /* Block catalog: each block lists its inputs (top dots) and outputs (bottom dots). Types decide what can connect. */
  function fits(out, inp) { return out === inp || (inp === 'rows' && (out === 'df' || out === 'test')); }
  var CATALOG = [
    { k: 'csv', cat: 'data', name: 'Customer churn CSV', ins: [], outs: ['df'], props: [['Source', 'text', 'telco/customers_2019.csv', true], ['Delimiter', 'select', ',', false, [',', ';', 'tab']]], desc: 'Loads 7,043 customer rows with tenure, plan, charges and churn label.' },
    { k: 'pg', cat: 'data', name: 'Postgres: transactions', ins: [], outs: ['df'], props: [['Connection', 'select', 'prod-readonly', true, ['prod-readonly', 'staging']], ['Query', 'text', 'select * from transactions', true]], desc: 'Reads billing transactions from the warehouse.' },
    { k: 'dropna', cat: 'prep', name: 'Drop nulls', ins: ['df'], outs: ['df'], props: [['Columns', 'text', 'total_charges', false]], desc: 'Removes rows with missing values in the chosen columns.' },
    { k: 'fill', cat: 'prep', name: 'Fill missing values', ins: ['df'], outs: ['df'], props: [['Strategy', 'select', 'median', true, ['mean', 'median', 'zero']], ['Columns', 'text', 'total_charges', false]], desc: 'Replaces missing values instead of dropping rows.' },
    { k: 'norm', cat: 'prep', name: 'Normalize columns', ins: ['df'], outs: ['df'], props: [['Method', 'select', 'z-score', true, ['z-score', 'min-max']], ['Columns', 'text', 'tenure, monthly_charges', false]], desc: 'Scales numeric columns so no feature dominates.' },
    { k: 'split', cat: 'prep', name: 'Train / test split', ins: ['df'], outs: ['train', 'test'], props: [['Test size', 'number', '0.2', true], ['Random seed', 'number', '42', true], ['Stratify on', 'text', 'churned', false]], desc: 'Holds back data to validate the model honestly.' },
    { k: 'onehot', cat: 'trans', name: 'One-hot encode', ins: ['df'], outs: ['df'], props: [['Columns', 'text', 'plan, region', true]], desc: 'Turns categorical columns into numeric indicator columns.' },
    { k: 'pca', cat: 'trans', name: 'PCA', ins: ['df'], outs: ['df'], props: [['Components', 'number', '8', true]], desc: 'Reduces correlated features to a few components.' },
    { k: 'rf', cat: 'est', name: 'Random forest', ins: ['train'], outs: ['model'], props: [['Estimators', 'number', '200', true], ['Max depth', 'number', '', true], ['Class weight', 'select', 'balanced', false, ['none', 'balanced']]], desc: 'Ensemble of decision trees. Good first baseline.' },
    { k: 'xgb', cat: 'est', name: 'XGBoost', ins: ['train'], outs: ['model'], props: [['Learning rate', 'number', '0.005', true], ['Max depth', 'number', '6', true], ['Rounds', 'number', '1000', true]], desc: 'Gradient boosted trees. Usually the strongest on tabular data.' },
    { k: 'logreg', cat: 'est', name: 'Logistic regression', ins: ['train'], outs: ['model'], props: [['C', 'number', '1.0', true]], desc: 'Simple, explainable linear model.' },
    { k: 'eval', cat: 'model', name: 'Evaluate model', ins: ['model', 'test'], outs: ['metrics'], props: [['Metric', 'select', 'accuracy', true, ['accuracy', 'f1', 'roc_auc']]], desc: 'Scores the trained model on the held-out test set.' },
    { k: 'predict', cat: 'model', name: 'Predict', ins: ['model', 'rows'], outs: ['preds'], props: [['Threshold', 'number', '0.5', true]], desc: 'Scores new rows with the trained model.' },
    { k: 'py', cat: 'code', name: 'Custom Python', ins: ['df'], outs: ['df'], props: [['Code', 'textarea', "df['tenure_years'] = df['tenure'] / 12\nreturn df", true]], desc: 'Write your own transform. Save it as a block to reuse it.' }
  ];
  function spec(k, s) { return CATALOG.filter(function (c) { return c.k === k; })[0] || (s || S).custom.filter(function (c) { return c.k === k; })[0]; }

  /* ---------- State ---------- */
  var S, uid = 0;
  function id(p) { return (p || 'n') + (++uid); }
  function ago(m) { var d = new Date(Date.now() - m * 60000); return d.toLocaleDateString('en-CA') + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
  function fresh() {
    uid = 0;
    var clients = [
      { name: 'Telco Co.', open: true, projects: ['Churn prediction', 'Call volume forecast'] },
      { name: 'Northwind Retail', open: false, projects: ['Demand forecasting', 'Price elasticity'] },
      { name: 'Atlas Health', open: false, projects: ['Readmission risk'] },
      { name: 'Meridian Bank', open: false, projects: ['Fraud scoring'] }
    ];
    var s = { route: 'projects', clients: clients, project: 'Churn prediction', q: '', sort: ['mod', -1], custom: [], history: [], pipelines: [] };
    s.pipelines = [
      mkPipe(s, 'Churn baseline', 'Training', 'Random forest on 2019 customers', 'trained', 2880, true),
      mkPipe(s, 'Churn v2 – XGBoost', 'Training', 'Boosted trees with one-hot plans', 'failed', 1440, false),
      (function () { var p = mkPipe(s, 'Churn model lab', 'Training', '41 blocks: three sources, eight models compared', 'trained', 300, false); seedLab(p); return p; })(),
      mkPipe(s, 'Churn scoring', 'Inference', 'Weekly scoring of active customers', 'deployed', 600, false),
      mkPipe(s, 'Call volume weekly', 'Training', 'Forecast inbound calls', 'draft', 9000, false, 'Call volume forecast')
    ];
    s.history = [
      { pipe: 'Churn baseline', type: 'Training', n: 1, when: ago(2890), dur: '3m 41s', model: 'Random forest', metric: 'accuracy 0.874', status: 'Succeeded' },
      { pipe: 'Churn v2 – XGBoost', type: 'Training', n: 1, when: ago(1450), dur: '0m 12s', model: 'XGBoost', metric: '–', status: 'Failed' },
      { pipe: 'Churn scoring', type: 'Inference', n: 6, when: ago(610), dur: '0m 48s', model: 'Random forest', metric: '7,043 rows scored', status: 'Succeeded' }
    ];
    return s;
  }
  function mkPipe(s, name, type, desc, status, minsAgo, demo, project) {
    var p = { id: id('p'), name: name, type: type, desc: desc, status: status, mod: Date.now() - minsAgo * 60000, project: project || 'Churn prediction', nodes: [], edges: [], groups: [], runs: 0, trained: status === 'trained' || status === 'deployed', deployed: status === 'deployed', zoom: 1, pan: [40, 80], saved: true };
    if (demo) seedDemo(p);
    return p;
  }
  function addNode(p, k, x, y) { var sp = spec(k); var n = { id: id(), k: k, x: x, y: y, vals: {}, st: '' }; sp.props.forEach(function (pr) { n.vals[pr[0]] = pr[2]; }); p.nodes.push(n); return n; }
  function wire(p, a, b, out, inp) { p.edges.push({ id: id('e'), from: a.id, to: b.id, o: out || 0, i: inp || 0 }); }
  function seedDemo(p) {
    var a = addNode(p, 'csv', 0, 0), b = addNode(p, 'fill', 0, 64), c = addNode(p, 'onehot', 0, 128), d = addNode(p, 'split', 0, 192), e = addNode(p, 'rf', 0, 256), f = addNode(p, 'eval', 0, 320); p.autofit = true;
    e.vals['Max depth'] = '12';
    [[a, b], [b, c], [c, d], [d, e], [e, f], [d, f, 1, 1]].forEach(function (x) { wire(p, x[0], x[1], x[2], x[3]); });
  }
  /* A 40-block experiment: three data sources, shared prep, models compared side by side. Columns line up, one model per column. */
  function seedLab(p) {
    var T = function (k, label, vals, kids) { return { k: k, label: label, vals: vals || {}, kids: kids || [] }; };
    var ev = function (l) { return T('eval', 'Evaluate · ' + l); }, pr = function (l) { return T('predict', 'Predict · ' + l); };
    var trees = [
      T('csv', 'Customers 2019', {}, [T('fill', 0, {}, [T('onehot', 0, {}, [T('norm', 0, {}, [T('py', 'Tenure in years', {}, [
        T('split', 0, {}, [T('rf', 0, { 'Max depth': '12' }, [ev('RF'), pr('RF')])]),
        T('split', 0, { 'Test size': '0.25' }, [T('xgb', 0, {}, [ev('XGB'), pr('XGB')])]),
        T('split', 0, {}, [T('logreg', 0, {}, [ev('LogReg'), pr('LogReg')])]),
        T('pca', 0, {}, [T('split', 0, {}, [T('rf', 'RF on PCA', { 'Max depth': '8' }, [ev('RF PCA')]), T('xgb', 'XGB on PCA', {}, [ev('XGB PCA')])])])
      ])])])])]),
      T('pg', 'Transactions', {}, [T('dropna', 0, {}, [T('py', 'Monthly spend', { Code: "df['spend'] = df.groupby('customer_id')['amount'].transform('sum')\nreturn df" }, [T('norm', 0, {}, [T('onehot', 0, {}, [
        T('split', 0, {}, [T('xgb', 0, {}, [ev('XGB'), pr('XGB')]), T('rf', 0, { 'Max depth': '16' }, [ev('RF')])])
      ])])])])]),
      T('csv', 'Customers 2020', { Source: 'telco/customers_2020.csv' }, [T('dropna', 0, {}, [T('onehot', 0, {}, [T('split', 0, {}, [T('logreg', 0, { C: '0.5' }, [ev('LogReg'), pr('LogReg')])])])])])
    ];
    var COL = NW + 32, ROW = 59, FAN = 14, leafX = 0; // columns leave a lane on each side for wires that pass a block
    function place(t, y, parent, split) {
      var n = addNode(p, t.k, 0, y); if (t.label) n.label = t.label; Object.keys(t.vals).forEach(function (k) { n.vals[k] = t.vals[k]; });
      if (parent) wire(p, parent, n);
      if (t.k === 'split') split = n;
      var x, leaves = t.kids.length > 0 && t.kids.every(function (c) { return !c.kids.length; });
      if (leaves) { // outputs of one model stack in its column, so the canvas reads top to bottom
        x = leafX; leafX += COL;
        t.kids.forEach(function (c, i) { var m = addNode(p, c.k, x, y + (i + 1) * ROW); if (c.label) m.label = c.label; wire(p, n, m); wire(p, split, m, 1, 1); });
      } else { var dy = ROW + (t.kids.length > 1 ? FAN : 0), xs = t.kids.map(function (c) { return place(c, y + dy, n, split); }); if (xs.length) x = (xs[0] + xs[xs.length - 1]) / 2; else { x = leafX; leafX += COL; } }
      n.x = Math.round(x); return x;
    }
    var Y2 = ROW * 9.6 + FAN * 2;
    place(trees[0], 0); var wide = leafX; leafX = 0; place(trees[1], Y2); leafX += COL; place(trees[2], Y2);
    var off = Math.round((wide - leafX) / 2); p.nodes.forEach(function (n) { if (n.y >= Y2) n.x += off; });
    p.autofit = true;
  }
  S = fresh();
  function pipe() { return S.pipelines.filter(function (p) { return p.id === S.open; })[0]; }
  function node(p, k) { return p.nodes.filter(function (n) { return n.id === k; })[0]; }

  /* ---------- Shared UI ---------- */
  var toastT;
  function toast(msg, bad) { $('#toast-t').textContent = msg; $('#toast-i').innerHTML = bad ? I.warn : I.check; var t = $('#toast'); t.classList.toggle('is-bad', !!bad); t.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('is-on'); }, bad ? 4200 : 2800); }
  function closeMenus() { $$('.menu.is-open').forEach(function (m) { m.classList.remove('is-open'); }); }
  function openMenu(m, x, y) { closeMenus(); m.style.left = x + 'px'; m.style.top = y + 'px'; m.classList.add('is-open'); }
  document.addEventListener('pointerdown', function (e) { if (!e.target.closest('.menu') && !e.target.closest('[data-menu-btn]')) closeMenus(); });
  document.addEventListener('click', function (e) {
    var g = e.target.closest('[data-go]'); if (g) { go(g.getAttribute('data-go')); return; }
    var t = e.target.closest('[data-toast]'); if (t) toast(t.getAttribute('data-toast'));
    if (e.target.closest('[data-restart]')) restart();
    if (e.target.closest('[data-demo]')) { var d = S.pipelines.filter(function (p) { return p.name === 'Churn baseline'; })[0]; if (d) openPipe(d.id); }
    if (e.target.closest('[data-lab]')) { var d2 = S.pipelines.filter(function (p) { return p.name === 'Churn model lab'; })[0]; if (d2) openPipe(d2.id); }
  });
  function modal(html, cls, bind) { var m = $('#modal'); m.className = 'modal ' + (cls || ''); m.innerHTML = html; $('#scrim').classList.add('is-on'); if (bind) bind(m); }
  function closeModal() { $('#scrim').classList.remove('is-on'); }
  $('#scrim').addEventListener('pointerdown', function (e) { if (e.target === e.currentTarget) closeModal(); });
  function go(r) { S.route = r; render(); }
  function render() { closeMenus(); if (S.route === 'projects') renderProjects(); else renderBuilder(); }

  /* ===================== PROJECTS ===================== */
  function renderProjects() {
    var q = S.q.trim().toLowerCase();
    var list = S.pipelines.filter(function (p) { return p.project === S.project && (!q || (p.name + ' ' + p.desc).toLowerCase().indexOf(q) > -1); });
    var k = S.sort[0], dir = S.sort[1];
    list.sort(function (a, b) { var va = k === 'mod' ? a.mod : String(a[k]).toLowerCase(), vb = k === 'mod' ? b.mod : String(b[k]).toLowerCase(); return (va > vb ? 1 : va < vb ? -1 : 0) * dir; });
    var arrow = function (c) { return S.sort[0] === c ? (S.sort[1] > 0 ? ' ↑' : ' ↓') : ''; };
    app.innerHTML = '<aside class="plist"><h2>Client / Project list</h2>' + S.clients.map(function (c, i) {
      return '<div class="client"><button class="client__h" data-c="' + i + '" aria-expanded="' + c.open + '">' + esc(c.name) + (c.open ? I.minus : I.plus) + '</button>' + (c.open ? c.projects.map(function (pr) { return '<button class="proj' + (pr === S.project ? ' is-on' : '') + '" data-pr="' + esc(pr) + '">' + I.folder + esc(pr) + '</button>'; }).join('') : '') + '</div>';
    }).join('') + '</aside>' +
      '<section class="pmain"><div class="pmain__head"><h1>' + esc(S.project) + '</h1><button class="btn" id="new-pipe">' + I.plus + 'New pipeline</button></div>' +
      '<div class="ptable"><div class="ptools"><label class="search">' + I.search + '<input id="pq" placeholder="Search pipelines" value="' + esc(S.q) + '"></label><button class="btn btn--ghost" id="hist">Run history</button></div>' +
      '<table><thead><tr><th class="sort" data-s="name">Pipeline name' + arrow('name') + '</th><th class="sort" data-s="type">Type' + arrow('type') + '</th><th>Description</th><th class="sort" data-s="mod">Modified' + arrow('mod') + '</th><th class="sort" data-s="status">Status' + arrow('status') + '</th><th class="more"></th></tr></thead><tbody>' +
      (list.length ? list.map(function (p) {
        return '<tr class="is-link' + (p.fresh ? ' is-new' : '') + '" data-p="' + p.id + '"><td style="font-weight:500">' + esc(p.name) + '</td><td>' + typePill(p.type) + '</td><td style="color:var(--muted)">' + esc(p.desc || '–') + '</td><td>' + ago((Date.now() - p.mod) / 60000) + '</td><td>' + statusPill(p.status) + '</td><td class="more"><button class="ibtn" data-menu-btn data-pm="' + p.id + '" aria-label="Actions for ' + esc(p.name) + '">' + I.more + '</button></td></tr>';
      }).join('') : '<tr><td colspan="6"><div class="empty"><b>' + (q ? 'No pipelines match' : 'No pipelines yet') + '</b>' + (q ? 'Try another search.' : 'Start one to turn this project into reusable blocks.') + '</div></td></tr>') + '</tbody></table></div></section><div class="menu" id="pmenu"></div>';
    S.pipelines.forEach(function (p) { delete p.fresh; });
    $$('[data-c]').forEach(function (b) { b.addEventListener('click', function () { var c = S.clients[+b.getAttribute('data-c')]; c.open = !c.open; renderProjects(); }); });
    $$('[data-pr]').forEach(function (b) { b.addEventListener('click', function () { S.project = b.getAttribute('data-pr'); S.q = ''; renderProjects(); }); });
    var pq = $('#pq'); pq.addEventListener('input', function () { S.q = pq.value; renderProjects(); var n = $('#pq'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); });
    $$('th[data-s]').forEach(function (th) { th.addEventListener('click', function () { var c = th.getAttribute('data-s'); S.sort = [c, S.sort[0] === c ? -S.sort[1] : 1]; renderProjects(); }); });
    $('#new-pipe').addEventListener('click', newPipe);
    $('#hist').addEventListener('click', function () { historyModal(null); });
    $$('tr[data-p]').forEach(function (tr) { tr.addEventListener('click', function (e) { if (e.target.closest('.more')) return; openPipe(tr.getAttribute('data-p')); }); });
    $$('[data-pm]').forEach(function (b) { b.addEventListener('click', function (e) {
      var p = S.pipelines.filter(function (x) { return x.id === b.getAttribute('data-pm'); })[0], m = $('#pmenu'), r = b.getBoundingClientRect();
      m.innerHTML = '<button data-a="open">Open</button><button data-a="dup">Duplicate</button><button data-a="hist">Run history</button><hr><button class="danger" data-a="del">Delete</button>';
      openMenu(m, r.right / PZ() - 180, r.bottom / PZ() + 4);
      $$('[data-a]', m).forEach(function (a) { a.addEventListener('click', function () {
        closeMenus(); var act = a.getAttribute('data-a');
        if (act === 'open') openPipe(p.id);
        if (act === 'hist') historyModal(p.name);
        if (act === 'dup') { var c = JSON.parse(JSON.stringify(p)); c.id = id('p'); c.name = p.name + ' (copy)'; c.status = 'draft'; c.trained = false; c.deployed = false; c.mod = Date.now(); c.fresh = true; S.pipelines.push(c); renderProjects(); toast('Duplicated as “' + c.name + '”'); }
        if (act === 'del') confirmBox('Delete “' + p.name + '”?', 'Its blocks stay in the library. Run history is kept.', 'Delete', function () { S.pipelines = S.pipelines.filter(function (x) { return x !== p; }); renderProjects(); toast('Pipeline deleted'); });
      }); });
    }); });
  }
  function typePill(t) { return '<span class="pill ' + (t === 'Training' ? 'pill--train' : t === 'Inference' ? 'pill--inf' : 'pill--draft') + '">' + esc(t || 'No type') + '</span>'; }
  function statusPill(s) { var m = { trained: ['pill--ok', 'Trained'], deployed: ['pill--ok', 'Deployed'], failed: ['pill--bad', 'Failed'], draft: ['pill--draft', 'Draft'], requested: ['pill--train', 'Deployment requested'] }[s] || ['pill--draft', s]; return '<span class="pill ' + m[0] + '"><i></i>' + m[1] + '</span>'; }
  function newPipe() {
    modal('<div class="m-h">New pipeline<button class="ibtn" data-x aria-label="Close">' + I.x + '</button></div><div class="m-b"><label class="fld"><span>Pipeline name</span><input id="np-n" placeholder="e.g. Churn v3 – tuned forest"></label><label class="fld"><span>Description</span><input id="np-d" placeholder="What is this experiment for?"></label><div><div style="font-size:10px;color:var(--muted);margin-bottom:4px;font-weight:500">Pipeline type</div><div class="seg"><button aria-pressed="true" data-t="Training">Training</button><button aria-pressed="false" data-t="Inference">Inference</button></div></div></div><div class="m-f"><button class="btn btn--ghost" data-x>Cancel</button><button class="btn" id="np-go" disabled>Create pipeline</button></div>', '', function (m) {
      var type = 'Training', n = $('#np-n', m);
      setTimeout(function () { n.focus(); }, 60);
      $$('[data-x]', m).forEach(function (b) { b.addEventListener('click', closeModal); });
      $$('[data-t]', m).forEach(function (b) { b.addEventListener('click', function () { type = b.getAttribute('data-t'); $$('[data-t]', m).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); }); });
      n.addEventListener('input', function () { $('#np-go', m).disabled = !n.value.trim(); });
      var ok = function () { if (!n.value.trim()) return; var p = mkPipe(S, n.value.trim(), type, $('#np-d', m).value.trim(), 'draft', 0, false, S.project); p.saved = false; S.pipelines.push(p); closeModal(); openPipe(p.id); toast('Pipeline created. Drag blocks from the library to start.'); };
      n.addEventListener('keydown', function (e) { if (e.key === 'Enter') ok(); });
      $('#np-go', m).addEventListener('click', ok);
    });
  }
  function confirmBox(t, d, cta, fn) {
    modal('<div class="m-h">' + esc(t) + '</div><div class="m-b"><p>' + esc(d) + '</p></div><div class="m-f"><button class="btn btn--ghost" data-x>Cancel</button><button class="btn" style="background:var(--red)" data-ok>' + esc(cta) + '</button></div>', '', function (m) { $('[data-x]', m).addEventListener('click', closeModal); $('[data-ok]', m).addEventListener('click', function () { closeModal(); fn(); }); });
  }
  function historyModal(only) {
    var rows = S.history.filter(function (h) { return !only || h.pipe === only; });
    modal('<div class="m-h">Run history' + (only ? ' · ' + esc(only) : '') + '<button class="ibtn" data-x aria-label="Close">' + I.x + '</button></div><div class="m-b" style="padding:0"><table><thead><tr><th>Pipeline</th><th>Type</th><th>Run</th><th>Date</th><th>Duration</th><th>Model</th><th>Metrics</th><th>Status</th></tr></thead><tbody>' +
      (rows.length ? rows.map(function (h, i) { return '<tr' + (i === 0 && h.fresh ? ' class="is-new"' : '') + '><td style="font-weight:500">' + esc(h.pipe) + '</td><td>' + typePill(h.type) + '</td><td>#' + h.n + '</td><td>' + h.when + '</td><td>' + h.dur + '</td><td>' + esc(h.model) + '</td><td>' + esc(h.metric) + '</td><td>' + statusPill(h.status === 'Succeeded' ? 'trained' : 'failed').replace('Trained', 'Succeeded') + '</td></tr>'; }).join('') : '<tr><td colspan="8"><div class="empty"><b>No runs yet</b>Run the pipeline to start a history.</div></td></tr>') +
      '</tbody></table></div>', 'modal--wide', function (m) { m.style.height = 'auto'; $('[data-x]', m).addEventListener('click', closeModal); });
    S.history.forEach(function (h) { delete h.fresh; });
  }

  /* ===================== BUILDER ===================== */
  var ui = { tab: 'public', q: '', closed: {}, sel: [], running: false, banner: null };
  function openPipe(pid) { if (ui.running) stopRun(true); S.open = pid; S.route = 'builder'; ui.sel = []; ui.banner = null; ui.q = ''; render(); var p = pipe(); if (p && p.autofit) { p.autofit = false; fit(p); } }
  function dirty(p) { p.saved = false; var s = $('#save-state'); if (s) s.textContent = 'Unsaved changes'; }

  function renderBuilder() {
    var p = pipe(); if (!p) return go('projects');
    app.innerHTML = '<aside class="lib" id="lib"></aside><section class="stage"><div class="sbar"><div class="sbar__title">' + typePill(p.type) + '<span id="steplbl"></span></div><span id="save-state" style="color:var(--muted)">' + (p.saved ? 'All changes saved' : 'Unsaved changes') + '</span><button class="ibtn" data-menu-btn id="pmore" aria-label="Pipeline actions">' + I.more + '</button><button class="btn" id="run">' + I.play + (p.type === 'Inference' ? 'Run inference' : 'Run pipeline') + '</button></div>' +
      '<div class="canvas" id="canvas"><div class="world" id="world"><svg class="edges" id="edges" width="1" height="1"></svg><div id="groups"></div><div id="nodes"></div></div></div>' +
      '<div class="zoom"><button data-z="1" aria-label="Zoom in">' + I.plus + '</button><span id="zl"></span><button data-z="-1" aria-label="Zoom out">' + I.minus + '</button><button data-z="0" aria-label="Fit to screen">' + I.fit + '</button></div>' +
      '<div class="steps" id="steps"></div><div id="banner"></div><button class="btn save" id="save">' + I.save + 'Save</button></section><aside class="props" id="props"></aside><div class="menu" id="nmenu"></div><div class="menu" id="pmenu2"></div>';
    renderLib(); renderCanvas(); renderProps(); renderSteps(); renderBanner();
    $('#save').addEventListener('click', function () { savePipe(p); });
    $('#run').addEventListener('click', function () { if (ui.running) stopRun(); else run(p); });
    $('#pmore').addEventListener('click', function () {
      var m = $('#pmenu2'), r = this.getBoundingClientRect();
      m.innerHTML = '<button data-a="hist">Run history</button><button data-a="group"' + (ui.sel.length > 1 ? '' : ' disabled') + '>Group selected blocks</button><button data-a="type">Switch to ' + (p.type === 'Training' ? 'Inference' : 'Training') + '</button><button data-a="deploy"' + (p.trained && !p.deployed && p.status !== 'requested' ? '' : ' disabled') + '>Request deployment</button><hr><button data-a="back">Back to projects</button>';
      openMenu(m, r.right / PZ() - 200, r.bottom / PZ() + 4);
      $$('[data-a]', m).forEach(function (a) { a.addEventListener('click', function () {
        if (a.disabled) return; closeMenus(); var act = a.getAttribute('data-a');
        if (act === 'hist') historyModal(p.name);
        if (act === 'group') groupSel(p);
        if (act === 'type') { p.type = p.type === 'Training' ? 'Inference' : 'Training'; dirty(p); renderBuilder(); toast('Pipeline type set to ' + p.type); }
        if (act === 'deploy') deployModal(p);
        if (act === 'back') go('projects');
      }); });
    });
    $$('.zoom [data-z]').forEach(function (b) { b.addEventListener('click', function () { var z = +b.getAttribute('data-z'); if (!z) fit(p); else zoomAt(p, p.zoom * (z > 0 ? 1.2 : 1 / 1.2)); }); });
    bindCanvas(p);
  }

  /* Library */
  function renderLib() {
    var p = pipe(), q = ui.q.trim().toLowerCase();
    var items = (ui.tab === 'public' ? CATALOG : S.custom).filter(function (c) { return !q || (c.name + ' ' + CAT[c.cat][0]).toLowerCase().indexOf(q) > -1; });
    var groups = {}; items.forEach(function (c) { (groups[c.cat] = groups[c.cat] || []).push(c); });
    $('#lib').innerHTML = '<div class="lib__top"><button class="ibtn" data-go="projects" aria-label="Back to projects">' + I.back + '</button><span class="lib__name"><input id="pname" value="' + esc(p.name) + '" aria-label="Pipeline name"></span></div><h2>Block Library</h2>' +
      '<div class="ltabs" role="tablist"><button class="ltab" role="tab" data-tab="public" aria-selected="' + (ui.tab === 'public') + '">Public library</button><button class="ltab" role="tab" data-tab="project" aria-selected="' + (ui.tab === 'project') + '">Project library<span class="cnt">' + S.custom.length + '</span></button></div>' +
      '<label class="search">' + I.search + '<input id="lq" placeholder="Search blocks" value="' + esc(ui.q) + '"></label><div class="lib__list">' +
      (items.length ? Object.keys(CAT).filter(function (c) { return groups[c]; }).map(function (c) {
        var open = !ui.closed[c] || q;
        return '<div class="cat"><button class="cat__h" data-cat="' + c + '" aria-expanded="' + !!open + '">' + CAT[c][0] + I.chev + '</button>' + (open ? groups[c].map(function (b) { return '<div class="lb' + (b.fresh ? ' is-new' : '') + '" data-k="' + b.k + '" title="' + esc(b.desc) + '">' + ico(b.cat) + '<span class="lb__n">' + esc(b.name) + '</span><button class="lb__add" data-add="' + b.k + '" aria-label="Add ' + esc(b.name) + ' to canvas">' + I.plus + '</button></div>'; }).join('') : '') + '</div>';
      }).join('') : '<div class="empty" style="padding:30px 6px"><b>' + (ui.tab === 'project' && !q ? 'Nothing saved yet' : 'No blocks match') + '</b>' + (ui.tab === 'project' && !q ? 'Use “Save as block” on any configured block. It shows up here for every pipeline in the project.' : 'Try another search, or write it as Custom Python.') + '</div>') +
      '</div><div class="lib__hint">Drag a block onto the canvas, or press + to add it.</div>';
    S.custom.forEach(function (c) { delete c.fresh; });
    var pn = $('#pname'); pn.addEventListener('change', function () { var v = pn.value.trim(); if (!v) { pn.value = p.name; return; } p.name = v; dirty(p); toast('Renamed to “' + v + '”'); });
    pn.addEventListener('keydown', function (e) { if (e.key === 'Enter') pn.blur(); });
    $$('[data-tab]').forEach(function (b) { b.addEventListener('click', function () { ui.tab = b.getAttribute('data-tab'); renderLib(); }); });
    var lq = $('#lq'); lq.addEventListener('input', function () { ui.q = lq.value; renderLib(); var n = $('#lq'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); });
    $$('[data-cat]').forEach(function (b) { b.addEventListener('click', function () { var c = b.getAttribute('data-cat'); ui.closed[c] = !ui.closed[c]; renderLib(); }); });
    $$('[data-add]').forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); var pos = freeSpot(p); var n = addNode(p, b.getAttribute('data-add'), pos[0], pos[1]); n.fresh = true; afterAdd(p, n); }); });
    $$('.lb').forEach(function (el) { el.addEventListener('pointerdown', function (e) { if (e.target.closest('.lb__add') || e.button !== 0) return; dragFromLib(e, el.getAttribute('data-k')); }); });
  }
  function ico(cat) { return '<span class="ico" style="--ic:' + CAT[cat][1] + '">' + CAT_ICO[cat] + '</span>'; }
  function freeSpot(p) {
    if (!p.nodes.length) { var c = $('#canvas').getBoundingClientRect(), z = PZ(); return [Math.round((c.width / z / 2 - p.pan[0]) / p.zoom - NW / 2), Math.round((c.height / z / 3 - p.pan[1]) / p.zoom)]; }
    var c2 = $('#canvas').getBoundingClientRect(), z2 = PZ(), k = (ui.addN = (ui.addN || 0) + 1) % 6;
    return [Math.round(((c2.width / z2 / 2 - p.pan[0]) / p.zoom - NW / 2 + (k % 3) * 60 - 60) / 10) * 10, Math.round(((c2.height / z2 / 2 - p.pan[1]) / p.zoom - NH / 2 + Math.floor(k / 3) * 70 - 35) / 10) * 10];
  }
  function afterAdd(p, n) {
    dirty(p); ui.sel = [n.id]; p.trained = p.trained && false; renderCanvas(); renderProps(); renderSteps();
    if (p.nodes.length === 2 && !p.edges.length) toast('Drag from a block’s bottom dot to another block’s top dot to connect them.');
  }
  function dragFromLib(e, k) {
    var sp = spec(k), sx = e.clientX, sy = e.clientY, gh = null, moved = false, cv = $('#canvas');
    function mv(ev) {
      if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 5) return;
      if (!gh) { moved = true; gh = document.createElement('div'); gh.className = 'ghost'; gh.innerHTML = ico(sp.cat) + esc(sp.name); document.body.appendChild(gh); }
      gh.style.left = (ev.clientX / PZ()) + 'px'; gh.style.top = (ev.clientY / PZ()) + 'px';
      var r = cv.getBoundingClientRect(); cv.classList.toggle('is-over', ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom);
    }
    function up(ev) {
      document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up);
      cv.classList.remove('is-over'); if (gh) gh.remove(); if (!moved) return;
      var r = cv.getBoundingClientRect(), p = pipe();
      if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) return;
      var z = PZ(), x = ((ev.clientX - r.left) / z - p.pan[0]) / p.zoom - NW / 2, y = ((ev.clientY - r.top) / z - p.pan[1]) / p.zoom - NH / 2;
      var n = addNode(p, k, Math.round(x / 10) * 10, Math.round(y / 10) * 10); n.fresh = true; afterAdd(p, n);
    }
    document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up);
  }

  /* Canvas */
  function renderCanvas() {
    var p = pipe(), w = $('#world'); if (!w) return;
    w.style.transform = 'translate(' + p.pan[0] + 'px,' + p.pan[1] + 'px) scale(' + p.zoom + ')';
    $('#zl').textContent = Math.round(p.zoom * 100) + '%';
    $('#groups').innerHTML = p.groups.map(function (g) {
      var ns = g.nodes.map(function (k) { return node(p, k); }).filter(Boolean); if (!ns.length) return '';
      var x0 = Math.min.apply(null, ns.map(function (n) { return n.x; })) - 20, y0 = Math.min.apply(null, ns.map(function (n) { return n.y; })) - 44, x1 = Math.max.apply(null, ns.map(function (n) { return n.x + NW; })) + 20, y1 = Math.max.apply(null, ns.map(function (n) { return n.y + NH; })) + 20;
      return '<div class="cgroup" style="left:' + x0 + 'px;top:' + y0 + 'px;width:' + (x1 - x0) + 'px;height:' + (y1 - y0) + 'px"><div class="cgroup__h">' + ico('prep') + '<input data-g="' + g.id + '" value="' + esc(g.name) + '" aria-label="Group name"><button class="ibtn" data-ug="' + g.id + '" aria-label="Ungroup">' + I.x + '</button></div></div>';
    }).join('');
    $$('[data-g]').forEach(function (i) { i.addEventListener('change', function () { p.groups.filter(function (g) { return g.id === i.getAttribute('data-g'); })[0].name = i.value; dirty(p); }); i.addEventListener('pointerdown', function (e) { e.stopPropagation(); }); });
    $$('[data-ug]').forEach(function (b) { b.addEventListener('pointerdown', function (e) { e.stopPropagation(); }); b.addEventListener('click', function () { p.groups = p.groups.filter(function (g) { return g.id !== b.getAttribute('data-ug'); }); dirty(p); renderCanvas(); toast('Ungrouped'); }); });
    $('#nodes').innerHTML = p.nodes.map(function (n) {
      var sp = spec(n.k);
      var st = n.st === 'run' ? '<span class="spin"></span>' : n.st === 'ok' ? '<span style="color:var(--green)">' + I.check + '</span>' : n.st === 'err' ? '<span style="color:var(--red)">' + I.warn + '</span>' : '';
      return '<div class="node' + (ui.sel.indexOf(n.id) > -1 ? ' is-sel' : '') + (n.st === 'err' ? ' is-err' : '') + (n.fresh ? ' is-new' : '') + '" data-n="' + n.id + '" style="left:' + n.x + 'px;top:' + n.y + 'px" tabindex="0" aria-label="' + esc(sp.name) + ' block">' +
        dots(n, sp.ins, 'in') + ico(sp.cat) + '<span class="node__n">' + esc(n.label || sp.name) + '</span><span class="node__st">' + st + '</span><button class="ibtn" data-menu-btn data-nm="' + n.id + '" aria-label="Block actions">' + I.more + '</button>' +
        dots(n, sp.outs, 'out') + '</div>';
    }).join('');
    p.nodes.forEach(function (n) { delete n.fresh; });
    drawEdges(p);
    var empty = $('.canvas-empty'); if (empty) empty.remove();
    if (!p.nodes.length) { var e = document.createElement('div'); e.className = 'canvas-empty'; e.innerHTML = '<div><b>Start with a data source</b>Drag “Customer churn CSV” from the library onto the canvas.</div>'; $('#canvas').appendChild(e); }
  }
  /* Dots share the block's width evenly: one sits in the middle, two at the thirds. */
  function dots(n, types, side) { return types.map(function (ty, i) { return '<span class="port port--' + side + '" data-' + side + '="' + n.id + '" data-i="' + i + '" style="left:' + ((i + 1) / (types.length + 1) * 100).toFixed(2) + '%"><span class="port__type">' + TYPE[ty] + '</span></span>'; }).join(''); }
  function portPos(n, side, i) { var c = spec(n.k)[side === 'in' ? 'ins' : 'outs'].length; return [n.x + NW * ((i || 0) + 1) / (c + 1), side === 'in' ? n.y : n.y + NH]; }
  function poly(pts) { // right angles with a small radius
    pts = pts.filter(function (q, i) { return !i || Math.abs(q[0] - pts[i - 1][0]) + Math.abs(q[1] - pts[i - 1][1]) > .5; });
    var d = 'M' + pts[0].join(' ');
    for (var i = 1; i < pts.length - 1; i++) {
      var a = pts[i - 1], b = pts[i], c = pts[i + 1], l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]), q = Math.min(8, l1 / 2, l2 / 2);
      d += ' L' + (b[0] - (b[0] - a[0]) / l1 * q) + ' ' + (b[1] - (b[1] - a[1]) / l1 * q) + ' Q' + b.join(' ') + ' ' + (b[0] + (c[0] - b[0]) / l2 * q) + ' ' + (b[1] + (c[1] - b[1]) / l2 * q);
    }
    return d + ' L' + pts[pts.length - 1].join(' ');
  }
  function curve(a, b) { // a wire that has to travel back up keeps the free curve
    var dy = b[1] - a[1];
    if (dy < 14) { var k = Math.max(40, Math.abs(dy) / 2); return 'M' + a[0] + ' ' + a[1] + ' C' + a[0] + ' ' + (a[1] + k) + ', ' + b[0] + ' ' + (b[1] - k) + ', ' + b[0] + ' ' + b[1]; }
    return poly([a, [a[0], a[1] + dy / 2], [b[0], a[1] + dy / 2], b]);
  }
  /* Wires go around blocks, never behind them: first dots pass on the left, second dots on the right. */
  function route(p, e, a, b) {
    var s = portPos(a, 'out', e.o), t = portPos(b, 'in', e.i), dy = t[1] - s[1]; if (dy < 14) return curve(s, t);
    var gap = dy, hit = [];
    p.nodes.forEach(function (n) {
      if (n === a) return; var g = n.y - s[1]; if (g > 6 && g < gap) gap = g;
      if (n !== b && n.y > s[1] && n.y + NH < t[1] && t[0] > n.x - 6 && t[0] < n.x + NW + 6) hit.push(n);
    });
    var two = spec(a.k).outs.length > 1, y1 = s[1] + Math.min(24, gap / 2) + (two && gap > 30 ? (e.o ? -4 : 4) : 0);
    if (!hit.length) return poly([s, [s[0], y1], [t[0], y1], t]);
    var right = e.i > 0 || e.o > 0, xs = hit.map(function (n) { return n.x; }), lane = right ? Math.max.apply(null, xs) + NW + 11 : Math.min.apply(null, xs) - 11, y2 = t[1] - 11.5;
    return poly([s, [s[0], y1], [lane, y1], [lane, y2], [t[0], y2], t]);
  }
  function drawEdges(p, temp) {
    var svg = $('#edges'); if (!svg) return;
    svg.innerHTML = p.edges.map(function (e) { var a = node(p, e.from), b = node(p, e.to); if (!a || !b) return ''; return '<path class="' + (ui.running && a.st === 'ok' && b.st === 'run' ? 'is-run' : (ui.sel.indexOf(a.id) > -1 || ui.sel.indexOf(b.id) > -1) ? 'is-ok' : '') + '" d="' + route(p, e, a, b) + '"/>'; }).join('') + (temp || '');
  }
  function select(ids) { ui.sel = ids; $$('.node').forEach(function (el) { el.classList.toggle('is-sel', ids.indexOf(el.getAttribute('data-n')) > -1); }); drawEdges(pipe()); renderProps(); }
  function bindCanvas(p) {
    var cv = $('#canvas');
    cv.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      var out = e.target.closest('[data-out]'); if (out) { e.preventDefault(); return link(e, out.getAttribute('data-out'), +out.getAttribute('data-i')); }
      var nm = e.target.closest('[data-nm]'); if (nm) return;
      var el = e.target.closest('.node');
      if (el) { e.preventDefault(); return moveNode(e, el.getAttribute('data-n')); }
      if (e.target.closest('.cgroup__h')) return;
      // pan
      var sx = e.clientX, sy = e.clientY, p0 = p.pan.slice(), moved = false;
      function mv(ev) { if (Math.hypot(ev.clientX - sx, ev.clientY - sy) > 3) moved = true; var z = PZ(); p.pan = [p0[0] + (ev.clientX - sx) / z, p0[1] + (ev.clientY - sy) / z]; $('#world').style.transform = 'translate(' + p.pan[0] + 'px,' + p.pan[1] + 'px) scale(' + p.zoom + ')'; cv.style.cursor = 'grabbing'; }
      function up() { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); cv.style.cursor = ''; if (!moved) select([]); }
      document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up);
    });
    cv.addEventListener('click', function (e) { var b = e.target.closest('[data-nm]'); if (b) nodeMenu(p, b.getAttribute('data-nm'), b); });
    cv.addEventListener('dblclick', function (e) { var el = e.target.closest('.node'); if (el) { select([el.getAttribute('data-n')]); var f = $('#props input, #props select, #props textarea'); if (f) f.focus(); } });
    cv.addEventListener('wheel', function (e) { e.preventDefault(); if (e.ctrlKey || e.metaKey) { var r = cv.getBoundingClientRect(), z = PZ(); zoomAt(p, p.zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08), (e.clientX - r.left) / z, (e.clientY - r.top) / z); } else { p.pan = [p.pan[0] - e.deltaX, p.pan[1] - e.deltaY]; renderCanvas(); } }, { passive: false });
  }
  function zoomAt(p, z, cx, cy) {
    var r = $('#canvas').getBoundingClientRect(); z = Math.min(2, Math.max(.4, z));
    if (cx == null) { cx = r.width / PZ() / 2; cy = r.height / PZ() / 2; }
    var wx = (cx - p.pan[0]) / p.zoom, wy = (cy - p.pan[1]) / p.zoom; p.zoom = z; p.pan = [cx - wx * z, cy - wy * z]; renderCanvas();
  }
  function fit(p) {
    if (!p.nodes.length) { p.zoom = 1; p.pan = [40, 80]; renderCanvas(); return; }
    var r0 = $('#canvas').getBoundingClientRect(), r = { width: r0.width / PZ(), height: r0.height / PZ() }, x0 = Math.min.apply(null, p.nodes.map(function (n) { return n.x; })), y0 = Math.min.apply(null, p.nodes.map(function (n) { return n.y; })), x1 = Math.max.apply(null, p.nodes.map(function (n) { return n.x + NW; })), y1 = Math.max.apply(null, p.nodes.map(function (n) { return n.y + NH; }));
    var T = 60, B = 58, X = 28, w = r.width - X * 2, h = r.height - T - B; // room for the toolbar and the step bar
    var z = Math.min(1, Math.max(.3, Math.min(w / (x1 - x0), h / (y1 - y0)))); p.zoom = z; p.pan = [X + (w - (x1 - x0) * z) / 2 - x0 * z, T + (h - (y1 - y0) * z) / 2 - y0 * z]; renderCanvas();
  }
  function moveNode(e, nid) {
    var p = pipe(), n = node(p, nid), sx = e.clientX, sy = e.clientY, x0 = n.x, y0 = n.y, moved = false, el = $('.node[data-n="' + nid + '"]');
    var multi = e.shiftKey;
    function mv(ev) {
      if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 4) return; moved = true; el.classList.add('is-drag');
      var z = PZ(); n.x = Math.round((x0 + (ev.clientX - sx) / z / p.zoom) / 10) * 10; n.y = Math.round((y0 + (ev.clientY - sy) / z / p.zoom) / 10) * 10;
      el.style.left = n.x + 'px'; el.style.top = n.y + 'px'; drawEdges(p);
    }
    function up() {
      document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); el.classList.remove('is-drag');
      if (moved) { dirty(p); renderCanvas(); return; }
      if (multi) { var s = ui.sel.slice(); var i = s.indexOf(nid); if (i > -1) s.splice(i, 1); else s.push(nid); select(s); } else select([nid]);
    }
    document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up);
  }

  /* Typed connections, dragged port to port like Figma: compatible inputs light up blue, the rest go red; a bad drop says why. */
  function link(e, fromId, oi) {
    var p = pipe(), a = node(p, fromId), sa = spec(a.k), ot = sa.outs[oi], cv = $('#canvas'), r = cv.getBoundingClientRect();
    cv.classList.add('is-linking'); var src = e.target.closest('[data-out]'); src.classList.add('is-from');
    $$('[data-in]').forEach(function (pt) {
      var b = node(p, pt.getAttribute('data-in')); if (b === a) { pt.classList.add('is-dim'); return; }
      pt.classList.add(fits(ot, spec(b.k).ins[+pt.getAttribute('data-i')]) ? 'is-ok' : 'is-bad');
    });
    var start = portPos(a, 'out', oi);
    function mv(ev) {
      var z = PZ(), w = [((ev.clientX - r.left) / z - p.pan[0]) / p.zoom, ((ev.clientY - r.top) / z - p.pan[1]) / p.zoom];
      var over = document.elementFromPoint(ev.clientX, ev.clientY), inPt = over && over.closest && over.closest('[data-in]');
      var cls = inPt ? (inPt.classList.contains('is-ok') ? 'is-live' : 'is-bad') : 'is-live';
      drawEdges(p, '<path class="' + cls + '" d="' + curve(start, w) + '"/>');
    }
    function up(ev) {
      document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); cv.classList.remove('is-linking'); src.classList.remove('is-from');
      $$('[data-in]').forEach(function (pt) { pt.classList.remove('is-ok', 'is-bad', 'is-dim'); });
      var over = document.elementFromPoint(ev.clientX, ev.clientY), inPt = over && over.closest && over.closest('[data-in]');
      if (!inPt) { var nd = over && over.closest && over.closest('.node'); if (nd) { // dropped on the block itself: take the first dot that fits, a free one if there is one
        var nk = nd.getAttribute('data-n'), pts = $$('[data-in="' + nk + '"]'), can = pts.filter(function (x) { return fits(ot, spec(node(p, nk).k).ins[+x.getAttribute('data-i')]); });
        inPt = can.filter(function (x) { return !p.edges.some(function (y) { return y.to === nk && y.i === +x.getAttribute('data-i'); }); })[0] || can[0] || pts[0];
      } }
      drawEdges(p); if (!inPt) return;
      var b = node(p, inPt.getAttribute('data-in')), sb = spec(b.k), ii = +inPt.getAttribute('data-i'), it = sb.ins[ii];
      if (b === a) return;
      if (!fits(ot, it)) {
        var el = $('.node[data-n="' + b.id + '"]'); el.classList.remove('is-shake'); void el.offsetWidth; el.classList.add('is-shake');
        toast('Can’t connect: “' + sb.name + '” needs a ' + TYPE[it] + ' there, and this dot gives a ' + TYPE[ot] + '.' + hint(ot, it), true);
        return;
      }
      if (reaches(p, b.id, a.id)) { toast('That would create a loop. Data can’t flow back into a block it came from.', true); return; }
      p.edges = p.edges.filter(function (x) { return x.to !== b.id || x.i !== ii; });
      wire(p, a, b, oi, ii); clearStatus(p); dirty(p); renderCanvas(); renderProps();
      toast('Connected “' + sa.name + '” → “' + sb.name + '”' + (sa.outs.length + sb.ins.length > 2 ? ' (' + TYPE[ot] + ')' : ''));
    }
    document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up);
  }
  function hint(out, inp) { if (out === 'df' && (inp === 'train' || inp === 'test')) return ' Add a Train / test split between them.'; if (out === 'test' && inp === 'train') return ' Use the split’s other dot.'; if (out === 'train' && inp === 'test') return ' Score on data the model hasn’t seen: use the split’s other dot.'; if ((out === 'train' || out === 'test') && inp === 'df') return ' Prep the data before the split.'; if (inp === 'model') return ' Connect an estimator first.'; return ''; }
  function reaches(p, from, target) { var seen = {}, st = [from]; while (st.length) { var c = st.pop(); if (c === target) return true; if (seen[c]) continue; seen[c] = 1; p.edges.forEach(function (e) { if (e.from === c) st.push(e.to); }); } return false; }
  function clearStatus(p) { p.nodes.forEach(function (n) { n.st = ''; }); ui.banner = null; renderBanner(); }

  function nodeMenu(p, nid, btn) {
    var n = node(p, nid), sp = spec(n.k), m = $('#nmenu'), r = btn.getBoundingClientRect();
    select([nid]);
    m.innerHTML = '<button data-a="viz"' + (sp.outs[0] === 'df' ? '' : ' disabled') + '>' + I.hist + 'Visualize output</button><button data-a="dup">Duplicate</button><button data-a="saveblk">Save as block</button><button data-a="rename">Rename</button><hr><button class="danger" data-a="del">Delete</button>';
    openMenu(m, r.right / PZ() - 180, r.bottom / PZ() + 4);
    $$('[data-a]', m).forEach(function (a) { a.addEventListener('click', function () {
      if (a.disabled) return; closeMenus(); var act = a.getAttribute('data-a');
      if (act === 'viz') vizModal(p, n);
      if (act === 'dup') { var c = addNode(p, n.k, n.x + 30, n.y + 70); c.vals = JSON.parse(JSON.stringify(n.vals)); c.label = n.label; c.fresh = true; dirty(p); ui.sel = [c.id]; renderCanvas(); renderProps(); toast('Block duplicated'); }
      if (act === 'saveblk') saveAsBlock(p, n);
      if (act === 'rename') { var v = prompt('Block name', n.label || sp.name); if (v && v.trim()) { n.label = v.trim(); dirty(p); renderCanvas(); } }
      if (act === 'del') delNodes(p, [nid]);
    }); });
  }
  function delNodes(p, ids) {
    if (!ids.length) return;
    p.nodes = p.nodes.filter(function (n) { return ids.indexOf(n.id) < 0; });
    p.edges = p.edges.filter(function (e) { return ids.indexOf(e.from) < 0 && ids.indexOf(e.to) < 0; });
    p.groups.forEach(function (g) { g.nodes = g.nodes.filter(function (k) { return ids.indexOf(k) < 0; }); });
    ui.sel = []; clearStatus(p); dirty(p); renderCanvas(); renderProps(); toast(ids.length > 1 ? ids.length + ' blocks deleted' : 'Block deleted');
  }
  function groupSel(p) {
    if (ui.sel.length < 2) { toast('Shift-click two or more blocks to group them', true); return; }
    var g = { id: id('g'), name: 'Preprocessing group', nodes: ui.sel.slice() };
    p.groups = p.groups.filter(function (x) { x.nodes = x.nodes.filter(function (k) { return g.nodes.indexOf(k) < 0; }); return x.nodes.length; });
    p.groups.push(g); dirty(p); renderCanvas(); toast('Grouped ' + g.nodes.length + ' blocks. Click the name to rename it.');
  }
  function saveAsBlock(p, n) {
    var sp = spec(n.k);
    modal('<div class="m-h">Save as block<button class="ibtn" data-x aria-label="Close">' + I.x + '</button></div><div class="m-b"><p>Saved blocks keep their settings and show up in the Project library for every pipeline in ' + esc(p.project) + '.</p><label class="fld"><span>Block name</span><input id="sb-n" value="' + esc((n.label || sp.name) + ' (' + p.project.split(' ')[0].toLowerCase() + ')') + '"></label><div class="props__meta"><span>Based on</span><b>' + esc(sp.name) + '</b><span>Settings</span><b>' + Object.keys(n.vals).map(function (k) { return esc(k) + ': ' + esc(String(n.vals[k]).split('\n')[0] || '–'); }).join(' · ') + '</b></div></div><div class="m-f"><button class="btn btn--ghost" data-x>Cancel</button><button class="btn" id="sb-go">Save block</button></div>', '', function (m) {
      var i = $('#sb-n', m); setTimeout(function () { i.focus(); i.select(); }, 60);
      $$('[data-x]', m).forEach(function (b) { b.addEventListener('click', closeModal); });
      var ok = function () {
        var name = i.value.trim(); if (!name) return;
        var c = { k: id('c'), cat: sp.cat, name: name, ins: sp.ins, outs: sp.outs, desc: 'Saved from ' + p.name + '. ' + sp.desc, fresh: true, props: sp.props.map(function (pr) { var x = pr.slice(); x[2] = n.vals[pr[0]]; return x; }) };
        S.custom.push(c); ui.tab = 'project'; closeModal(); renderLib(); toast('“' + name + '” saved to the Project library');
      };
      i.addEventListener('keydown', function (e) { if (e.key === 'Enter') ok(); });
      $('#sb-go', m).addEventListener('click', ok);
    });
  }

  /* Properties */
  function renderProps() {
    var p = pipe(), el = $('#props'); if (!el) return;
    if (ui.sel.length !== 1) {
      var nIn = p.nodes.length, nE = p.edges.length;
      el.innerHTML = '<h2>Properties</h2>' + (ui.sel.length > 1 ? '<div class="props__empty"><b>' + ui.sel.length + ' blocks selected</b>Group them to keep related steps together.<div style="margin-top:12px"><button class="btn" id="grp">Group selected</button></div></div>'
        : '<div class="props__h">' + esc(p.name) + '</div><div class="props__body"><div class="props__meta"><span>Type</span><b>' + esc(p.type) + '</b><span>Blocks</span><b>' + nIn + '</b><span>Connections</span><b>' + nE + '</b><span>Runs</span><b>' + S.history.filter(function (h) { return h.pipe === p.name; }).length + '</b></div><label class="fld"><span>Description</span><textarea id="pdesc" placeholder="What is this experiment for?">' + esc(p.desc || '') + '</textarea></label>' +
          '<div class="props__empty" style="padding:8px 0"><b>Tips</b><ul><li>Drag from a bottom dot to another block’s top dot.</li><li>Top dots are inputs, bottom dots are outputs. Some blocks have two.</li><li>Blue dots accept the connection. Red ones would break the run.</li><li>Place blocks anywhere. Click one to edit its inputs here.</li><li>Shift-click to select several blocks, then group them.</li><li>Delete removes the selected block.</li></ul></div></div>');
      var g = $('#grp'); if (g) g.addEventListener('click', function () { groupSel(p); });
      var d = $('#pdesc'); if (d) d.addEventListener('input', function () { p.desc = d.value; dirty(p); });
      return;
    }
    var n = node(p, ui.sel[0]); if (!n) return;
    var sp = spec(n.k);
    var ins = sp.ins.map(function (ty, i) { var up = p.edges.filter(function (e) { return e.to === n.id && e.i === i; })[0], src = up && node(p, up.from); return TYPE[ty] + (src ? ' · from ' + esc(src.label || spec(src.k).name) : ' · <span style="color:var(--red)">not connected</span>'); });
    var meta = function (one, many, list) { return list.length ? list.map(function (x, i) { return '<span>' + (i ? '' : list.length > 1 ? many : one) + '</span><b>' + x + '</b>'; }).join('') : '<span>' + one + '</span><b>none</b>'; };
    el.innerHTML = '<h2>Properties</h2><div class="props__h">' + ico(sp.cat) + esc(n.label || sp.name) + '</div><div class="props__body"><p style="color:var(--muted);margin-bottom:6px">' + esc(sp.desc) + '</p>' +
      '<div class="props__meta">' + meta('Input', 'Inputs', ins) + meta('Output', 'Outputs', sp.outs.map(function (ty) { return TYPE[ty]; })) + '</div>' +
      sp.props.map(function (pr, i) {
        var v = n.vals[pr[0]] == null ? '' : n.vals[pr[0]], req = pr[3], bad = req && n.st === 'err' && !String(v).trim();
        var input = pr[1] === 'select' ? '<select data-pi="' + i + '">' + pr[4].map(function (o) { return '<option' + (o === v ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>'
          : pr[1] === 'textarea' ? '<textarea data-pi="' + i + '" spellcheck="false" style="font-family:ui-monospace,Menlo,monospace;font-size:11.5px;min-height:110px">' + esc(v) + '</textarea>'
          : '<input data-pi="' + i + '" ' + (pr[1] === 'number' ? 'inputmode="decimal"' : '') + ' value="' + esc(v) + '" placeholder="' + (req ? 'Required' : 'Optional') + '">';
        return '<label class="fld' + (bad ? ' is-bad' : '') + '"><span>' + esc(pr[0]) + (req ? ' *' : '') + '</span>' + input + '</label>';
      }).join('') +
      (sp.outs[0] === 'df' ? '<button class="link" id="vizbtn" style="margin-top:6px">' + I.hist + ' Visualize dataset</button>' : '') +
      '<div style="display:flex;gap:8px;margin-top:10px"><button class="btn btn--ghost" id="sblk">Save as block</button><button class="btn btn--ghost" id="dblk" style="color:var(--red)">Delete</button></div></div>';
    $$('[data-pi]', el).forEach(function (f) { f.addEventListener('input', function () { var pr = sp.props[+f.getAttribute('data-pi')]; n.vals[pr[0]] = f.value; if (n.st) { n.st = ''; renderCanvas(); } f.closest('.fld').classList.remove('is-bad'); dirty(p); }); f.addEventListener('change', function () { dirty(p); }); });
    var vb = $('#vizbtn', el); if (vb) vb.addEventListener('click', function () { vizModal(p, n); });
    $('#sblk', el).addEventListener('click', function () { saveAsBlock(p, n); });
    $('#dblk', el).addEventListener('click', function () { delNodes(p, [n.id]); });
  }

  /* Steps, banner, save */
  function renderSteps() {
    var p = pipe(), s = $('#steps'); if (!s) return;
    var t = p.type === 'Training';
    s.innerHTML = '<span class="' + (t ? (p.trained ? 'is-done' : 'is-on') : 'is-done') + '" style="display:flex;align-items:center;gap:8px"><i>' + (p.trained || !t ? I.check : '01') + '</i>Training</span><hr><span class="' + (!t ? 'is-on' : '') + '" style="display:flex;align-items:center;gap:8px"><i>02</i>Predict</span>';
  }
  function renderBanner() {
    var b = $('#banner'); if (!b) return; var x = ui.banner;
    if (!x) { b.innerHTML = ''; return; }
    b.innerHTML = '<div class="banner banner--' + x.kind + '">' + (x.kind === 'ok' ? I.check : x.kind === 'bad' ? I.warn : '<span class="spin" style="width:13px;height:13px;border:2px solid rgba(255,255,255,.25);border-top-color:var(--green);border-radius:99px;animation:spin .7s linear infinite"></span>') + '<span>' + x.text + '</span>' + (x.kind === 'run' ? '<span class="bar"><i style="width:' + x.pct + '%"></i></span>' : '') + (x.action ? '<button id="bact">' + x.action + '</button>' : '') + '</div>';
    var a = $('#bact'); if (a) a.addEventListener('click', x.fn);
  }
  function savePipe(p) {
    var s = $('#save-state'); s.textContent = 'Saving…'; $('#save').disabled = true;
    setTimeout(function () { p.saved = true; p.mod = Date.now(); s.textContent = 'All changes saved'; $('#save').disabled = false; toast('Pipeline saved'); }, 700);
  }

  /* Run: validate, then execute in order with live status on every block. */
  var runT = [];
  function run(p) {
    closeMenus(); clearStatus(p);
    if (!p.nodes.length) { toast('Add blocks before running', true); return; }
    var problems = [];
    p.nodes.forEach(function (n) {
      var sp = spec(n.k);
      sp.ins.some(function (ty, i) { if (p.edges.some(function (e) { return e.to === n.id && e.i === i; })) return false; problems.push([n, '“' + (n.label || sp.name) + '” is missing its ' + TYPE[ty] + '. Connect one to its ' + (sp.ins.length > 1 ? (i ? 'right' : 'left') + ' ' : '') + 'top dot.']); return true; });
      sp.props.forEach(function (pr) { if (pr[3] && !String(n.vals[pr[0]] == null ? '' : n.vals[pr[0]]).trim() && !problems.some(function (x) { return x[0] === n; })) problems.push([n, '“' + (n.label || sp.name) + '” is missing “' + pr[0] + '”.']); });
    });
    if (p.type === 'Training' && !p.nodes.some(function (n) { return spec(n.k).cat === 'est'; })) problems.push([null, 'A training pipeline needs an estimator, like Random forest or XGBoost.']);
    if (p.type === 'Inference' && !p.trained) problems.push([null, 'Run this pipeline as Training first. Inference needs a trained model.']);
    if (problems.length) {
      problems.forEach(function (x) { if (x[0]) x[0].st = 'err'; });
      var first = problems[0];
      ui.banner = { kind: 'bad', text: first[1] + (problems.length > 1 ? ' (+' + (problems.length - 1) + ' more)' : ''), action: first[0] ? 'Show me' : null, fn: function () { select([first[0].id]); var f = $('#props .fld.is-bad input, #props .fld.is-bad select'); if (f) f.focus(); } };
      renderCanvas(); renderBanner(); if (first[0]) { select([first[0].id]); } return;
    }
    // topological order
    var order = [], indeg = {}; p.nodes.forEach(function (n) { indeg[n.id] = 0; }); p.edges.forEach(function (e) { indeg[e.to]++; });
    var q = p.nodes.filter(function (n) { return !indeg[n.id]; }).sort(function (a, b) { return a.y - b.y; });
    while (q.length) { var c = q.shift(); order.push(c); p.edges.filter(function (e) { return e.from === c.id; }).forEach(function (e) { if (!--indeg[e.to]) q.push(node(p, e.to)); }); }
    ui.running = true; $('#run').innerHTML = I.stop + 'Stop'; var t0 = Date.now();
    ui.banner = { kind: 'run', text: 'Running ' + order.length + ' blocks…', pct: 0 }; renderBanner();
    var lvl = {}; order.forEach(function (n) { lvl[n.id] = lvl[n.id] || 0; p.edges.filter(function (e) { return e.from === n.id; }).forEach(function (e) { lvl[e.to] = Math.max(lvl[e.to] || 0, lvl[n.id] + 1); }); });
    var depth = Math.max.apply(null, order.map(function (n) { return lvl[n.id]; })) + 1, done = 0;
    order.forEach(function (n) {
      var t = lvl[n.id] * 650;
      runT.push(setTimeout(function () { if (!ui.banner || pipe() !== p) return; n.st = 'run'; renderCanvas(); ui.banner.pct = Math.round(done / order.length * 100); ui.banner.text = (n.label || spec(n.k).name) + '…'; renderBanner(); }, t));
      runT.push(setTimeout(function () { n.st = 'ok'; done++; renderCanvas(); }, t + 560));
    });
    runT.push(setTimeout(function () {
      ui.running = false; $('#run').innerHTML = I.play + (p.type === 'Inference' ? 'Run inference' : 'Run pipeline');
      var est = p.nodes.filter(function (n) { return spec(n.k).cat === 'est'; })[0], acc = (0.86 + Math.random() * 0.06).toFixed(3);
      var evalN = p.nodes.filter(function (n) { return n.k === 'eval'; })[0], metric = evalN ? (evalN.vals.Metric || 'accuracy') + ' ' + acc : 'accuracy ' + acc;
      var secs = Math.round((Date.now() - t0) / 1000 * 18), dur = Math.floor(secs / 60) + 'm ' + String(secs % 60).padStart(2, '0') + 's';
      p.runs++; if (p.type === 'Training') { p.trained = true; p.status = p.status === 'deployed' ? 'deployed' : 'trained'; }
      S.history.unshift({ pipe: p.name, type: p.type, n: S.history.filter(function (h) { return h.pipe === p.name; }).length + 1, when: ago(0), dur: dur, model: est ? spec(est.k).name : 'Random forest', metric: p.type === 'Inference' ? '7,043 rows scored' : metric, status: 'Succeeded', fresh: true });
      ui.banner = p.type === 'Training' ? { kind: 'ok', text: 'Trained in ' + dur + ' · ' + metric, action: 'Request deployment', fn: function () { deployModal(p); } } : { kind: 'ok', text: 'Scored 7,043 rows in ' + dur + '.', action: 'Run history', fn: function () { historyModal(p.name); } };
      renderBanner(); renderSteps(); dirty(p);
    }, depth * 650 + 200));
  }
  function stopRun() { runT.forEach(clearTimeout); runT = []; ui.running = false; var p = pipe(); p.nodes.forEach(function (n) { if (n.st === 'run') n.st = ''; }); $('#run').innerHTML = I.play + 'Run pipeline'; ui.banner = { kind: 'bad', text: 'Run stopped. Nothing was saved.' }; renderCanvas(); renderBanner(); }
  function deployModal(p) {
    modal('<div class="m-h">Request deployment<button class="ibtn" data-x aria-label="Close">' + I.x + '</button></div><div class="m-b"><p>Engineering gets the trained model, its pipeline and the last run’s metrics.</p><label class="fld"><span>Environment</span><select id="dp-env"><option>Staging</option><option>Production</option></select></label><label class="fld"><span>Note for engineering</span><textarea id="dp-note" placeholder="Anything they should know?"></textarea></label></div><div class="m-f"><button class="btn btn--ghost" data-x>Cancel</button><button class="btn btn--green" id="dp-go">Send request</button></div>', '', function (m) {
      $$('[data-x]', m).forEach(function (b) { b.addEventListener('click', closeModal); });
      $('#dp-go', m).addEventListener('click', function () { p.status = 'requested'; closeModal(); ui.banner = { kind: 'ok', text: 'Deployment to ' + $('#dp-env', m).value + ' requested. Engineering has been notified.' }; renderBanner(); toast('Deployment requested'); });
    });
  }

  /* Visualize a block's output: column histograms; nulls disappear once a cleaning block runs upstream. */
  var COLS = ['customer_id', 'tenure', 'plan', 'region', 'monthly_charges', 'total_charges', 'support_calls', 'churned'];
  var PLANS = ['basic', 'plus', 'premium'], REG = ['east', 'west', 'north', 'south'];
  function rows(n, up) { // same customers before and after: fill puts the median in, drop removes the row
    var out = [], seed = 7;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    for (var i = 0; i < n; i++) {
      var t = Math.floor(rnd() * 72) + 1, m = +(20 + rnd() * 90).toFixed(2), gone = rnd() < .12, tot = +(t * m * (0.9 + rnd() * .2)).toFixed(2);
      if (gone) tot = up.indexOf('fill') > -1 ? 1412.65 : null;
      var r = { customer_id: 'C' + (10342 + i * 7), tenure: t, plan: PLANS[Math.floor(rnd() * 3)], region: REG[Math.floor(rnd() * 4)], monthly_charges: m, total_charges: tot, support_calls: Math.floor(rnd() * rnd() * 9), churned: rnd() < .27 ? 1 : 0 };
      if (tot !== null || up.indexOf('dropna') < 0) out.push(r);
    }
    return out;
  }
  function upstream(p, n) { var ks = [], c = n; while (c) { ks.push(c.k); var e = p.edges.filter(function (x) { return x.to === c.id && !x.i; })[0]; c = e ? node(p, e.from) : null; } return ks; }
  function vizModal(p, n) {
    var up = upstream(p, n), cleaned = up.indexOf('dropna') > -1 || up.indexOf('fill') > -1, encoded = up.indexOf('onehot') > -1;
    var data = rows(60, up), cols = COLS.concat(encoded ? ['plan_basic', 'plan_plus', 'plan_premium'] : []);
    if (encoded) data.forEach(function (r) { ['basic', 'plus', 'premium'].forEach(function (k) { r['plan_' + k] = r.plan === k ? 1 : 0; }); });
    var sel = 'total_charges';
    function stats(c) {
      var vals = data.map(function (r) { return r[c]; }), nn = vals.filter(function (v) { return v != null; }), num = nn.every(function (v) { return typeof v === 'number'; });
      var bins = []; if (num) { var mn = Math.min.apply(null, nn), mx = Math.max.apply(null, nn), k = 14; for (var i = 0; i < k; i++) bins.push(0); nn.forEach(function (v) { bins[Math.min(k - 1, Math.floor((v - mn) / ((mx - mn) || 1) * k))]++; }); }
      else { var cnt = {}; nn.forEach(function (v) { cnt[v] = (cnt[v] || 0) + 1; }); bins = Object.keys(cnt).map(function (k2) { return cnt[k2]; }); }
      var mean = num ? (nn.reduce(function (a, b) { return a + b; }, 0) / nn.length) : null;
      return { num: num, nulls: vals.length - nn.length, uniq: new Set(nn).size, mean: mean, bins: bins, max: Math.max.apply(null, bins) };
    }
    function paint(m) {
      var s = stats(sel);
      $('.viz__t', m).innerHTML = '<table><thead><tr>' + cols.map(function (c) { var st = stats(c); return '<th data-col="' + c + '" class="' + (c === sel ? 'is-on' : '') + '" style="padding:0"><div class="hist">' + st.bins.slice(0, 14).map(function (b) { return '<i style="height:' + Math.round(b / st.max * 100) + '%;' + (st.nulls ? 'background:var(--red)' : '') + '"></i>'; }).join('') + '</div><div style="padding:6px 12px">' + c + (st.nulls ? ' <span style="color:var(--red)">• ' + st.nulls + '</span>' : '') + '</div></th>'; }).join('') + '</tr></thead><tbody>' +
        data.slice(0, 40).map(function (r) { return '<tr>' + cols.map(function (c) { var v = r[c]; return '<td class="' + (v == null ? 'is-null' : '') + '">' + (v == null ? 'null' : esc(v)) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
      $('.viz__side', m).innerHTML = '<h3>' + sel + '</h3><span style="color:var(--muted)">' + (s.num ? 'Numeric' : 'Categorical') + ' column</span><div class="big">' + s.bins.map(function (b) { return '<i style="height:' + Math.round(b / s.max * 100) + '%"></i>'; }).join('') + '</div><div class="kv"><span>Rows</span><b>' + data.length + '</b><span>Missing</span><b class="' + (s.nulls ? 'bad' : '') + '">' + s.nulls + '</b><span>Unique</span><b>' + s.uniq + '</b>' + (s.num ? '<span>Mean</span><b>' + s.mean.toFixed(2) + '</b>' : '') + '</div>' +
        (s.nulls ? '<p style="margin-top:14px;color:var(--muted)">' + s.nulls + ' rows are missing ' + sel + '. Add <b style="color:#fff">Drop nulls</b> or <b style="color:#fff">Fill missing values</b> before this block.</p>' : cleaned && sel === 'total_charges' ? '<p style="margin-top:14px;color:var(--green)">No missing values. The cleaning step upstream handled it.</p>' : '');
      $$('[data-col]', m).forEach(function (th) { th.addEventListener('click', function () { sel = th.getAttribute('data-col'); paint(m); }); });
    }
    modal('<div class="m-h">Output of “' + esc(n.label || spec(n.k).name) + '” · sample of 7,043 rows<button class="ibtn" data-x aria-label="Close">' + I.x + '</button></div><div class="viz"><div class="viz__t"></div><div class="viz__side"></div></div>', 'modal--wide', function (m) { $('[data-x]', m).addEventListener('click', closeModal); paint(m); });
  }

  /* ---------- Keys + boot ---------- */
  function restart() { S = fresh(); ui = { tab: 'public', q: '', closed: {}, sel: [], running: false, banner: null }; runT.forEach(clearTimeout); runT = []; closeModal(); go('projects'); toast('Prototype reset'); }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if ($$('.menu.is-open').length) closeMenus(); else if ($('#scrim').classList.contains('is-on')) closeModal(); else if (S.route === 'builder') select([]); return; }
    if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    if (S.route === 'builder' && (e.key === 'Delete' || e.key === 'Backspace') && ui.sel.length) { e.preventDefault(); delNodes(pipe(), ui.sel.slice()); return; }
    if (S.route === 'builder' && (e.key === 'g' || e.key === 'G') && ui.sel.length > 1) { groupSel(pipe()); return; }
    if (e.key === 'h' || e.key === 'H') $('#rec').classList.toggle('is-hidden');
    if (e.key === 'r' || e.key === 'R') restart();
  });
  var qs = new URLSearchParams(location.search);
  if (qs.has('clean')) $('#rec').classList.add('is-hidden');
  render();
})();
