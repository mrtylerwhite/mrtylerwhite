/* Verify prototype: single file inspection + custom dictionaries, one shared state. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var app = $('#app');

  /* ---------- Icons ---------- */
  var I = {
    chev: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
    right: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    left: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>',
    pl: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
    pr: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
    folder: '<svg width="38" height="30" viewBox="0 0 38 30" aria-hidden="true"><path d="M2 4a3 3 0 0 1 3-3h9l4 4h15a3 3 0 0 1 3 3v18a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3Z" fill="#5f6168"/><path d="M2 10h34v16a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3Z" fill="#76787f"/></svg>',
    x: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    ccheck: '<svg width="16" height="16" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#2ED2AB"/><path d="m7.5 12.5 3 3 6-6.5" fill="none" stroke="#062b22" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    comment: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 4h16v12H8l-4 4Z"/></svg>',
    book: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3Z"/><path d="M5 17a3 3 0 0 1 3-3h11M11 7v5M8.5 9.5h5"/></svg>',
    restore: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
    filter: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M7 12h10M10 18h4"/></svg>',
    sort: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4v16M4 8l4-4 4 4M16 20V4M12 16l4 4 4-4"/></svg>',
    search: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    plus: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    plusc: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>',
    more: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg>',
    pencil: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    trash: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>',
    bulk: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/></svg>',
    gear: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>',
    side: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/></svg>',
    rotate: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg>',
    mark: '<svg width="22" height="22" viewBox="0 0 31 31"><path d="m26.64 19.04 3.6-3.51L15.4 0 0 15.24l3.7 3.77L15.42 7.25Z" fill="url(#vg) #EA3632"/><path d="m7.28 15.12-3.64 3.64 11.23 11.48L29.96 15.4l-3.44-3.65-11.66 11.47-7.58-8.1Z" fill="#EA3632"/></svg>',
    area: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"/><rect x="8" y="8" width="8" height="8" rx="1"/></svg>',
    text: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 6V4h14v2M12 4v16M9 20h6M4 12h16"/></svg>',
    cmp: '<svg width="14" height="12" viewBox="0 0 14 12" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="1" y="1" width="12" height="10" rx="1.5"/><path d="M7 1v10"/></svg>',
    single: '<svg width="14" height="12" viewBox="0 0 14 12" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="1" y="1" width="12" height="10" rx="1.5"/><path d="M5 1v10"/></svg>'
  };

  /* ---------- Data ---------- */
  var NOW = new Date();
  function fmt(d) { return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear(); }
  function daysAgo(n) { var d = new Date(NOW); d.setDate(d.getDate() - n); return d; }
  var uid = 0; function id() { return 'v' + (++uid); }

  // Every finding Verify can make on this label. Positions are % of the artwork.
  var FINDINGS = [
    { kind: 'spelling', word: 'OZO', sug: 'Ozone, ozonize, ozonic', box: [38.8, 20.06, 7.47, 5.5], y: 20 },
    { kind: 'spelling', word: 'Infusd', sug: 'Infused, Infusing, Infuse', box: [47.33, 48.06, 9.12, 3.88], y: 48 },
    { kind: 'barcode', word: 'UPC-A', box: [6.98, 46.93, 9.21, 30.26], y: 47 },
    { kind: 'spelling', word: 'BRCW', sug: 'Brew, Brewed, Brews', box: [47.62, 52.59, 13.29, 9.71], y: 53 },
    { kind: 'spelling', word: 'SATI', sug: 'Sate, Satin, Satire', box: [19.6, 69.2, 5.6, 4.6], y: 69 },
    { kind: 'spelling', word: 'Biend', sug: 'Blend, Blended, Blends', box: [49.18, 76.05, 12.32, 6.15], y: 76 }
  ];
  /* Comparison: what changed between the approved Source and the New artwork. */
  var CMP = [
    { kind: 'graphic', word: 'GF badge', to: 'Removed', label: 'Graphic zone 1', box: [20.4, 35.0, 5.8, 9.9], y: 35 },
    { kind: 'change', word: '0', to: '10', label: 'Calories', box: [88.6, 36.2, 3.8, 5.6], y: 36 },
    { kind: 'change', word: '135mg', to: '155mg', label: 'Caffeine content', box: [52.0, 85.3, 4.6, 3.4], y: 85 }
  ];
  var KIND = { spelling: 'Spelling', barcode: 'Barcode', change: 'Content change', graphic: 'Graphic' };
  var LANGS = [['en-US', 'English (USA)'], ['en-GB', 'English (UK)'], ['fr-CA', 'French (Canada)'], ['es', 'Spanish']];
  var WORDS = {
    OZO: ['launch', 'shiver', 'formula', 'interface', 'dump', 'sleep', 'moving', 'move', 'advertise', 'nitro', 'cold brew', 'house blend', 'oat milk', 'decaf', 'espresso', 'macchiato', 'cortado', 'single origin', 'roastery', 'pour over', 'flat white', 'crema', 'nitrogen'],
    'Medical Library': ['phosphate', 'acetaminophen', 'ibuprofen', 'hydrocortisone', 'dermatitis', 'antihistamine', 'pseudoephedrine', 'naproxen', 'loratadine', 'cetirizine', 'dextromethorphan', 'guaifenesin', 'benzocaine', 'lidocaine', 'salicylate'],
    'Generic Brand Words': ['GlobalVision', 'Verify', 'Kickersfield', 'Gatronomy', 'Doctorate', 'carpetcleaner', 'Left-overs', 'appleesauce'],
    'Custom Dictionary 3': ['colour', 'flavour', 'organic', 'gluten-free', 'vegan', 'non-GMO', 'keto', 'paleo']
  };
  var COUNTS = { OZO: 23, 'Medical Library': 136, 'Generic Brand Words': 79, 'Custom Dictionary 3': 56 };
  var CREATED = { OZO: 104, 'Medical Library': 102, 'Generic Brand Words': 98, 'Custom Dictionary 3': 97 };

  var S;
  function fresh() {
    uid = 0;
    var dicts = Object.keys(WORDS).map(function (n, i) {
      var list = WORDS[n].map(function (w, j) { return { id: id(), w: w, edited: daysAgo(90 - ((j * 7) % 60)) }; });
      return { id: id(), name: n, words: list, extra: COUNTS[n] - list.length, created: daysAgo(CREATED[n]), edited: daysAgo(80 - i * 6) };
    });
    return {
      route: 'home', mode: 'single', releaseSeen: false,
      dicts: dicts,
      requests: [{ id: id(), word: 'phosphorylation', dict: dicts[1].id, by: 'Adam Tyler', color: '#7c3aed', mine: false }],
      audit: [{ t: daysAgo(3), who: 'Adam Tyler', what: 'requested “phosphorylation” for a custom dictionary' }],
      session: null,
      ui: { dq: '', dsort: ['name', 1], dper: 4, dpg: 0, wq: '', wsort: ['w', 1], wper: 10, wpg: 0, wmode: 'edit', adding: false, editing: null, renaming: false },
      profile: { first: 'Tyler', last: 'White', dirty: false }
    };
  }
  S = fresh();
  function dictById(k) { return S.dicts.filter(function (d) { return d.id === k; })[0]; }
  function count(d) { return d.words.length + Math.max(0, d.extra); }
  function inAnyDict(word, ids) {
    var w = word.toLowerCase();
    return ids.some(function (k) { var d = dictById(k); return d && d.words.some(function (x) { return x.w.toLowerCase() === w; }); });
  }
  function log(who, what) { S.audit.unshift({ t: new Date(), who: who, what: what }); }

  /* ---------- Generic UI ---------- */
  var toastT;
  function toast(msg, warn) { $('#toast-text').textContent = msg; var t = $('#toast'); t.classList.toggle('is-warn', !!warn); t.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('is-on'); }, 3600); }
  $('#toast-x').addEventListener('click', function () { $('#toast').classList.remove('is-on'); });
  function closeMenus(except) { $$('.menu.is-open').forEach(function (m) { if (m !== except) m.classList.remove('is-open'); }); }
  document.addEventListener('click', function (e) {
    var t = !e.target.closest('.menu') && e.target.closest('[data-menu]');
    if (t) { var m = document.getElementById(t.getAttribute('data-menu')); var open = !m.classList.contains('is-open'); closeMenus(); if (open) m.classList.add('is-open'); return; }
    if (!e.target.closest('.menu')) closeMenus();
    var g = e.target.closest('[data-go]'); if (g) { closeMenus(); go(g.getAttribute('data-go')); return; }
    var tt = e.target.closest('[data-toast]'); if (tt) { closeMenus(); toast(tt.getAttribute('data-toast')); }
    if (e.target.closest('[data-restart]')) restart();
  });
  function modal(html, cls, bind) { var m = $('#modal'); m.className = 'modal ' + (cls || ''); m.innerHTML = html; $('#scrim').classList.add('is-on'); if (bind) bind(m); }
  function closeModal() { $('#scrim').classList.remove('is-on'); }
  $('#scrim').addEventListener('click', function (e) { if (e.target === e.currentTarget) closeModal(); });
  function badge() {
    var n = S.requests.length;
    $('#user-dot').hidden = !n; $('#user-dot').textContent = n;
    $('#menu-pending').hidden = !n; $('#menu-pending').textContent = n;
  }

  /* ---------- Router ---------- */
  function go(r) { S.route = r; render(); }
  function render() {
    closeMenus(); badge();
    var r = S.route;
    $('#top-project').hidden = r !== 'inspect';
    if (r === 'home') renderHome();
    else if (r === 'inspect') renderInspect();
    else renderAccount(r.split('/').slice(1));
  }

  /* ===================== HOME ===================== */
  function renderHome() {
    var sessions = [];
    if (S.session) sessions.push({ name: S.session.project, date: fmt(NOW), mine: true });
    ['Filename33157m-TN111', 'Filename33157m-TN112', 'Filename33157m-TN113', 'Filename33157m-TN114'].forEach(function (n, i) { sessions.push({ name: n, date: fmt(daysAgo(40 + i * 3)) }); });
    app.innerHTML = '<aside class="side home-side"><h1>Home</h1><p>To begin, open an existing session or start a new inspection.</p>' +
      '<div class="sessions__head"><span>Recent Sessions</span><span>Last Opened</span><span>Actions</span></div>' +
      sessions.slice(0, 5).map(function (s, i) { return '<button class="session" data-s="' + i + '"><span>' + esc(s.name) + (s.mine ? '<span class="session__new">• open</span>' : '') + '</span><span>' + s.date + '</span><span>' + I.right + '</span></button>'; }).join('') +
      '</aside><section class="stage home-stage"><div class="modebar"><div class="seg" role="group" aria-label="Inspection type">' +
      '<button aria-pressed="' + (S.mode === 'comparison') + '" data-mode="comparison">' + I.cmp + 'Comparison</button><button aria-pressed="' + (S.mode === 'single') + '" data-mode="single">' + I.single + 'Single File</button></div></div>' +
      '<div class="drops">' + (S.mode === 'comparison' ? drop('Source') + drop('New') : drop('')) + '</div></section>'; S.up = {};
    $$('[data-mode]').forEach(function (b) { b.addEventListener('click', function () { S.mode = b.getAttribute('data-mode'); renderHome(); }); });
    $$('.session').forEach(function (b, i) { b.addEventListener('click', function () { if (sessions[i].mine) { go('inspect'); } else toast('That session is archived in this prototype. Start a new inspection instead.'); }); });
    $$('.drop__in').forEach(function (z) {
      z.addEventListener('dragover', function (e) { e.preventDefault(); z.classList.add('is-over'); });
      z.addEventListener('dragleave', function () { z.classList.remove('is-over'); });
      var fname = function () { return S.mode === 'comparison' ? (z.getAttribute('data-role') === 'Source' ? 'OZO_ColdBrew_Can_v3.pdf' : 'OZO_ColdBrew_Can_v4.pdf') : 'Sample_Cosmetic_Carton.pdf'; };
      z.addEventListener('drop', function (e) { e.preventDefault(); z.classList.remove('is-over'); upload(z, fname()); });
      $('[data-browse]', z).addEventListener('click', function () { upload(z, fname()); });
      $('[data-lib]', z).addEventListener('click', function () { library(z); });
    });
    if (!S.releaseSeen) setTimeout(release, 500);
  }
  function drop(title) {
    return '<div class="drop"><div class="drop__in" data-role="' + (title || 'Single') + '">' + (title ? '<span class="drop__title">' + title + ' <span class="info">i</span></span>' : '') + I.folder +
      '<span>Drag &amp; drop your file(s), <a data-browse tabindex="0">Browse File(s)</a></span><span>or</span><button class="btn" data-lib>Open Library</button></div></div>';
  }
  function upload(zone, name) {
    var role = zone.getAttribute('data-role');
    if (S.mode === 'comparison') {
      zone.innerHTML = '<div class="uploading">Uploading ' + esc(name) + '<div class="bar"><i></i></div></div>';
      var b2 = $('.bar i', zone), q = 0;
      var t2 = setInterval(function () { q += 12 + Math.random() * 14; b2.style.width = Math.min(q, 100) + '%'; if (q >= 100) { clearInterval(t2);
        S.up[role] = name; zone.classList.add('is-done');
        zone.innerHTML = '<span class="drop__title">' + role + '</span><div class="uploaded"><span class="pdf">PDF</span>' + esc(name) + '<i>' + I.ccheck + '</i></div><span style="color:var(--muted)">' + (S.up.Source && S.up.New ? 'Opening both files…' : 'Now add the ' + (role === 'Source' ? 'New' : 'Source') + ' file') + '</span>';
        if (S.up.Source && S.up.New) setTimeout(function () { startSession(S.up.New, S.up.Source); }, 700);
      } }, 110);
      return;
    }
    zone.innerHTML = '<div class="uploading">Uploading ' + esc(name) + '<div class="bar"><i></i></div></div>';
    var bar = $('.bar i', zone), p = 0;
    var t = setInterval(function () { p += 12 + Math.random() * 14; bar.style.width = Math.min(p, 100) + '%'; if (p >= 100) { clearInterval(t); setTimeout(function () { startSession(name); }, 250); } }, 110);
  }
  function library(zone) {
    var files = ['Sample_Cosmetic_Carton.pdf', 'OZO_ColdBrew_Can_v4.pdf', 'Sati_Shelf_Talker.pdf'];
    modal('<div class="m-body"><h3>Library</h3><p>Pick a file your team has already uploaded.</p>' + files.map(function (f, i) { return '<button class="session" data-f="' + i + '" style="grid-template-columns:1fr auto"><span>' + f + '</span><span>' + I.right + '</span></button>'; }).join('') + '</div><div class="m-foot"><button class="btn" data-close>Cancel</button></div>', '', function (m) {
      $('[data-close]', m).addEventListener('click', closeModal);
      $$('[data-f]', m).forEach(function (b) { b.addEventListener('click', function () { closeModal(); upload(zone, files[+b.getAttribute('data-f')]); }); });
    });
  }
  function startSession(name, src) {
    S.session = { project: 'Report 143', file: name, src: src || null, cmp: !!src, compare: !!src, graphics: false, tab: 'prep', spell: false, barcode: false, dicts: ['en-US'], inspected: false, results: [], sel: null, filter: 'all', sort: 'page', showDiscarded: false, zoom: 1, sideOpen: true, layers: { text: true, notes: true }, pages: 'all', tool: null, report: { name: 'Report143-Inspection_1', dest: 'Download', append: false }, lastDicts: null, runs: 0 };
    go('inspect');
  }

  /* Release announcement (the in-app adoption flow) */
  function release(step) {
    step = step || 0;
    var steps = [
      { tag: 'Verify 2023.3', big: 'New Release', h: 'Great news! Version 2023.3 is here', p: 'This release resolves known issues with the Text Inspection 2 algorithm, and brings you a new Single Document Inspection feature.', cta: 'Let’s Go' },
      { tag: 'New', big: 'Single File', h: 'Introducing Single Document Inspections', p: 'Run barcode and spell checks on one document, without uploading a second file to compare against.', cta: 'Try it now' }
    ];
    var s = steps[step];
    modal('<div class="release__media"><i class="release__prog" style="width:' + ((step + 1) / steps.length * 100) + '%"></i><button class="release__x" data-x aria-label="Close">' + I.x + '</button><div style="position:relative;text-align:center"><span class="release__tag">' + s.tag + '</span><div class="release__big">' + s.big + '</div><div class="release__sub">Web-based Inspection Technology from GlobalVision</div></div></div>' +
      '<div class="release__body"><h3>' + s.h + '</h3><p>' + s.p + '</p><button class="btn btn--red" data-next>' + s.cta + '</button><div class="release__dots">' + steps.map(function (_, i) { return '<i class="' + (i === step ? 'is-on' : '') + '"></i>'; }).join('') + '</div></div>', 'modal--release', function (m) {
      $('[data-x]', m).addEventListener('click', function () { S.releaseSeen = true; closeModal(); });
      $('[data-next]', m).addEventListener('click', function () {
        if (step < steps.length - 1) return release(step + 1);
        S.releaseSeen = true; closeModal(); S.mode = 'single'; if (S.route === 'home') renderHome();
        var z = $('.drop__in'); if (z) z.animate([{ boxShadow: '0 0 0 0 rgba(234,54,50,.6)' }, { boxShadow: '0 0 0 14px rgba(234,54,50,0)' }], { duration: 900, iterations: 2 });
      });
    });
  }

  /* ===================== INSPECTION ===================== */
  function renderInspect() {
    var s = S.session; if (!s) return go('home');
    app.innerHTML = '<aside class="side" id="iside"' + (s.sideOpen ? '' : ' hidden') + '><div class="tabs" role="tablist">' +
      ['prep', 'results', 'report'].map(function (t) { return '<button class="tab" role="tab" data-tab="' + t + '" aria-selected="' + (s.tab === t) + '"' + (t !== 'prep' && !s.inspected ? ' disabled' : '') + '>' + t + '</button>'; }).join('') +
      '</div><div class="pane" id="pane"></div></aside><section class="stage">' + viewerBar() + '<div class="doc-wrap" id="docwrap"><div class="doc-file"><span class="pdf">PDF</span>' + (s.cmp ? 'Comparing ' + esc(s.src) + ' with ' + esc(s.file) : esc(s.file)) + '<button data-closefile aria-label="Close file">' + I.x + '</button></div>' + docs(s) +
      '<div class="bcode" id="bcode"><div class="bcode__head">Barcode Details<button class="ibtn" data-bx aria-label="Close barcode details">' + I.chev + '</button></div><div class="bcode__grid"><div>Type<b>UPC-A</b></div><div>Decoded<b>850018623087</b></div><div>Check digit<b>Valid</b></div><div>Grade<b class="grade">A</b></div></div></div></div></section>';
    $$('[data-tab]').forEach(function (b) { b.addEventListener('click', function () { s.tab = b.getAttribute('data-tab'); renderInspect(); }); });
    $('[data-closefile]').addEventListener('click', function () { confirmBox('Close this file?', 'Your inspection results stay in Recent Sessions.', 'Close file', function () { go('home'); }); });
    $('[data-bx]').addEventListener('click', function () { $('#bcode').classList.remove('is-on'); });
    bindViewer();
    paintHighlights();
    endTour();
    if (s.tab === 'prep') renderPrep(); else if (s.tab === 'results') renderResults(); else renderReport();
    if (s.cmp) setTimeout(function () { tour(s.tab); }, 650);
  }
  /* Findings are measured on the artwork; the artwork sits on a full PDF page. */
  var ART = { x: 50 / 1100 * 100, y: 118 / 1560 * 100, w: 1000 / 1100, h: 599 / 1560 };
  function onPage(b) { return [ART.x + b[0] * ART.w, ART.y + b[1] * ART.h, b[2] * ART.w, b[3] * ART.h]; }
  function docs(s) {
    return s.cmp ? '<div class="doc-center is-cmp"><div class="doc-col"><div class="doc-tag"><b>Source</b>' + esc(s.src) + '</div><div class="doc" id="doc0"><img src="assets/page-v3.jpg" alt="Source: approved OZO Coffee can artwork page" width="1100" height="1560"></div></div><div class="doc-col"><div class="doc-tag doc-tag--new"><b>New</b>' + esc(s.file) + '</div><div class="doc" id="doc"><img src="assets/page-v4.jpg" alt="New: revised OZO Coffee can artwork page" width="1100" height="1560"></div></div></div>'
      : '<div class="doc-center"><div class="doc" id="doc"><img src="assets/page-v3.jpg" alt="OZO Coffee cold brew can artwork page" width="1100" height="1560"></div></div>';
  }
  function viewerBar() {
    var s = S.session;
    return '<div class="vbar"><button class="ibtn" data-sidebtn aria-label="Toggle panel">' + I.side + '</button><div class="vbar__c"><span class="vbox">1</span><span style="color:var(--muted)">of 1</span>' +
      '<button class="ibtn" data-z="-1" aria-label="Zoom out">−</button><button class="ibtn" data-z="1" aria-label="Zoom in">+</button>' +
      '<select class="vsel" id="fit" aria-label="Zoom"><option value="1"' + (s.zoom === 1 ? ' selected' : '') + '>Fit to width</option><option value="1.5"' + (s.zoom === 1.5 ? ' selected' : '') + '>150%</option><option value="2"' + (s.zoom === 2 ? ' selected' : '') + '>200%</option>' + ([1, 1.5, 2].indexOf(s.zoom) < 0 ? '<option selected>' + Math.round(s.zoom * 100) + '%</option>' : '') + '</select>' +
      '<button class="ibtn" data-rot aria-label="Reset view">' + I.rotate + '</button></div><div class="dd"><button class="ibtn" data-menu="m-view" aria-label="View settings">' + I.gear + '</button><div class="menu menu--right" id="m-view"><button role="menuitemcheckbox" aria-checked="' + !s.hideHl + '" data-hl>Show highlights</button><button role="menuitemcheckbox" aria-checked="' + s.layers.text + '" data-lt>Text layer</button></div></div></div>';
  }
  function bindViewer() {
    var s = S.session;
    $('[data-sidebtn]').addEventListener('click', function () { s.sideOpen = !s.sideOpen; $('#iside').hidden = !s.sideOpen; });
    $$('[data-z]').forEach(function (b) { b.addEventListener('click', function () { s.zoom = Math.min(3, Math.max(.5, Math.round((s.zoom + (+b.getAttribute('data-z')) * .25) * 100) / 100)); applyZoom(); }); });
    $('#fit').addEventListener('change', function (e) { s.zoom = +e.target.value || 1; applyZoom(); });
    $('[data-rot]').addEventListener('click', function () { s.zoom = 1; applyZoom(); $('#docwrap').scrollTo({ top: 0, left: 0, behavior: 'smooth' }); });
    $('[data-hl]').addEventListener('click', function () { s.hideHl = !s.hideHl; closeMenus(); paintHighlights(); $('[data-hl]').setAttribute('aria-checked', !s.hideHl); });
    $('[data-lt]').addEventListener('click', function () { s.layers.text = !s.layers.text; closeMenus(); toast(s.layers.text ? 'Text layer on' : 'Text layer hidden'); $('[data-lt]').setAttribute('aria-checked', s.layers.text); });
    applyZoom(true);
  }
  function applyZoom(silent) {
    var s = S.session, d = $('#doc'); if (!d) return;
    $$('.doc').forEach(function (x) { x.style.maxWidth = Math.round(1031 * s.zoom) + 'px'; });
    var f = $('#fit'); if (f && !silent) { var v = String(s.zoom); var o = $$('option', f).filter(function (x) { return x.value === v; })[0]; if (o) f.value = v; else { f.innerHTML = '<option value="1">Fit to width</option><option value="1.5">150%</option><option value="2">200%</option><option selected>' + Math.round(s.zoom * 100) + '%</option>'; } }
  }
  function visibleResults() {
    var s = S.session;
    var list = s.results.filter(function (r) { return s.showDiscarded ? r.discarded : !r.discarded; });
    if (s.filter !== 'all') list = list.filter(function (r) { return r.kind === s.filter; });
    var by = { page: function (a, b) { return a.y - b.y || a.n - b.n; }, type: function (a, b) { return a.kind.localeCompare(b.kind) || a.y - b.y; }, az: function (a, b) { return a.word.localeCompare(b.word); } };
    return list.slice().sort(by[s.sort]);
  }
  function paintHighlights(fresh) {
    var s = S.session, d = $('#doc'); if (!d) return;
    $$('.hl').forEach(function (h) { h.remove(); });
    d.classList.toggle('is-dim', false);
    if (!s.inspected || s.hideHl || s.tab === 'prep') return;
    s.results.filter(function (r) { return !r.discarded && (s.filter === 'all' || r.kind === s.filter); }).forEach(function (r, i) {
      var h = document.createElement('button');
      h.className = 'hl' + (s.sel === r.id ? ' is-sel' : '') + (fresh ? ' is-new' : '');
      var bx = onPage(r.box); h.style.cssText = 'left:' + bx[0] + '%;top:' + bx[1] + '%;width:' + bx[2] + '%;height:' + bx[3] + '%;' + (fresh ? 'animation-delay:' + (i * 90) + 'ms' : '');
      h.setAttribute('aria-label', 'Result ' + r.n + ': ' + r.word);
      h.addEventListener('click', function () { select(r.id, true); });
      if (s.cmp) h.classList.add('hl--' + r.kind);
      d.appendChild(h);
      var d0 = $('#doc0'); if (d0 && (r.kind === 'change' || r.kind === 'graphic')) { var h0 = h.cloneNode(); h0.addEventListener('click', function () { select(r.id, true); }); d0.appendChild(h0); }
    });
  }
  function select(rid, fromDoc) {
    var s = S.session; s.sel = s.sel === rid && !fromDoc ? null : rid;
    if (s.tab !== 'results') { s.tab = 'results'; renderInspect(); } else { renderResults(); paintHighlights(); }
    var r = s.results.filter(function (x) { return x.id === rid; })[0];
    $('#bcode').classList.toggle('is-on', !!(r && r.kind === 'barcode' && s.sel === rid));
    var card = $('.rcard[data-id="' + rid + '"]'); if (card) card.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    var h = $('.hl.is-sel'); if (h && !fromDoc) h.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' });
  }

  /* Prep */
  function renderPrep() {
    var s = S.session, pane = $('#pane');
    var chips = s.dicts.map(function (k) { return '<span class="chip">' + esc(dictLabel(k)) + '<button data-rm="' + k + '" aria-label="Remove ' + esc(dictLabel(k)) + '">' + I.x.replace('width="14" height="14"', 'width="10" height="10"') + '</button></span>'; }).join('');
    var changed = s.inspected && JSON.stringify([s.spell, s.barcode, s.dicts, s.compare, s.graphics]) !== JSON.stringify(s.lastDicts);
    pane.innerHTML = '<h2>Prepare your ' + (s.cmp ? 'files' : 'file') + ' for inspection</h2><div class="tools"><button class="tool' + (s.tool === 'area' ? ' is-on' : '') + '" data-tool="area" aria-label="Select an area">' + I.area + '</button><button class="tool' + (s.tool === 'text' ? ' is-on' : '') + '" data-tool="text" aria-label="Select text">' + I.text + '</button><button class="clearall" data-clear' + (s.spell || s.barcode || s.tool ? '' : ' disabled') + '>' + I.trash + 'Clear All</button></div>' +
      acc('set', 'Inspection Settings', true, (s.cmp ? '<label class="cb"><input type="checkbox" id="cmpt"' + (s.compare ? ' checked' : '') + '><i></i>Text Compare <span class="info" title="Every text change between Source and New">i</span></label><label class="cb" id="cmpg-row"><input type="checkbox" id="cmpg"' + (s.graphics ? ' checked' : '') + '><i></i>Full Page Graphics Compare <span class="info" title="Matches graphics automatically and flags what moved, changed or disappeared">i</span></label>' : '') + '<label class="cb"><input type="checkbox" id="spell"' + (s.spell ? ' checked' : '') + '><i></i>Enable Spell Check <span class="info" title="Flags words that are not in your selected dictionaries">i</span></label>' +
        (s.spell ? '<div class="dictsel dd" id="dictsel" data-menu="m-dicts" tabindex="0" role="button" aria-haspopup="listbox"><div class="dictsel__label">Dictionary</div><div class="dictsel__chips">' + (chips || '<span style="color:var(--dim)">Choose at least one</span>') + '</div>' + I.chev + '<div class="menu" id="m-dicts"><div class="menu__k">Languages</div>' +
          LANGS.map(function (l) { return '<label><span class="cb"><input type="checkbox" data-d="' + l[0] + '"' + (s.dicts.indexOf(l[0]) > -1 ? ' checked' : '') + '><i></i></span>' + l[1] + '</label>'; }).join('') +
          '<div class="menu__k">Custom dictionaries</div>' + S.dicts.map(function (d) { return '<label><span class="cb"><input type="checkbox" data-d="' + d.id + '"' + (s.dicts.indexOf(d.id) > -1 ? ' checked' : '') + '><i></i></span>' + esc(d.name) + ' <span style="margin-left:auto;color:var(--dim);font-size:11px">' + count(d) + '</span></label>'; }).join('') + '</div></div>' : '') +
        '<label class="cb"><input type="checkbox" id="barcode"' + (s.barcode ? ' checked' : '') + '><i></i>Enable Barcode Inspection <span class="info" title="Decodes and grades every barcode on the file">i</span></label>') +
      acc('lay', 'Layer Controls', false, '<label class="cb"><input type="checkbox" data-layer="text"' + (s.layers.text ? ' checked' : '') + '><i></i>Text layer</label><label class="cb"><input type="checkbox" data-layer="notes"' + (s.layers.notes ? ' checked' : '') + '><i></i>Annotations</label>') +
      acc('pg', 'Page Selection', false, '<div class="radio-row"><label class="cb"><input type="radio" name="pg" value="all"' + (s.pages === 'all' ? ' checked' : '') + '><i style="border-radius:99px"></i>All pages</label><label class="cb"><input type="radio" name="pg" value="1"' + (s.pages === '1' ? ' checked' : '') + '><i style="border-radius:99px"></i>Page 1 only</label></div>') +
      '<div class="pane__foot"><button class="btn--pill btn" id="go-inspect"' + (s.spell || s.barcode || (s.cmp && (s.compare || s.graphics)) ? '' : ' disabled') + '>' + I.mark + (s.inspected ? (changed ? 'Re-inspect' : 'Inspect again') : 'Inspect') + '</button></div>';
    bindAcc(pane);
    $('#spell', pane).addEventListener('change', function (e) { s.spell = e.target.checked; renderPrep(); });
    $('#barcode', pane).addEventListener('change', function (e) { s.barcode = e.target.checked; renderPrep(); });
    if (s.cmp) { $('#cmpt', pane).addEventListener('change', function (e) { s.compare = e.target.checked; renderPrep(); }); $('#cmpg', pane).addEventListener('change', function (e) { s.graphics = e.target.checked; renderPrep(); }); }
    $$('[data-tool]', pane).forEach(function (b) { b.addEventListener('click', function () { var t = b.getAttribute('data-tool'); s.tool = s.tool === t ? null : t; renderPrep(); if (s.tool) toast(t === 'area' ? 'Drag on the file to limit the inspection to an area' : 'Click text on the file to exclude it'); }); });
    $('[data-clear]', pane).addEventListener('click', function () { s.spell = false; s.barcode = false; s.tool = null; s.dicts = ['en-US']; renderPrep(); });
    $$('[data-layer]', pane).forEach(function (c) { c.addEventListener('change', function () { s.layers[c.getAttribute('data-layer')] = c.checked; }); });
    $$('input[name="pg"]', pane).forEach(function (c) { c.addEventListener('change', function () { s.pages = c.value; }); });
    var ds = $('#dictsel', pane);
    if (ds) {
      ds.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('#m-dicts').classList.toggle('is-open'); } });
      $$('[data-rm]', ds).forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); s.dicts = s.dicts.filter(function (k) { return k !== b.getAttribute('data-rm'); }); renderPrep(); }); });
      $$('[data-d]', ds).forEach(function (c) { c.addEventListener('change', function () { var k = c.getAttribute('data-d'); if (c.checked) s.dicts.push(k); else s.dicts = s.dicts.filter(function (x) { return x !== k; }); renderPrep(); $('#m-dicts').classList.add('is-open'); }); });
    }
    $('#go-inspect', pane).addEventListener('click', inspect);
  }
  function dictLabel(k) { var l = LANGS.filter(function (x) { return x[0] === k; })[0]; if (l) return l[1]; var d = dictById(k); return d ? d.name : k; }
  var accOpen = { set: true, lay: false, pg: false };
  function acc(k, title, def, body) { var open = accOpen[k]; return '<div class="acc"><button class="acc__head" data-acc="' + k + '" aria-expanded="' + open + '">' + title + I.chev + '</button><div class="acc__body"' + (open ? '' : ' hidden') + '>' + body + '</div></div>'; }
  function bindAcc(root) { $$('[data-acc]', root).forEach(function (b) { b.addEventListener('click', function () { var k = b.getAttribute('data-acc'); accOpen[k] = !accOpen[k]; b.setAttribute('aria-expanded', accOpen[k]); b.nextElementSibling.hidden = !accOpen[k]; }); }); }

  function inspect() {
    var s = S.session;
    if (s.spell && !s.dicts.length) { toast('Pick at least one dictionary for spell check', true); return; }
    var wrap = $('#docwrap'), ov = document.createElement('div');
    ov.className = 'inspecting';
    ov.innerHTML = '<div class="inspecting__box"><div class="inspecting__t">' + I.mark + (s.cmp ? 'Comparing your files…' : 'Inspecting your file…') + '</div><div class="bar"><i></i></div><div class="inspecting__a"><button data-cancel>Cancel</button><span style="color:var(--muted)" id="phase">Reading text</span></div></div>';
    wrap.appendChild(ov); $('#go-inspect').disabled = true;
    var bar = $('.bar i', ov), p = 0, phases = s.cmp ? ['Reading both files', s.graphics ? 'Matching graphics' : 'Comparing text', s.spell ? 'Checking spelling' : 'Building results'] : ['Reading text', s.spell ? 'Checking spelling' : 'Locating barcodes', s.barcode ? 'Grading barcodes' : 'Building results'];
    var t = setInterval(function () {
      p += 7 + Math.random() * 6; bar.style.width = Math.min(p, 100) + '%';
      $('#phase', ov).textContent = phases[Math.min(2, Math.floor(p / 34))];
      if (p >= 100) { clearInterval(t); finish(); }
    }, 90);
    $('[data-cancel]', ov).addEventListener('click', function () { clearInterval(t); ov.remove(); $('#go-inspect').disabled = false; toast('Inspection cancelled'); });
    function finish() {
      var prev = s.results;
      var n = 0;
      s.results = (s.cmp ? CMP.filter(function (f) { return f.kind === 'change' ? s.compare : s.graphics; }) : []).concat(FINDINGS).filter(function (f) {
        if (f.kind === 'change' || f.kind === 'graphic') return true;
        if (f.kind === 'barcode') return s.barcode;
        return s.spell && !inAnyDict(f.word, s.dicts);
      }).map(function (f) {
        var old = prev.filter(function (r) { return r.word === f.word; })[0];
        return { id: old ? old.id : id(), n: ++n, kind: f.kind, word: f.word, sug: f.sug, to: f.to, label: f.label, box: f.box, y: f.y, discarded: old ? old.discarded : false, comments: old ? old.comments : [], requested: old ? old.requested : false };
      });
      var skipped = s.spell ? FINDINGS.filter(function (f) { return f.kind === 'spelling' && inAnyDict(f.word, s.dicts); }).map(function (f) { return f.word; }) : [];
      s.inspected = true; s.runs++; s.lastDicts = [s.spell, s.barcode, s.dicts.slice(), s.compare, s.graphics]; s.tab = 'results'; s.sel = null; s.showDiscarded = false;
      s.report.name = 'Report143-Inspection_' + s.runs;
      renderInspect(); paintHighlights(true);
      if (skipped.length) toast(skipped.join(', ') + ' matched your custom dictionary, so ' + (skipped.length > 1 ? 'they were' : 'it was') + ' not flagged');
    }
  }

  /* Results */
  function renderResults() {
    var s = S.session, pane = $('#pane'), list = visibleResults();
    var discarded = s.results.filter(function (r) { return r.discarded; }).length;
    var active = s.results.filter(function (r) { return !r.discarded; }).length;
    pane.innerHTML = '<h2 style="font-size:24px">' + (s.showDiscarded ? discarded + ' Discarded' : active + ' Result' + (active === 1 ? '' : 's')) + '</h2>' +
      '<div class="res-head"><div class="dd"><button class="btn' + (s.filter !== 'all' ? ' is-active' : '') + '" data-menu="m-filter">' + I.filter + 'Filter' + (s.filter !== 'all' ? ': ' + KIND[s.filter] : '') + '</button><div class="menu" id="m-filter">' +
      [['all', 'All results']].concat(s.cmp ? [['change', 'Content changes'], ['graphic', 'Graphics']] : [], [['spelling', 'Spelling'], ['barcode', 'Barcode']]).map(function (o) { return '<button role="menuitemradio" aria-checked="' + (s.filter === o[0]) + '" data-f="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="dd"><button class="btn' + (s.sort !== 'page' ? ' is-active' : '') + '" data-menu="m-sort">' + I.sort + 'Sort</button><div class="menu" id="m-sort">' +
      [['page', 'Position on page'], ['type', 'Type'], ['az', 'A to Z']].map(function (o) { return '<button role="menuitemradio" aria-checked="' + (s.sort === o[0]) + '" data-o="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div></div>' +
      '<button class="res-discard" aria-pressed="' + s.showDiscarded + '" data-disc>' + (s.showDiscarded ? 'Back to results' : 'Discarded (' + discarded + ')') + '</button></div>' +
      (list.length ? list.map(card).join('') : '<div class="empty"><b>' + (s.showDiscarded ? 'Nothing discarded' : s.results.length ? 'No results match' : 'Clean file') + '</b>' + (s.showDiscarded ? 'Discarded results show up here so you can restore them.' : s.results.length ? 'Try another filter.' : (s.cmp ? 'Source and New match.' : 'No spelling or barcode issues found.')) + '</div>');
    $$('[data-f]', pane).forEach(function (b) { b.addEventListener('click', function () { s.filter = b.getAttribute('data-f'); renderResults(); paintHighlights(); }); });
    $$('[data-o]', pane).forEach(function (b) { b.addEventListener('click', function () { s.sort = b.getAttribute('data-o'); renderResults(); }); });
    $('[data-disc]', pane).addEventListener('click', function () { s.showDiscarded = !s.showDiscarded; s.sel = null; renderResults(); paintHighlights(); $('#bcode').classList.remove('is-on'); });
    $$('.rcard', pane).forEach(function (c) {
      var r = s.results.filter(function (x) { return x.id === c.getAttribute('data-id'); })[0];
      c.addEventListener('click', function (e) { if (e.target.closest('button,textarea')) return; if (!r.discarded) select(r.id); });
      c.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target === c) { e.preventDefault(); select(r.id); } });
      var b;
      if ((b = $('[data-discard]', c))) b.addEventListener('click', function () { r.discarded = true; if (s.sel === r.id) s.sel = null; $('#bcode').classList.remove('is-on'); renderResults(); paintHighlights(); toast('Result discarded. It won’t appear in your report.'); });
      if ((b = $('[data-restore]', c))) b.addEventListener('click', function () { r.discarded = false; renderResults(); paintHighlights(); toast('Result restored'); });
      if ((b = $('[data-comment]', c))) b.addEventListener('click', function () { r.commenting = !r.commenting; renderResults(); var ta = $('.rcard[data-id="' + r.id + '"] textarea'); if (ta) ta.focus(); });
      if ((b = $('[data-dict]', c))) b.addEventListener('click', function () { requestWord(r); });
      if ((b = $('[data-csave]', c))) b.addEventListener('click', function () { var v = $('textarea', c).value.trim(); if (!v) return; r.comments.push(v); r.commenting = false; renderResults(); toast('Comment added. It will be in the report.'); });
      if ((b = $('[data-ccancel]', c))) b.addEventListener('click', function () { r.commenting = false; renderResults(); });
      $$('[data-tip]', c).forEach(function (t) { t.addEventListener('mouseenter', function () { tip(t, t.getAttribute('data-tip')); }); t.addEventListener('mouseleave', untip); });
    });
  }
  function card(r) {
    var s = S.session;
    var acts = r.discarded ? '<button class="ibtn" data-restore data-tip="Restore">' + I.restore + '</button>' :
      (r.kind === 'spelling' ? (r.requested ? '<span class="ibtn is-on" data-tip="Sent to your admin">' + I.ccheck + '</span>' : '<button class="ibtn" data-dict data-tip="Add to custom dictionary">' + I.book + '</button>') : '') +
      '<button class="ibtn" data-comment data-tip="Comment">' + I.comment + '</button><button class="ibtn ibtn--x" data-discard data-tip="Discard">' + I.x + '</button>';
    var body = r.kind === 'change' ? '<div class="rcard__body"><span class="was">' + esc(r.word) + '</span>' + I.right + '<span class="now">' + esc(r.to) + '</span></div><div class="rcard__meta"><span>' + esc(r.label) + '</span><span></span><span>Source → New (P1)</span></div>'
      : r.kind === 'graphic' ? '<div class="rcard__body"><span>' + esc(r.word) + '</span>' + I.right + '<span class="now">' + esc(r.to) + '</span></div><div class="rcard__meta"><span>' + esc(r.label) + ' · matched automatically</span></div>'
      : r.kind === 'spelling' ? '<div class="rcard__body"><span>' + esc(r.word) + '</span>' + I.right + '<span>' + esc(r.sug) + '</span></div><div class="rcard__meta"><span>Identified (P1)</span><span></span><span>Suggestions</span></div>'
      : '<div class="rcard__note">' + (s.sel === r.id ? 'UPC-A · 850018623087 · Grade A. Details open below the file.' : 'Select this card to view the barcode details') + '</div>';
    return '<div class="rcard' + (s.sel === r.id ? ' is-sel' : '') + (r.requested ? ' is-added' : '') + '" data-id="' + r.id + '" tabindex="0"><i class="rcard__dot"></i><div class="rcard__top"><b>' + r.n + '.</b>' + KIND[r.kind] + '<div class="rcard__acts">' + acts + '</div></div>' + body +
      r.comments.map(function (c) { return '<div class="rcard__said"><b>Tyler White</b> ' + esc(c) + '</div>'; }).join('') +
      (r.commenting ? '<div class="rcard__comment"><textarea placeholder="Add a comment for the report"></textarea><div><button class="btn btn--ghost" data-ccancel>Cancel</button><button class="btn btn--red" data-csave>Comment</button></div></div>' : '') + '</div>';
  }
  var tipEl;
  function tip(el, text) { untip(); var b = el.getBoundingClientRect(); tipEl = document.createElement('div'); tipEl.className = 'tip'; tipEl.textContent = text; var z = parseFloat(document.documentElement.style.zoom) || 1; tipEl.style.left = ((b.left + b.width / 2) / z) + 'px'; tipEl.style.top = (b.top / z) + 'px'; tipEl.style.position = 'fixed'; document.body.appendChild(tipEl); }
  function untip() { if (tipEl) { tipEl.remove(); tipEl = null; } }
  function requestWord(r) {
    untip();
    if (S.requests.some(function (q) { return q.word.toLowerCase() === r.word.toLowerCase(); })) { r.requested = true; renderResults(); toast('Already requested. Your admin has it.'); return; }
    r.requested = true;
    S.requests.push({ id: id(), word: r.word, dict: '', by: S.profile.first + ' ' + S.profile.last, color: '#6c5ce7', mine: true });
    log(S.profile.first + ' ' + S.profile.last, 'requested “' + r.word + '” for a custom dictionary');
    badge(); renderResults();
    toast('Your admin will be notified to add your word to a custom dictionary.');
  }

  /* Report */
  function renderReport() {
    var s = S.session, pane = $('#pane'), rp = s.report;
    var kept = s.results.filter(function (r) { return !r.discarded; }), comments = kept.reduce(function (a, r) { return a + r.comments.length; }, 0);
    pane.innerHTML = '<h2>Create a Report</h2><p class="lead">Your new document will be annotated with every result and comment that wasn’t filtered or discarded.</p>' +
      '<div class="rform"><label class="fld"><span>File Name</span><input id="rp-name" value="' + esc(rp.name) + '"></label><label class="fld"><span>Destination</span><select id="rp-dest">' + ['Download', 'Save to Library', 'Email to my team'].map(function (o) { return '<option' + (o === rp.dest ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select></label>' +
      '<label class="cb"><input type="checkbox" id="rp-app"' + (rp.append ? ' checked' : '') + '><i></i>Append Summary Report <span class="info" title="Adds a one-page summary to the front of the report">i</span></label></div>' +
      '<div class="summary"><b>' + kept.length + '</b> result' + (kept.length === 1 ? '' : 's') + ', <b>' + comments + '</b> comment' + (comments === 1 ? '' : 's') + ', <b>' + (s.results.length - kept.length) + '</b> discarded</div>' +
      '<div class="pane__foot"><button class="btn--pill btn" id="rp-go"' + (rp.name.trim() ? '' : ' disabled') + '>' + (rp.dest === 'Download' ? 'Download Report' : rp.dest === 'Save to Library' ? 'Save Report' : 'Send Report') + '</button></div>';
    $('#rp-name', pane).addEventListener('input', function (e) { rp.name = e.target.value; $('#rp-go').disabled = !rp.name.trim(); });
    $('#rp-dest', pane).addEventListener('change', function (e) { rp.dest = e.target.value; renderReport(); });
    $('#rp-app', pane).addEventListener('change', function (e) { rp.append = e.target.checked; });
    $('#rp-go', pane).addEventListener('click', function () {
      var w = $('#docwrap'), b = document.createElement('div'); b.className = 'building';
      b.innerHTML = '<div>' + I.mark + '<div>Building Report…</div></div>'; w.appendChild(b); $('#rp-go').disabled = true;
      setTimeout(function () { b.remove(); $('#rp-go').disabled = false; preview(s, rp, kept); toast(rp.dest === 'Download' ? rp.name + '.pdf downloaded' : rp.dest === 'Save to Library' ? rp.name + '.pdf saved to your library' : 'Report sent to your team'); log(S.profile.first + ' ' + S.profile.last, 'created report ' + rp.name); }, 1600);
    });
  }

  /* In-context tours (Chameleon-style): one per release, shown where the feature lives. */
  var TOURS = {
    prep: [
      ['#cmpg-row', 'New · Graphics', 'Full Page Graphics Compare', 'Verify now finds and matches every graphic for you. Turn it on to catch artwork changes, not just text.', 'right', 'tour-graphics.jpg'],
      ['#go-inspect', 'Then', 'Run every check at once', 'Text and graphics compare together, with spell check and barcodes if you need them.', 'right', 'tour-inspect.jpg']
    ],
    results: [
      ['.res-head .dd', 'New · Difference types', 'Filter by what changed', 'Content changes, graphics, spelling and barcodes each get a type, so you review the riskiest first.', 'below', 'tour-types.jpg']
    ],
    report: [
      ['#rp-go', 'New · Reports', 'Hand off a marked-up PDF', 'Every result and comment you kept lands on the artwork, ready for regulatory sign-off.', 'right', 'tour-report.jpg']
    ]
  };
  var tourEls = [];
  function endTour() { tourEls.forEach(function (e) { e.remove(); }); tourEls = []; $$('.ring-on').forEach(function (e) { e.classList.remove('ring-on'); }); }
  function tour(name, i) {
    i = i || 0; var steps = TOURS[name]; S.toured = S.toured || {};
    if (!steps || (S.toured[name] && !i) || S.noTours) return;
    S.toured[name] = true; endTour();
    var st = steps[i], el = $(st[0]); if (!el) return;
    var z = parseFloat(document.documentElement.style.zoom) || 1, b = el.getBoundingClientRect(), x, y;
    el.classList.add('ring-on');
    var bc = document.createElement('div'); bc.className = 'beacon'; bc.style.left = (b.right / z + 4) + 'px'; bc.style.top = (b.top / z + b.height / z / 2) + 'px';
    var t = document.createElement('div'); t.className = 'ttip' + (st[4] === 'below' ? ' ttip--below' : '');
    if (st[4] === 'below') { x = b.left / z; y = b.bottom / z + 12; } else { x = b.right / z + 18; y = b.top / z + b.height / z / 2 - 150; }
    var vh = innerHeight / z, vw = innerWidth / z; y = Math.max(12, Math.min(y, vh - 330)); x = Math.min(x, vw - 290);
    t.style.left = x + 'px'; t.style.top = y + 'px'; if (y !== (st[4] === 'below' ? b.bottom / z + 12 : b.top / z + b.height / z / 2 - 24)) t.classList.add('ttip--noarrow');
    if (st[4] !== 'below') { var ay = (b.top / z + b.height / z / 2) - y - 6; t.style.setProperty('--ay', Math.max(14, Math.min(ay, 300)) + 'px'); t.classList.remove('ttip--noarrow'); }
    t.innerHTML = (st[5] ? '<img class="ttip__img" src="assets/' + st[5] + '" alt="" width="560" height="240">' : '') + '<div class="ttip__k">' + st[1] + '<span>' + (i + 1) + ' of ' + steps.length + '</span></div><h4>' + st[2] + '</h4><p>' + st[3] + '</p><div class="ttip__f"><button data-tskip>Skip</button><button data-tnext>' + (i + 1 < steps.length ? 'Next' : 'Got it') + '</button></div>';
    document.body.append(bc, t); tourEls = [bc, t];
    $('[data-tskip]', t).addEventListener('click', endTour);
    $('[data-tnext]', t).addEventListener('click', function () { if (i + 1 < steps.length) tour(name, i + 1); else endTour(); });
  }

  function preview(s, rp, kept) {
    var comments = kept.reduce(function (a, r) { return a.concat(r.comments.map(function (c) { return [r.n, c]; })); }, []);
    var list = '<ol class="pdfv__list">' + kept.map(function (r) { return '<li><b>' + r.n + '</b>' + KIND[r.kind] + ': ' + esc(r.kind === 'change' || r.kind === 'graphic' ? r.word + ' → ' + r.to : r.kind === 'spelling' ? r.word + ' → ' + r.sug.split(',')[0] : 'UPC-A, grade A') + (r.comments.length ? ' <em>“' + esc(r.comments[0]) + '”</em>' : '') + '</li>'; }).join('') + '</ol>';
    modal('<div class="pdfv"><div class="pdfv__bar"><span class="pdf">PDF</span>' + esc(rp.name) + '.pdf<span style="margin-left:auto;color:var(--muted)">' + (rp.append ? '2 pages' : '1 page') + '</span><button class="ibtn" data-close aria-label="Close preview">' + I.x + '</button></div><div class="pdfv__pages">' +
      '<div class="pdfv__page pdfv__sum">' + (rp.append ? '<h4>Inspection summary</h4><p>' + esc(s.cmp ? s.src + ' → ' + s.file : s.file) + '</p><table>' + Object.keys(KIND).map(function (k) { var c = kept.filter(function (r) { return r.kind === k; }).length; return c ? '<tr><td>' + KIND[k] + '</td><td>' + c + '</td></tr>' : ''; }).join('') + '<tr><td>Comments</td><td>' + comments.length + '</td></tr></table>' : '<h4>Results</h4>') + list + '<p class="pdfv__by">Inspected by Tyler White · ' + fmt(NOW) + '</p></div>' +
      '<div class="pdfv__page pdfv__full"><div class="pdfv__art"><img src="assets/' + (s.cmp ? 'page-v4.jpg' : 'page-v3.jpg') + '" alt="">' + kept.map(function (r) { var bx = onPage(r.box); return '<i style="left:' + bx[0] + '%;top:' + bx[1] + '%;width:' + bx[2] + '%;height:' + bx[3] + '%"><b>' + r.n + '</b></i>'; }).join('') + '</div></div></div></div>', 'modal--pdf', function (m) { $('[data-close]', m).addEventListener('click', closeModal); });
  }

  /* ===================== ACCOUNT ===================== */
  function renderAccount(parts) {
    var page = parts[0] || 'settings';
    var nav = [['settings', 'Settings', I.gear], ['team', 'My Team', '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>'], ['audit', 'Audit Trail', '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h12M4 12h8M4 18h12M18 10l2 2 3-4"/></svg>'], ['tenant', 'Tenant Management', '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/></svg>'], ['dictionaries', 'Custom Dictionaries', '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3h11a2 2 0 0 1 2 2v16l-7-4-7 4V5"/></svg>']];
    app.innerHTML = '<aside class="side side--narrow acc-side"><h1>My Account</h1>' + nav.map(function (n) { return '<button class="acc-nav' + (page === n[0] ? ' is-on' : '') + '" data-go="account/' + n[0] + '">' + (n[0] === 'dictionaries' && S.requests.length ? '<i></i>' : '') + n[2] + n[1] + '</button>'; }).join('') +
      '</aside><section class="acc-main" id="acc"></section>';
    var main = $('#acc');
    if (page === 'dictionaries' && parts[1]) return renderDict(main, dictById(parts[1]));
    if (page === 'dictionaries') return renderDicts(main);
    if (page === 'settings') return renderSettings(main);
    if (page === 'audit') return renderAudit(main);
    if (page === 'team') return renderTeam(main);
    main.innerHTML = crumbs([['My Account', 'account/settings'], ['Tenant Management']]) + '<div class="acc-title">Tenant Management</div><div class="placeholder">Tenant settings aren’t part of this prototype. Try <button class="link" data-go="account/dictionaries" style="color:var(--teal);text-decoration:underline">Custom Dictionaries</button>.</div>';
  }
  function crumbs(list) { return '<div class="crumbs">' + list.map(function (c, i) { return (i ? I.pr : '') + (c[1] ? '<button data-go="' + c[1] + '">' + esc(c[0]) + '</button>' : '<span class="is-here">' + esc(c[0]) + '</span>'); }).join('') + '</div>'; }
  function renderSettings(main) {
    var p = S.profile;
    main.innerHTML = crumbs([['My Account', 'account/settings'], ['Settings']]) + '<div class="acc-title">Settings</div><div class="box prof"><div class="prof__top"><span class="avatar">UN</span><div><b>' + esc(p.first + ' ' + p.last) + '</b><small>Date joined: 19-03-2021</small></div></div><div class="box__body" style="display:flex;flex-direction:column;gap:10px"><div style="font-weight:600">Team member info</div><div class="row"><label class="fld"><span>First Name</span><input data-p="first" value="' + esc(p.first) + '"></label><label class="fld"><span>Last Name</span><input data-p="last" value="' + esc(p.last) + '"></label></div><label class="fld"><span>Email</span><input value="twhite@globalvision.co" readonly></label></div><div class="m-foot" style="border-top:1px solid var(--line)"><button class="btn btn--red" id="p-save"' + (p.dirty ? '' : ' disabled') + '>Save Changes</button></div></div>';
    $$('[data-p]', main).forEach(function (i) { i.addEventListener('input', function () { p[i.getAttribute('data-p')] = i.value; p.dirty = true; $('#p-save').disabled = false; }); });
    $('#p-save').addEventListener('click', function () { p.dirty = false; renderSettings(main); toast('Profile saved'); });
  }
  function renderTeam(main) {
    var team = [['Tyler White', 'Admin', '#6c5ce7'], ['Adam Tyler', 'Inspector', '#7c3aed'], ['Inez Swanson', 'Inspector', '#16a34a'], ['Priya Natarajan', 'Reviewer', '#ea580c']];
    main.innerHTML = crumbs([['My Account', 'account/settings'], ['My Team']]) + '<div class="acc-title">My Team</div><div class="box"><div class="box__body"><table class="tbl"><thead><tr><th>Name</th><th>Role</th><th>Last active</th></tr></thead><tbody>' + team.map(function (t, i) { return '<tr><td><span class="req-user"><span class="avatar avatar--sm" style="background:' + t[2] + '">' + t[0].split(' ').map(function (x) { return x[0]; }).join('') + '</span>' + t[0] + '</span></td><td>' + t[1] + '</td><td>' + fmt(daysAgo(i)) + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
  }
  function renderAudit(main) {
    main.innerHTML = crumbs([['My Account', 'account/settings'], ['Audit Trail']]) + '<div class="acc-title">Audit Trail</div><div class="box"><div class="box__body"><table class="tbl"><thead><tr><th style="width:160px">When</th><th style="width:180px">Who</th><th>What</th></tr></thead><tbody>' +
      S.audit.map(function (a) { return '<tr><td>' + fmt(a.t) + ' ' + String(a.t.getHours()).padStart(2, '0') + ':' + String(a.t.getMinutes()).padStart(2, '0') + '</td><td>' + esc(a.who) + '</td><td>' + esc(a.what) + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
  }

  /* Custom Dictionaries: pending requests + dictionary list */
  function renderDicts(main) {
    var u = S.ui;
    var q = u.dq.trim().toLowerCase();
    var list = S.dicts.filter(function (d) { return !q || d.name.toLowerCase().indexOf(q) > -1; });
    var key = u.dsort[0], dir = u.dsort[1];
    list.sort(function (a, b) { var va = key === 'count' ? count(a) : key === 'name' ? a.name.toLowerCase() : a[key], vb = key === 'count' ? count(b) : key === 'name' ? b.name.toLowerCase() : b[key]; return (va > vb ? 1 : va < vb ? -1 : 0) * dir; });
    var pages = Math.max(1, Math.ceil(list.length / u.dper)); if (u.dpg >= pages) u.dpg = pages - 1;
    var shown = list.slice(u.dpg * u.dper, u.dpg * u.dper + u.dper);
    var car = function (k) { return u.dsort[0] === k ? '<span class="car">' + (u.dsort[1] > 0 ? '▲' : '▼') + '</span>' : '<span class="car" style="opacity:.3">▼</span>'; };
    main.innerHTML = crumbs([['My Account', 'account/settings'], ['Custom Dictionary']]) + '<div class="acc-title acc-title--row"><span>Custom Dictionary</span><button class="btn btn--red" id="d-new">' + I.plusc + 'Create New Dictionary</button></div>' +
      '<div class="box"><div class="box__head">Pending Requests <span class="pill" style="margin-left:4px">' + S.requests.length + '</span></div><div class="box__body">' +
      (S.requests.length ? '<table class="tbl"><thead><tr><th style="width:200px">Word</th><th>Assign Dictionary</th><th>Requested by</th><th class="r" style="width:90px">Actions</th></tr></thead><tbody>' +
        S.requests.map(function (r) {
          return '<tr data-r="' + r.id + '"' + (r.mine ? ' class="is-new"' : '') + '><td style="font-weight:600">' + esc(r.word) + '</td><td><select class="sel" data-assign aria-label="Assign a dictionary for ' + esc(r.word) + '"><option value="">-- Select a dictionary --</option>' + S.dicts.map(function (d) { return '<option value="' + d.id + '"' + (r.dict === d.id ? ' selected' : '') + '>' + esc(d.name) + '</option>'; }).join('') + '</select></td>' +
            '<td><span class="req-user"><span class="avatar avatar--sm" style="background:' + r.color + '">' + r.by.split(' ').map(function (x) { return x[0]; }).join('') + '</span>' + esc(r.by) + '</span></td><td class="r"><span class="acts"><button data-reject aria-label="Reject ' + esc(r.word) + '" title="Reject">' + I.x + '</button><button data-approve aria-label="Approve ' + esc(r.word) + '" title="' + (r.dict ? 'Add to dictionary' : 'Pick a dictionary first') + '"' + (r.dict ? '' : ' disabled') + '>' + I.check + '</button></span></td></tr>';
        }).join('') + '</tbody></table>' : '<div class="empty" style="padding:24px"><b>All caught up</b>New word requests from your inspectors land here.</div>') + '</div></div>' +
      '<div class="box"><div class="box__body"><label class="search" style="margin-bottom:10px">' + I.search + '<input id="d-q" placeholder="Search Dictionaries" value="' + esc(u.dq) + '"></label>' +
      '<table class="tbl"><thead><tr><th class="sort" data-sort="name">Dictionaries' + car('name') + '</th><th class="sort" data-sort="count">Word Count' + car('count') + '</th><th class="sort" data-sort="created">Date Created' + car('created') + '</th><th class="sort" data-sort="edited">Last Edited' + car('edited') + '</th><th class="more">Actions</th></tr></thead><tbody>' +
      (shown.length ? shown.map(function (d) { return '<tr class="is-link" data-d="' + d.id + '"><td>' + esc(d.name) + '</td><td>' + count(d) + '</td><td>' + fmt(d.created) + '</td><td>' + fmt(d.edited) + '</td><td class="more"><span class="dd"><button class="ibtn" data-menu="dm-' + d.id + '" aria-label="Actions for ' + esc(d.name) + '">' + I.more + '</button><div class="menu menu--right" id="dm-' + d.id + '"><button data-open="' + d.id + '">Open</button><button data-ren="' + d.id + '">' + I.pencil + 'Rename</button><button class="danger" data-del="' + d.id + '">' + I.trash + 'Delete</button></div></span></td></tr>'; }).join('')
        : '<tr><td colspan="5" class="empty" style="height:80px">No dictionaries match “' + esc(u.dq) + '”</td></tr>') + '</tbody></table>' + pager('d', u.dper, [4, 10], u.dpg, pages, list.length) + '</div></div>';

    var again = function () { renderDicts(main); };
    $('#d-new').addEventListener('click', function () { nameModal('Create New Dictionary', '', 'Create', function (name) { var d = { id: id(), name: name, words: [], extra: 0, created: new Date(), edited: new Date() }; S.dicts.push(d); log(S.profile.first + ' ' + S.profile.last, 'created dictionary ' + name); toast('Dictionary “' + name + '” created'); go('account/dictionaries/' + d.id); }); });
    $$('tr[data-r]', main).forEach(function (tr) {
      var r = S.requests.filter(function (x) { return x.id === tr.getAttribute('data-r'); })[0];
      $('[data-assign]', tr).addEventListener('change', function (e) { r.dict = e.target.value; $('[data-approve]', tr).disabled = !r.dict; });
      $('[data-reject]', tr).addEventListener('click', function () { S.requests = S.requests.filter(function (x) { return x !== r; }); log(S.profile.first + ' ' + S.profile.last, 'rejected “' + r.word + '”'); badge(); again(); toast('“' + r.word + '” rejected. ' + r.by.split(' ')[0] + ' will be notified.'); });
      $('[data-approve]', tr).addEventListener('click', function () {
        var d = dictById(r.dict); addWords(d, [r.word]);
        S.requests = S.requests.filter(function (x) { return x !== r; });
        log(S.profile.first + ' ' + S.profile.last, 'added “' + r.word + '” to ' + d.name);
        badge(); again(); toast('“' + r.word + '” added to ' + d.name + '. It won’t be flagged when ' + d.name + ' is selected.');
      });
    });
    var qi = $('#d-q'); qi.addEventListener('input', function () { u.dq = qi.value; u.dpg = 0; again(); var n = $('#d-q'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); });
    $$('th[data-sort]', main).forEach(function (th) { th.addEventListener('click', function () { var k = th.getAttribute('data-sort'); u.dsort = [k, u.dsort[0] === k ? -u.dsort[1] : 1]; again(); }); });
    $$('tr[data-d]', main).forEach(function (tr) { tr.addEventListener('click', function (e) { if (e.target.closest('.more')) return; go('account/dictionaries/' + tr.getAttribute('data-d')); }); });
    $$('[data-open]', main).forEach(function (b) { b.addEventListener('click', function () { go('account/dictionaries/' + b.getAttribute('data-open')); }); });
    $$('[data-ren]', main).forEach(function (b) { b.addEventListener('click', function () { var d = dictById(b.getAttribute('data-ren')); closeMenus(); nameModal('Rename dictionary', d.name, 'Save', function (n) { d.name = n; d.edited = new Date(); again(); toast('Renamed to “' + n + '”'); }); }); });
    $$('[data-del]', main).forEach(function (b) { b.addEventListener('click', function () { var d = dictById(b.getAttribute('data-del')); closeMenus(); confirmBox('Delete “' + d.name + '”?', count(d) + ' words will be removed. Inspections that used it will flag those words again.', 'Delete', function () { S.dicts = S.dicts.filter(function (x) { return x !== d; }); if (S.session) S.session.dicts = S.session.dicts.filter(function (k) { return k !== d.id; }); S.requests.forEach(function (r) { if (r.dict === d.id) r.dict = ''; }); again(); toast('Dictionary deleted'); }); }); });
    bindPager(main, 'd', function (per, pg) { u.dper = per; u.dpg = pg; again(); });
  }
  function pager(k, per, opts, pg, pages, total) {
    return '<div class="pager">Rows per page: <select class="sel" data-' + k + 'per aria-label="Rows per page">' + opts.map(function (o) { return '<option' + (o === per ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select><span>' + (total ? pg * per + 1 : 0) + '-' + Math.min(total, pg * per + per) + ' of ' + total + '</span><button data-' + k + 'prev aria-label="Previous page"' + (pg === 0 ? ' disabled' : '') + '>' + I.pl + '</button><button data-' + k + 'next aria-label="Next page"' + (pg >= pages - 1 ? ' disabled' : '') + '>' + I.pr + '</button></div>';
  }
  function bindPager(root, k, fn) {
    var sel = $('[data-' + k + 'per]', root), per = +sel.value, pg = k === 'd' ? S.ui.dpg : S.ui.wpg;
    sel.addEventListener('change', function () { fn(+sel.value, 0); });
    $('[data-' + k + 'prev]', root).addEventListener('click', function () { fn(per, pg - 1); });
    $('[data-' + k + 'next]', root).addEventListener('click', function () { fn(per, pg + 1); });
  }
  function addWords(d, words) {
    var added = 0, dup = 0;
    words.forEach(function (w) { w = w.trim(); if (!w) return; if (d.words.some(function (x) { return x.w.toLowerCase() === w.toLowerCase(); })) { dup++; return; } d.words.unshift({ id: id(), w: w, edited: new Date(), fresh: true }); added++; });
    if (added) d.edited = new Date();
    return { added: added, dup: dup };
  }

  /* One dictionary */
  function renderDict(main, d) {
    if (!d) return go('account/dictionaries');
    var u = S.ui, q = u.wq.trim().toLowerCase();
    var list = d.words.filter(function (x) { return !q || x.w.toLowerCase().indexOf(q) > -1; });
    list.sort(function (a, b) { var va = u.wsort[0] === 'w' ? a.w.toLowerCase() : a.edited, vb = u.wsort[0] === 'w' ? b.w.toLowerCase() : b.edited; return (va > vb ? 1 : va < vb ? -1 : 0) * u.wsort[1]; });
    list.sort(function (a, b) { return (b.fresh ? 1 : 0) - (a.fresh ? 1 : 0); });
    var total = list.length + (q ? 0 : Math.max(0, d.extra));
    var pages = Math.max(1, Math.ceil(total / u.wper)); if (u.wpg >= pages) u.wpg = pages - 1;
    var shown = list.slice(u.wpg * u.wper, u.wpg * u.wper + u.wper);
    var exact = d.words.some(function (x) { return x.w.toLowerCase() === q; });
    var car = function (k) { return u.wsort[0] === k ? '<span class="car">' + (u.wsort[1] > 0 ? '▲' : '▼') + '</span>' : '<span class="car" style="opacity:.3">▼</span>'; };
    var title = u.renaming ? '<span class="rename"><input id="rn" value="' + esc(d.name) + '" aria-label="Dictionary name"><button class="btn btn--icon" id="rn-ok" aria-label="Save name">' + I.check + '</button></span>'
      : '<span>' + esc(d.name) + '</span><button class="ibtn" id="rn-go" aria-label="Rename dictionary">' + I.pencil + '</button>';
    var head = '<div class="crumbs"><button data-go="account/dictionaries" aria-label="Back">' + I.left + '</button><button data-go="account/settings">My Account</button>' + I.pr + '<button data-go="account/dictionaries"><b>Custom Dictionary</b></button>' + I.pr + '<span class="is-here">' + esc(d.name) + '</span></div><div class="acc-title" style="margin-left:26px">' + title + '</div>';
    var tabs = '<div class="wl-head"><span>Word list <span style="color:var(--dim);font-weight:400;margin-left:6px">' + count(d) + ' words</span></span><div class="seg seg--light"><button aria-pressed="' + (u.wmode === 'edit') + '" data-wm="edit">' + I.pencil + 'Edit</button><button aria-pressed="' + (u.wmode === 'bulk') + '" data-wm="bulk">' + I.bulk + 'Bulk Upload</button></div><span></span></div>';
    var body;
    if (u.wmode === 'bulk') {
      body = '<div class="box__body bulk"><div class="bulk__wrap"><span>Enter words</span><textarea id="bulk" placeholder="Separate words with commas or new lines"></textarea></div><div class="bulk__foot"><span id="bulk-n">0 words ready</span><button class="btn btn--red" id="bulk-save" disabled>Save</button></div></div>';
    } else {
      body = '<div class="wl-tools"><label class="search">' + I.search + '<input id="w-q" placeholder="Search for a word" value="' + esc(u.wq) + '">' + (q && !exact ? '<button class="search__add" id="w-addq">' + I.plus + 'add the word “' + esc(u.wq.trim()) + '”</button>' : '') + '</label><button class="btn btn--red btn--icon" id="w-add" aria-label="Add a word">' + I.plus + '</button></div>' +
        '<div class="box__body" style="padding-top:0"><table class="tbl"><thead><tr><th class="sort" data-ws="w">Word' + car('w') + '</th><th class="sort r" data-ws="edited" style="width:160px">Last Edited' + car('edited') + '</th><th class="more">Actions</th></tr></thead><tbody>' +
        (u.adding ? '<tr class="addrow"><td><input id="w-new" placeholder="Type a word" aria-label="New word"></td><td></td><td class="r" style="white-space:nowrap"><button class="btn btn--ghost" id="w-cancel">Cancel</button> <button class="btn btn--red" id="w-ok">Confirm</button></td></tr>' : '') +
        (shown.length ? shown.map(function (x) {
          if (u.editing === x.id) return '<tr class="addrow"><td><input id="w-edit" value="' + esc(x.w) + '" aria-label="Edit word"></td><td></td><td class="r" style="white-space:nowrap"><button class="btn btn--ghost" id="w-ecancel">Cancel</button> <button class="btn btn--red" id="w-eok">Save</button></td></tr>';
          return '<tr' + (x.fresh ? ' class="is-new"' : '') + '><td>' + esc(x.w) + '</td><td class="r">' + fmt(x.edited) + '</td><td class="more"><span class="dd"><button class="ibtn" data-menu="wm-' + x.id + '" aria-label="Actions for ' + esc(x.w) + '">' + I.more + '</button><div class="menu menu--right" id="wm-' + x.id + '"><button data-we="' + x.id + '">' + I.pencil + 'Edit</button><button class="danger" data-wd="' + x.id + '">' + I.trash + 'Delete</button></div></span></td></tr>';
        }).join('') : (u.adding ? '' : '<tr><td colspan="3" style="height:220px"></td></tr>')) +
        '</tbody></table>' + pager('w', u.wper, [10, 25], u.wpg, pages, total) + '</div>';
    }
    main.innerHTML = head + '<div class="box">' + tabs + body + '</div>';
    d.words.forEach(function (x) { delete x.fresh; });
    var again = function () { renderDict(main, d); };
    var me = S.profile.first + ' ' + S.profile.last;
    if (u.renaming) {
      var rn = $('#rn'); rn.focus(); rn.select();
      var save = function () { var v = rn.value.trim(); if (!v) { toast('Name can’t be empty', true); return; } d.name = v; d.edited = new Date(); u.renaming = false; again(); toast('Saved'); };
      $('#rn-ok').addEventListener('click', save); rn.addEventListener('keydown', function (e) { if (e.key === 'Enter') save(); if (e.key === 'Escape') { u.renaming = false; again(); } });
    } else $('#rn-go').addEventListener('click', function () { u.renaming = true; again(); });
    $$('[data-wm]', main).forEach(function (b) { b.addEventListener('click', function () { u.wmode = b.getAttribute('data-wm'); u.adding = false; u.editing = null; again(); }); });
    if (u.wmode === 'bulk') {
      var ta = $('#bulk'), parse = function () { return ta.value.split(/[,\n]/).map(function (x) { return x.trim(); }).filter(Boolean); };
      ta.addEventListener('input', function () { var n = parse().length; $('#bulk-n').textContent = n + ' word' + (n === 1 ? '' : 's') + ' ready'; $('#bulk-save').disabled = !n; });
      $('#bulk-save').addEventListener('click', function () { var r = addWords(d, parse()); log(me, 'bulk uploaded ' + r.added + ' words to ' + d.name); u.wmode = 'edit'; u.wpg = 0; again(); toast(r.added + ' word' + (r.added === 1 ? '' : 's') + ' added' + (r.dup ? ', ' + r.dup + ' duplicate' + (r.dup === 1 ? '' : 's') + ' skipped' : '')); });
      ta.focus();
      return;
    }
    var wq = $('#w-q'); wq.addEventListener('input', function () { u.wq = wq.value; u.wpg = 0; again(); var n = $('#w-q'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); });
    var addOne = function (w) { w = w.trim(); if (!w) { toast('Type a word first', true); return false; } var r = addWords(d, [w]); if (!r.added) { toast('“' + w + '” is already in ' + d.name, true); return false; } log(me, 'added “' + w + '” to ' + d.name); toast('“' + w + '” added to ' + d.name); return true; };
    var aq = $('#w-addq'); if (aq) aq.addEventListener('mousedown', function (e) { e.preventDefault(); if (addOne(u.wq)) { u.wq = ''; u.wpg = 0; again(); } });
    wq.addEventListener('keydown', function (e) { if (e.key === 'Enter' && u.wq.trim() && !exact) { if (addOne(u.wq)) { u.wq = ''; again(); } } });
    $('#w-add').addEventListener('click', function () { u.adding = true; u.editing = null; u.wpg = 0; again(); $('#w-new').focus(); });
    if (u.adding) {
      var ni = $('#w-new'), ok = function () { if (addOne(ni.value)) { u.adding = false; again(); } };
      $('#w-ok').addEventListener('click', ok); $('#w-cancel').addEventListener('click', function () { u.adding = false; again(); });
      ni.addEventListener('keydown', function (e) { if (e.key === 'Enter') ok(); if (e.key === 'Escape') { u.adding = false; again(); } });
    }
    if (u.editing) {
      var ei = $('#w-edit'), x = d.words.filter(function (w) { return w.id === u.editing; })[0];
      var eok = function () { var v = ei.value.trim(); if (!v) return; if (d.words.some(function (w) { return w !== x && w.w.toLowerCase() === v.toLowerCase(); })) { toast('“' + v + '” is already in ' + d.name, true); return; } x.w = v; x.edited = new Date(); u.editing = null; again(); toast('Word updated'); };
      ei.focus(); ei.select(); $('#w-eok').addEventListener('click', eok); $('#w-ecancel').addEventListener('click', function () { u.editing = null; again(); });
      ei.addEventListener('keydown', function (e) { if (e.key === 'Enter') eok(); if (e.key === 'Escape') { u.editing = null; again(); } });
    }
    $$('[data-we]', main).forEach(function (b) { b.addEventListener('click', function () { u.editing = b.getAttribute('data-we'); u.adding = false; again(); }); });
    $$('[data-wd]', main).forEach(function (b) { b.addEventListener('click', function () { var x = d.words.filter(function (w) { return w.id === b.getAttribute('data-wd'); })[0]; d.words = d.words.filter(function (w) { return w !== x; }); d.edited = new Date(); log(me, 'removed “' + x.w + '” from ' + d.name); again(); toast('“' + x.w + '” removed'); }); });
    $$('th[data-ws]', main).forEach(function (th) { th.addEventListener('click', function () { var k = th.getAttribute('data-ws'); u.wsort = [k, u.wsort[0] === k ? -u.wsort[1] : 1]; again(); }); });
    bindPager(main, 'w', function (per, pg) { u.wper = per; u.wpg = pg; again(); });
  }

  /* Small modals */
  function nameModal(title, value, cta, fn) {
    modal('<div class="m-body"><h3>' + esc(title) + '</h3><label class="fld" style="margin-top:12px"><span>Dictionary name</span><input id="nm" value="' + esc(value) + '" placeholder="e.g. OZO Brand Words"></label></div><div class="m-foot"><button class="btn" data-c>Cancel</button><button class="btn btn--red" data-ok' + (value ? '' : ' disabled') + '>' + cta + '</button></div>', '', function (m) {
      var i = $('#nm', m); setTimeout(function () { i.focus(); i.select(); }, 60);
      var ok = function () { var v = i.value.trim(); if (!v) return; if (S.dicts.some(function (d) { return d.name.toLowerCase() === v.toLowerCase() && d.name !== value; })) { toast('A dictionary with that name already exists', true); return; } closeModal(); fn(v); };
      i.addEventListener('input', function () { $('[data-ok]', m).disabled = !i.value.trim(); });
      i.addEventListener('keydown', function (e) { if (e.key === 'Enter') ok(); });
      $('[data-c]', m).addEventListener('click', closeModal); $('[data-ok]', m).addEventListener('click', ok);
    });
  }
  function confirmBox(title, text, cta, fn) {
    modal('<div class="m-body"><h3>' + esc(title) + '</h3><p>' + esc(text) + '</p></div><div class="m-foot"><button class="btn" data-c>Cancel</button><button class="btn btn--red" data-ok>' + esc(cta) + '</button></div>', '', function (m) {
      $('[data-c]', m).addEventListener('click', closeModal); $('[data-ok]', m).addEventListener('click', function () { closeModal(); fn(); });
    });
  }

  /* ---------- Keyboard + boot ---------- */
  function restart() { S = fresh(); accOpen = { set: true, lay: false, pg: false }; closeModal(); go('home'); toast('Prototype reset'); }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if ($$('.menu.is-open').length) closeMenus(); else if ($('#scrim').classList.contains('is-on')) { if (!$('.modal--release')) closeModal(); else { S.releaseSeen = true; closeModal(); } } return; }
    if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.key === 'h' || e.key === 'H') $('#rec').classList.toggle('is-hidden');
    if (e.key === 'r' || e.key === 'R') restart();
  });
  var qs = new URLSearchParams(location.search);
  if (qs.has('clean')) $('#rec').classList.add('is-hidden');
  if (qs.has('norelease')) S.releaseSeen = true;
  render();
})();
