/* Notch payment portal prototype: supplier dashboard ⇄ customer portal, one shared state. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var money = function (n) { return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };

  /* ---------- Icons ---------- */
  var IC = {
    chev: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
    search: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    more: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>',
    x: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    plus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    left: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
    right: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
    circle: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/></svg>',
    check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    info: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
    card: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>',
    trash: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>',
    mail: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    pay: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
    flag: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 22V4h12l-2 4 2 4H4"/></svg>',
    edit: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
    bell: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>',
    warn: '<svg width="18" height="18" viewBox="0 0 24 24" fill="#C4321C"><path d="M12 3 1.5 21h21L12 3zm1 14h-2v-2h2v2zm0-4h-2V9h2v4z"/></svg>'
  };
  function brandIcon(b) {
    if (b === 'amex') return '<svg width="24" height="16" viewBox="0 0 24 16"><rect width="24" height="16" rx="2" fill="#2E77BC"/><text x="12" y="10.5" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5.2" fill="#fff">AMEX</text></svg>';
    if (b === 'visa') return '<svg width="24" height="16" viewBox="0 0 24 16"><rect x=".5" y=".5" width="23" height="15" rx="2" fill="#fff" stroke="#D9D9D9"/><text x="12" y="10.5" text-anchor="middle" font-family="Arial" font-weight="700" font-style="italic" font-size="6.5" fill="#1A1F71">VISA</text></svg>';
    if (b === 'mc') return '<svg width="24" height="16" viewBox="0 0 24 16"><rect x=".5" y=".5" width="23" height="15" rx="2" fill="#fff" stroke="#EEE"/><circle cx="9.5" cy="8" r="4.2" fill="#EB001B"/><circle cx="14.5" cy="8" r="4.2" fill="#F79E1B" fill-opacity=".9"/></svg>';
    return '<svg width="24" height="16" viewBox="0 0 24 16"><rect x=".5" y=".5" width="23" height="15" rx="2" fill="#fff" stroke="#EEE"/><circle cx="12" cy="8" r="5" fill="#117ACA"/><rect x="10" y="6" width="4" height="4" fill="#fff"/></svg>';
  }
  var brandName = { visa: 'Visa', mc: 'Mastercard', amex: 'American Express', bank: 'Chase' };

  /* ---------- Dates (relative to today, so recordings never look stale) ---------- */
  var NOW = new Date(); NOW.setHours(12, 0, 0, 0);
  var MM = NOW.getMonth() + 1, YY = NOW.getFullYear() % 100;
  function day(off) { var d = new Date(NOW); d.setDate(d.getDate() + off); return d; }
  function fmtDate(d) { return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
  function expired(exp) { if (!exp) return false; var p = exp.split('/'); var m = +p[0], y = +p[1]; return y < YY || (y === YY && m < MM); }
  var uid = 0; function id() { return 'id' + (++uid); }

  /* ---------- State ---------- */
  var S;
  var JUICE = 'Juice Concepts';
  function fresh() {
    uid = 0;
    var customers = [
      ['Pizzeria Libretto', 0, 0, [], false, 'twhite@pizzerialibretto.com'],
      ['Wile E. Coyote', 500, 500, [{ b: 'amex', l: '8399', e: '09/23' }, { b: 'visa', l: '1234', e: '03/28', def: true }, { b: 'amex', l: '4321', e: '12/27', pref: true }], false, 'wile@acme.co'],
      ['The Spicy Spoon', 500, 500, [], false, 'ops@spicyspoon.ca'],
      ['Bistro Bliss', 500, 0, [{ b: 'amex', l: '8399', e: '03/28', def: true }], true, 'ap@bistrobliss.com'],
      ['Savory Symphony', 750, 120, [{ b: 'amex', l: '8399', e: '03/28', def: true }], true, 'billing@savorysymphony.com'],
      ['Rustic Roots', 320, 0, [{ b: 'amex', l: '8399', e: '03/28', def: true }], true, 'hello@rusticroots.ca'],
      ['The Urban Oven', 910, 300, [{ b: 'amex', l: '8399', e: '03/28', def: true }], true, 'urban@oven.co'],
      ['Green Fork Cafe', 210, 0, [], false, 'gfc@greenfork.ca'],
      ['Harbour Noodle Bar', 1800, 640, [{ b: 'mc', l: '5521', e: '07/27', def: true }], false, 'ap@harbournoodle.com'],
      ['Maple and Ash', 0, 0, [], false, 'books@mapleandash.ca'],
      ['Olive Branch Deli', 430, 430, [{ b: 'visa', l: '7781', e: '11/24', def: true }], false, 'deli@olivebranch.ca'],
      ['Sunset Bistro', 1120, 0, [{ b: 'bank', l: '6789', e: '', def: true }], true, 'pay@sunsetbistro.com']
    ].map(function (c) {
      return { id: id(), name: c[0], open: c[1], overdue: c[2], methods: c[3].map(function (m) { return { id: id(), b: m.b, l: m.l, e: m.e, def: !!m.def, pref: !!m.pref }; }),
        autopay: c[4], chargeOn: 'Due date', autopayMethod: null, email: c[5], invited: false, excluded: false, onIssue: true };
    });
    // [supplier, total, issue offset, due offset, credit]
    var seed = [
      [JUICE, 324.32, -14, 2, 0], [JUICE, 512.10, -11, 6, 0], [JUICE, 404.08, -9, 8, 0],
      ['Brothers foodservice (Austin)', 324.32, -22, -6, 0], ['McCarney Produce', 189.40, -12, 3, 0],
      ['Sirna & Sons', 742.00, -17, -2, 60], ['Brothers Produce - Houston', 324.32, -10, 5, 0],
      ['Brothers Produce - Houston', 268.75, -8, 7, 0], ['Rainhard Brewing', 332.26, -11, 4, 71.55],
      ['Rainhard Brewing', 332.26, -24, -9, 0], ['Rowe Beef', 927.62, -7, 9, 250.41], ['Rowe Beef', 927.62, -27, -11, 0]
    ];
    var bills = seed.map(function (b, i) { return { id: id(), sup: b[0], total: b[1], issue: day(b[2]), due: day(b[3]), credit: b[4], status: 'open', num: String(6565956 + i * 37).padStart(8, '0'), pm: null }; });
    var supNames = bills.map(function (b) { return b.sup; }).filter(function (v, i, a) { return a.indexOf(v) === i; });
    var suppliers = supNames.map(function (n) { return { id: id(), name: n, enabled: {}, vendorDefault: null, autopay: false }; });
    var lib = customers[0];
    lib.open = bills.filter(function (b) { return b.sup === JUICE; }).reduce(function (a, b) { return a + b.total; }, 0);
    return {
      customers: customers, bills: bills, suppliers: suppliers, wallet: [],
      signedUp: false, invited: false,
      sup: { page: 'customers', q: '', fPm: 'all', fAp: 'all', sort: 'name', pg: 0, sel: {}, notifTab: 'default', notif: { autopay: true, reminders: true, dueDate: true, before: true, beforeWhen: '1 day before due date' } },
      por: { page: 'bills', q: '', fStatus: 'all', fSup: 'all', fDue: 'all', sort: 'due', sel: {}, setTab: 'general', sq: '', sFpm: 'all', sFap: 'all', sSort: 'name',
        general: { biz: 'Pizzeria Libretto', email: 'twhite@pizzerialibretto.com', first: 'Tyler', last: 'White', street: '221 Ossington Ave', unit: '2', country: 'Canada', city: 'Toronto', prov: 'ON', currency: 'CAD' }, dirty: false }
    };
  }
  S = fresh();
  function libretto() { return S.customers[0]; }
  function juice() { return S.suppliers.filter(function (s) { return s.name === JUICE; })[0]; }
  function byId(list, k) { return list.filter(function (x) { return x.id === k; })[0]; }
  function defaultOf(list) { return list.filter(function (m) { return m.def; })[0] || null; }
  // The payer's wallet is exactly what Juice Concepts sees on its "Pizzeria Libretto" customer record.
  function syncToSupplier() { var c = libretto(); c.methods = S.wallet.map(function (w) { return { id: w.id, b: w.b, l: w.l, e: w.e, def: w.def, pref: w.def }; }); }
  function syncLibrettoBalance() { var c = libretto(), open = S.bills.filter(function (b) { return b.sup === JUICE && b.status !== 'paid'; }); c.open = open.reduce(function (a, b) { return a + b.total; }, 0); c.overdue = open.filter(function (b) { return billStatus(b) === 'overdue'; }).reduce(function (a, b) { return a + b.total; }, 0); }
  function pmLabel(m) { return m ? '<span class="pm">' + brandIcon(m.b) + '•••• ' + esc(m.l) + '</span>' : ''; }
  function expBadge(e) { return e ? '<span class="badge badge--sm ' + (expired(e) ? 'badge--red' : '') + '">Exp: ' + esc(e) + '</span>' : ''; }

  /* ---------- Generic UI ---------- */
  var toastT;
  function toast(msg) { $('#toast-text').textContent = msg; var t = $('#toast'); t.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('is-on'); }, 3200); }
  function closeMenus(except) { $$('.menu.is-open').forEach(function (m) { if (m !== except) m.classList.remove('is-open'); }); }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-menu]');
    if (t) { var m = document.getElementById(t.getAttribute('data-menu')); var open = !m.classList.contains('is-open'); closeMenus(); if (open) m.classList.add('is-open'); return; }
    if (!e.target.closest('.menu')) closeMenus();
    var tt = e.target.closest('[data-toast]'); if (tt) toast(tt.getAttribute('data-toast'));
    var j = e.target.closest('[data-jump]'); if (j) { var to = j.getAttribute('data-jump'); if (to === 'restart') restart(); else show(to); }
  });
  function dropdown(idName, label, options, value, active) {
    return '<div class="dd"><button class="chip' + (active ? ' is-active' : '') + '" data-menu="' + idName + '" aria-haspopup="menu">' + esc(label) + ' ' + IC.chev + '</button><div class="menu" id="' + idName + '" role="menu">' +
      options.map(function (o) { return '<button role="menuitemradio" aria-checked="' + (o[0] === value) + '" data-val="' + esc(o[0]) + '">' + esc(o[1]) + '</button>'; }).join('') + '</div></div>';
  }
  function bindDropdown(root, idName, fn) { var m = root.querySelector('#' + idName); if (!m) return; m.addEventListener('click', function (e) { var b = e.target.closest('[data-val]'); if (!b) return; m.classList.remove('is-open'); fn(b.getAttribute('data-val')); }); }
  function bindSearch(main, sel, set, rerender) {
    var qi = $(sel, main);
    qi.addEventListener('input', function () { set(qi.value); rerender(); var n = $(sel, main); n.focus(); n.setSelectionRange(n.value.length, n.value.length); });
  }
  function cbx(attrs, checked, label) { return '<span class="cbx" role="checkbox" tabindex="0" aria-label="' + esc(label) + '" ' + attrs + ' aria-checked="' + checked + '"></span>'; }

  /* Modals */
  function modal(idName) {
    $$('#scrim .modal').forEach(function (m) { m.classList.toggle('is-on', m.id === idName); });
    $('#scrim').classList.toggle('is-on', !!idName);
  }
  function modalOpen(idName) { return $('#' + idName).classList.contains('is-on'); }
  $('#scrim').addEventListener('click', function (e) {
    if (e.target.closest('[data-dismiss]')) { modal(null); return; }
    if (e.target.closest('[data-back]')) { modal('m-setup'); return; }
    var go = e.target.closest('[data-modal]'); if (go) { modal(go.getAttribute('data-modal')); return; }
    if (e.target === e.currentTarget) {
      if (modalOpen('m-setup')) $('#setup-close').click();
      else if (modalOpen('m-overview') || modalOpen('m-confirm')) modal(null);
    }
  });
  $('[data-goto-wallet]').addEventListener('click', function () { modal(null); S.por.page = 'settings'; S.por.setTab = 'wallet'; renderPortal(); });

  /* Drawer */
  function drawer(paint) { var d = $('#drawer'); paint(d); d.classList.add('is-on'); $('#dscrim').classList.add('is-on'); }
  function closeDrawer() { $('#drawer').classList.remove('is-on'); $('#dscrim').classList.remove('is-on'); }
  $('#dscrim').addEventListener('click', closeDrawer);

  /* Bulk action bar */
  function abar(html, bind) { var a = $('#abar'); if (!html) { a.classList.remove('is-on'); return; } a.innerHTML = html; a.classList.add('is-on'); bind(a); }

  /* ---------- Add a payment method (shared by first-run, wallet, supplier drawer, pay) ---------- */
  var setupCtx = { required: false, onDone: null }, method = null;
  function openSetup(required, onDone) {
    setupCtx = { required: required, onDone: onDone || null }; method = null;
    $$('.opt').forEach(function (o) { o.setAttribute('aria-checked', 'false'); });
    $('#configure').disabled = true; $('#card-num').value = ''; $('#card-exp').value = ''; $('#card-save').disabled = true; cardBrand();
    $('#setup-close').setAttribute('aria-label', required ? 'Payment method required' : 'Close');
    modal('m-setup');
  }
  $$('.opt').forEach(function (o) { o.addEventListener('click', function () { method = o.getAttribute('data-method'); $$('.opt').forEach(function (x) { x.setAttribute('aria-checked', x === o ? 'true' : 'false'); }); $('#configure').disabled = false; }); });
  $('#configure').addEventListener('click', function () { modal(method === 'bank' ? 'm-stripe' : 'm-card'); if (method === 'card') setTimeout(function () { $('#card-num').focus(); }, 300); });
  $('#setup-close').addEventListener('click', function () {
    if (setupCtx.required) { var m = $('#m-setup'); m.classList.remove('shake'); void m.offsetWidth; m.classList.add('shake'); return; }
    modal(null);
  });
  function detectBrand(d) { return /^3[47]/.test(d) ? 'amex' : /^5[1-5]|^2[2-7]/.test(d) ? 'mc' : 'visa'; }
  function cardBrand() { $('#card-brand').innerHTML = brandIcon(detectBrand($('#card-num').value.replace(/\D/g, ''))); }
  function cardOk() { var n = $('#card-num').value.replace(/\D/g, ''), x = $('#card-exp').value.replace(/\D/g, ''); var m = +x.slice(0, 2); $('#card-save').disabled = n.length < 15 || x.length < 7 || m < 1 || m > 12; }
  $('#card-num').addEventListener('input', function (e) { var d = e.target.value.replace(/\D/g, '').slice(0, 16); e.target.value = d.replace(/(.{4})/g, '$1 ').trim(); cardBrand(); cardOk(); });
  $('#card-exp').addEventListener('input', function (e) { var d = e.target.value.replace(/\D/g, '').slice(0, 7), o = d.slice(0, 2); if (d.length > 2) o += ' / ' + d.slice(2, 4); if (d.length > 4) o += ' / ' + d.slice(4); e.target.value = o; cardOk(); });
  $('#card-save').addEventListener('click', function () { var n = $('#card-num').value.replace(/\D/g, ''), x = $('#card-exp').value.replace(/\D/g, ''); addMethod({ b: detectBrand(n), l: n.slice(-4), e: x.slice(0, 2) + '/' + x.slice(2, 4) }); });
  $('#pad-agree').addEventListener('click', function () { addMethod({ b: 'bank', l: '6789', e: '' }); });
  $('#pad-date').textContent = (NOW.getMonth() + 1) + '/' + NOW.getDate() + '/' + NOW.getFullYear();
  function addMethod(m) {
    var first = S.wallet.length === 0;
    S.wallet.push({ id: id(), b: m.b, l: m.l, e: m.e, def: first });
    syncToSupplier(); modal(null);
    toast(first ? 'You’ve successfully attached your pre-authorized payment method' : brandName[m.b] + ' •••• ' + m.l + ' added to your wallet');
    var cb = setupCtx.onDone; setupCtx = { required: false, onDone: null };
    renderPortal(); if (cb) setTimeout(cb, 450);
  }

  /* ===================================================
     SUPPLIER DASHBOARD (Juice Concepts, the collector)
     =================================================== */
  var PER = 8;
  function renderSupplier() {
    $$('#s-supplier [data-sup-page]').forEach(function (b) { b.classList.toggle('is-on', b.getAttribute('data-sup-page') === S.sup.page); });
    if (current !== 'supplier') return;
    var main = $('#sup-main'); abar(null); main.scrollTop = 0;
    if (S.sup.page === 'customers') return renderCustomers(main);
    if (S.sup.page === 'notifications') return renderNotifications(main);
    var titles = { home: 'Home', invoices: 'Invoices', payouts: 'Payouts', settings: 'Settings' };
    main.innerHTML = '<div class="page"><h1 class="h1">' + titles[S.sup.page] + '</h1><div class="placeholder">This area isn’t part of the payment portal prototype. Head to <a class="link" data-go-cust>Customers</a> to invite customers and manage AutoPay.</div></div>';
    main.querySelector('[data-go-cust]').addEventListener('click', function () { S.sup.page = 'customers'; renderSupplier(); });
  }
  function supList() {
    var s = S.sup, q = s.q.trim().toLowerCase();
    var list = S.customers.filter(function (c) {
      if (q && c.name.toLowerCase().indexOf(q) < 0 && c.email.toLowerCase().indexOf(q) < 0) return false;
      if (s.fPm === 'has' && !c.methods.length) return false;
      if (s.fPm === 'none' && c.methods.length) return false;
      if (s.fPm === 'expired' && !c.methods.some(function (m) { return expired(m.e); })) return false;
      if (s.fAp === 'on' && !c.autopay) return false;
      if (s.fAp === 'off' && c.autopay) return false;
      return true;
    });
    var by = { name: function (a, b) { return a.name.localeCompare(b.name); }, namez: function (a, b) { return b.name.localeCompare(a.name); }, open: function (a, b) { return b.open - a.open; }, overdue: function (a, b) { return b.overdue - a.overdue; } };
    return list.sort(by[s.sort]);
  }
  function renderCustomers(main) {
    var s = S.sup, all = supList(), pages = Math.max(1, Math.ceil(all.length / PER));
    if (s.pg >= pages) s.pg = pages - 1;
    var list = all.slice(s.pg * PER, s.pg * PER + PER);
    var allOn = list.length && list.every(function (c) { return s.sel[c.id]; }), someOn = list.some(function (c) { return s.sel[c.id]; });
    var pmL = { all: 'Payment method', has: 'Has payment method', none: 'No payment method', expired: 'Expired card' }, apL = { all: 'AutoPay', on: 'AutoPay on', off: 'AutoPay off' };
    var sortL = { name: 'Sort by', namez: 'Name Z–A', open: 'Open balance', overdue: 'Overdue balance' };
    var filtered = s.q || s.fPm !== 'all' || s.fAp !== 'all' || s.sort !== 'name';
    main.innerHTML = '<div class="page"><h1 class="h1">Customers</h1>' +
      '<label class="search">' + IC.search + '<input id="c-q" placeholder="Search by name or email" value="' + esc(s.q) + '" aria-label="Search customers"></label>' +
      '<div class="filters">' +
        dropdown('c-fpm', pmL[s.fPm], [['all', 'All'], ['has', 'Has payment method'], ['none', 'No payment method'], ['expired', 'Expired card on file']], s.fPm, s.fPm !== 'all') +
        dropdown('c-fap', apL[s.fAp], [['all', 'All'], ['on', 'AutoPay on'], ['off', 'AutoPay off']], s.fAp, s.fAp !== 'all') +
        dropdown('c-sort', sortL[s.sort], [['name', 'Name A–Z'], ['namez', 'Name Z–A'], ['open', 'Open balance'], ['overdue', 'Overdue balance']], s.sort, s.sort !== 'name') +
        (filtered ? '<button class="clear" id="c-clear">Clear all</button>' : '') + '</div>' +
      '<table><thead><tr><th style="width:290px"><span class="cellwrap">' + cbx('id="c-all"', allOn ? 'true' : someOn ? 'mixed' : 'false', 'Select all on this page') + 'Name</span></th>' +
      '<th class="sortable" data-sort="open" style="width:150px">Open balance</th><th class="sortable" data-sort="overdue" style="width:160px">Overdue balance</th><th style="width:250px">Payment method</th><th>Customer ID</th><th class="more"></th></tr></thead><tbody>' +
      (list.length ? list.map(function (c) {
        var d = defaultOf(c.methods);
        var status = c.methods.length ? '' : c.excluded ? ' <span class="badge badge--sm">Excluded</span>' : c.invited ? ' <span class="badge badge--sm">Invited</span>' : '';
        return '<tr class="is-click' + (s.sel[c.id] ? ' is-sel' : '') + '" data-id="' + c.id + '"><td><span class="cellwrap">' + cbx('data-sel="' + c.id + '"', !!s.sel[c.id], 'Select ' + c.name) + esc(c.name) + status + '</span></td>' +
          '<td>' + money(c.open) + '</td><td>' + money(c.overdue) + '</td>' +
          '<td><span class="cellwrap">' + pmLabel(d) + (d && expired(d.e) ? '<span class="badge badge--sm badge--red">Expired</span>' : '') + (c.autopay && d ? '<span class="badge badge--sm badge--purple">AutoPay</span>' : '') + '</span></td>' +
          '<td>cus_' + c.id.replace('id', 'NB5r9FzyAMOS') + '</td>' +
          '<td class="more"><button class="more__btn" data-menu="cm-' + c.id + '" aria-label="Actions for ' + esc(c.name) + '">' + IC.more + '</button><div class="menu menu--right" id="cm-' + c.id + '">' +
            '<button data-act="edit" data-id="' + c.id + '">' + IC.edit + 'Edit payment settings</button>' +
            '<button data-act="invite" data-id="' + c.id + '"' + (c.methods.length || c.excluded ? ' disabled' : '') + '>' + IC.mail + (c.invited ? 'Resend portal invitation' : 'Send portal invitation') + '</button>' +
          '</div></td></tr>';
      }).join('') : '<tr class="empty-row"><td colspan="6">No customers match your filters. <a class="link" id="c-clear2">Clear all</a></td></tr>') +
      '</tbody></table>' +
      '<div class="pager">Showing ' + (all.length ? s.pg * PER + 1 : 0) + '-' + Math.min(all.length, s.pg * PER + PER) + ' of ' + all.length + ' <span><button id="c-prev" aria-label="Previous page"' + (s.pg === 0 ? ' disabled' : '') + '>' + IC.left + '</button><button id="c-next" aria-label="Next page"' + (s.pg >= pages - 1 ? ' disabled' : '') + '>' + IC.right + '</button></span></div></div>';

    var again = function () { renderCustomers(main); };
    bindSearch(main, '#c-q', function (v) { s.q = v; s.pg = 0; }, again);
    bindDropdown(main, 'c-fpm', function (v) { s.fPm = v; s.pg = 0; again(); });
    bindDropdown(main, 'c-fap', function (v) { s.fAp = v; s.pg = 0; again(); });
    bindDropdown(main, 'c-sort', function (v) { s.sort = v; again(); });
    $$('th[data-sort]', main).forEach(function (th) { th.addEventListener('click', function () { s.sort = th.getAttribute('data-sort'); again(); }); });
    [$('#c-clear', main), $('#c-clear2', main)].forEach(function (b) { if (b) b.addEventListener('click', function () { s.q = ''; s.fPm = 'all'; s.fAp = 'all'; s.sort = 'name'; s.pg = 0; again(); }); });
    $('#c-prev', main).addEventListener('click', function () { s.pg--; again(); });
    $('#c-next', main).addEventListener('click', function () { s.pg++; again(); });
    $('#c-all', main).addEventListener('click', function () { var on = !allOn; list.forEach(function (c) { s.sel[c.id] = on; }); again(); });
    main.querySelector('tbody').addEventListener('click', function (e) {
      var cb = e.target.closest('[data-sel]'); if (cb) { var k = cb.getAttribute('data-sel'); s.sel[k] = !s.sel[k]; again(); return; }
      var act = e.target.closest('[data-act]');
      if (act) { if (act.disabled) return; closeMenus(); var c = byId(S.customers, act.getAttribute('data-id')); if (act.getAttribute('data-act') === 'edit') customerDrawer(c, 'payment'); else sendInvites([c]); return; }
      if (e.target.closest('.more')) return;
      var tr = e.target.closest('tr[data-id]'); if (tr) customerDrawer(byId(S.customers, tr.getAttribute('data-id')), 'payment');
    });
    // Bulk bar: only customers without a method on file (and not excluded) get the invite.
    var selected = S.customers.filter(function (c) { return s.sel[c.id]; });
    var eligible = selected.filter(function (c) { return !c.methods.length && !c.excluded; });
    if (selected.length) abar('<span class="abar__count">' + selected.length + ' customer' + (selected.length > 1 ? 's' : '') + ' selected</span>' +
      '<button class="sbtn" id="ab-invite"' + (eligible.length ? '' : ' disabled') + ' title="Customers with a payment method on file are already set up">Send Payment Portal Invitation (' + eligible.length + ')</button>' +
      '<button class="abar__x" id="ab-x" aria-label="Clear selection">' + IC.x + '</button>', function (a) {
      $('#ab-x', a).addEventListener('click', function () { s.sel = {}; again(); });
      $('#ab-invite', a).addEventListener('click', function () { s.sel = {}; sendInvites(eligible); });
    });
  }
  function sendInvites(list) {
    list.forEach(function (c) { c.invited = true; if (c === libretto()) S.invited = true; });
    toast(list.length > 1 ? 'Payment portal invitations successfully sent to ' + list.length + ' customers!' : 'Payment portal invitation successfully sent!');
    renderSupplier();
  }

  /* Customer drawer (supplier view of one customer) */
  function customerDrawer(c, tab) {
    var draft = { methods: c.methods.map(function (m) { return Object.assign({}, m); }), autopay: c.autopay, chargeOn: c.chargeOn, autopayMethod: c.autopayMethod, excluded: c.excluded, onIssue: c.onIssue, email: c.email };
    // When AutoPay turns on, the customer's Preferred method is preselected, then Default.
    function preselect() { var ok = draft.methods.filter(function (m) { return !expired(m.e); }); var p = ok.filter(function (m) { return m.pref; })[0] || ok.filter(function (m) { return m.def; })[0] || ok[0]; return p ? p.id : null; }
    function paint(d) {
      var body;
      if (tab === 'payment') {
        if (draft.autopay && !byId(draft.methods, draft.autopayMethod)) draft.autopayMethod = preselect();
        var usable = draft.methods.filter(function (m) { return !expired(m.e); });
        body = '<div class="sec"><p class="sec__title">Methods</p>' +
          (draft.methods.length ? '<div class="mrows">' + draft.methods.map(function (m) {
            var tags = (m.def ? '<span class="badge badge--sm badge--green">Default</span>' : '') + (m.pref && !m.def ? '<span class="badge badge--sm">Preferred</span>' : '') + (draft.autopay && draft.autopayMethod === m.id ? '<span class="badge badge--sm badge--purple">Autopay</span>' : '');
            return '<div class="mrow"><span class="mrow__dim">' + brandIcon(m.b) + '•••• ' + esc(m.l) + ' ' + expBadge(m.e) + '</span><span class="mrow__right">' + tags +
              '<span class="dd"><button class="more__btn" data-menu="dm-' + m.id + '" aria-label="Actions for card ending ' + m.l + '">' + IC.more + '</button><div class="menu menu--right" id="dm-' + m.id + '">' +
              '<button data-m="default" data-id="' + m.id + '"' + (m.def || expired(m.e) ? ' disabled' : '') + '>' + IC.card + 'Make default</button>' +
              '<button data-m="autopay" data-id="' + m.id + '"' + (expired(m.e) || (draft.autopay && draft.autopayMethod === m.id) ? ' disabled' : '') + '>' + IC.pay + 'Use for AutoPay</button>' +
              '<button class="danger" data-m="remove" data-id="' + m.id + '">' + IC.trash + 'Remove</button></div></span></span></div>';
          }).join('') + '</div>' : '<p class="sec__desc">No payment methods on file. ' + (c.invited ? 'An invitation to the payment portal was sent to ' + esc(c.email) + '.' : 'Invite this customer to the payment portal so they can add one.') + '</p>') +
          '<button class="addpm" id="d-add">' + (draft.methods.length ? IC.plus + 'Add payment method' : IC.mail + (c.invited ? 'Resend portal invitation' : 'Send portal invitation')) + '</button></div>' +
          '<div class="sec" style="border-top:1px solid var(--g200);padding-top:20px"><div class="setrow" style="border:0;padding:0"><p><b style="font-weight:600;font-size:16px">AutoPay</b><span>Charge this customer automatically for new invoices.</span></p><button class="toggle" role="switch" id="d-ap" aria-checked="' + draft.autopay + '" aria-label="AutoPay"></button></div>' +
          (draft.autopay ? (!usable.length ? '<div class="alert">' + IC.warn + '<p><b>No Payment Methods on File</b><span>Autopay is enabled, but no payment methods are on file. Add one to avoid bill interruptions.</span></p></div>' : '') +
            '<div class="row2"><div class="field"><label for="d-charge">Charged on</label><select id="d-charge">' + ['Due date', 'Issue date', '1 day before due date', '3 days before due date'].map(function (o) { return '<option' + (o === draft.chargeOn ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select></div>' +
            (usable.length ? '<div class="field"><label for="d-apm">Charge to</label><select id="d-apm">' + usable.map(function (m) { return '<option value="' + m.id + '"' + (m.id === draft.autopayMethod ? ' selected' : '') + '>' + brandName[m.b] + ' •••• ' + m.l + (m.pref ? ' (Preferred)' : m.def ? ' (Default)' : '') + '</option>'; }).join('') + '</select></div>' : '') + '</div>' : '') + '</div>';
      } else if (tab === 'notifications') {
        body = '<div class="sec"><p class="sec__title">Customer Payment Portal</p><div class="setrow"><p><b>Exclude from experience</b><span>This customer won’t receive payment portal invitations.</span></p>' + cbx('id="d-ex"', draft.excluded, 'Exclude from experience') + '</div></div>' +
          '<div class="sec"><p class="sec__title">Invoices</p><div class="setrow"><p><b>On issue</b><span>Email the customer when an invoice is issued or its status changes.</span></p><button class="toggle" role="switch" id="d-oi" aria-checked="' + draft.onIssue + '" aria-label="On issue"></button></div></div>';
      } else {
        body = '<div class="field"><label for="d-name">Business name</label><input id="d-name" value="' + esc(c.name) + '" readonly></div><div class="field"><label for="d-email">Billing email</label><input id="d-email" value="' + esc(draft.email) + '"></div>';
      }
      d.innerHTML = '<div class="drawer__head"><p class="drawer__title">' + esc(c.name) + '</p><button class="m__close" data-close aria-label="Close">' + IC.x + '</button></div>' +
        '<div class="tabs" role="tablist">' + [['payment', 'Payment'], ['notifications', 'Notifications'], ['contact', 'Contact']].map(function (t) { return '<button class="tab" role="tab" data-tab="' + t[0] + '" aria-selected="' + (t[0] === tab) + '">' + t[1] + '</button>'; }).join('') + '</div>' +
        '<div class="drawer__body">' + body + '</div><div class="drawer__foot"><button class="sbtn" data-close>Cancel</button><button class="sbtn sbtn--dark" id="d-save">Save</button></div>';
      $$('[data-close]', d).forEach(function (b) { b.addEventListener('click', closeDrawer); });
      $$('[data-tab]', d).forEach(function (b) { b.addEventListener('click', function () { tab = b.getAttribute('data-tab'); paint(d); }); });
      var on = function (sel, ev, fn) { var el = $(sel, d); if (el) el.addEventListener(ev, fn); };
      on('#d-ap', 'click', function () { draft.autopay = !draft.autopay; draft.autopayMethod = draft.autopay ? preselect() : null; paint(d); });
      on('#d-charge', 'change', function (e) { draft.chargeOn = e.target.value; });
      on('#d-apm', 'change', function (e) { draft.autopayMethod = e.target.value; paint(d); });
      on('#d-ex', 'click', function () { draft.excluded = !draft.excluded; paint(d); });
      on('#d-oi', 'click', function () { draft.onIssue = !draft.onIssue; paint(d); });
      on('#d-email', 'input', function (e) { draft.email = e.target.value; });
      on('#d-add', 'click', function () {
        if (!draft.methods.length) { closeDrawer(); sendInvites([c]); return; }
        toast('Customers add cards themselves. A secure portal link was emailed to ' + c.email);
      });
      $$('[data-m]', d).forEach(function (b) { b.addEventListener('click', function () {
        if (b.disabled) return; closeMenus();
        var m = byId(draft.methods, b.getAttribute('data-id')), act = b.getAttribute('data-m');
        if (act === 'default') draft.methods.forEach(function (x) { x.def = x === m; });
        if (act === 'autopay') { draft.autopay = true; draft.autopayMethod = m.id; }
        if (act === 'remove') { var wasDef = m.def; draft.methods = draft.methods.filter(function (x) { return x !== m; }); if (wasDef && draft.methods[0]) draft.methods[0].def = true; if (draft.autopayMethod === m.id) draft.autopayMethod = preselect(); }
        paint(d);
      }); });
      $('#d-save', d).addEventListener('click', function () {
        var apChanged = draft.autopay !== c.autopay || draft.autopayMethod !== c.autopayMethod || draft.chargeOn !== c.chargeOn;
        ['methods', 'autopay', 'chargeOn', 'autopayMethod', 'excluded', 'onIssue', 'email'].forEach(function (k) { c[k] = draft[k]; });
        if (c === libretto()) { S.wallet = c.methods.map(function (m) { return { id: m.id, b: m.b, l: m.l, e: m.e, def: m.def }; }); juice().autopay = c.autopay; }
        closeDrawer(); renderSupplier();
        toast(apChanged ? 'Auto payment method successfully updated' : c.name + ' updated');
      });
    }
    drawer(paint);
  }

  /* Notifications (supplier) */
  function renderNotifications(main) {
    var n = S.sup.notif, tab = S.sup.notifTab;
    var exceptions = S.customers.filter(function (c) { return c.excluded || !c.onIssue; });
    var tg = function (k, label, desc, indent) { return '<div class="setrow"' + (indent ? ' style="padding-left:20px"' : '') + '><p><b>' + label + '</b><span>' + desc + '</span></p><button class="toggle" role="switch" data-n="' + k + '" aria-checked="' + n[k] + '" aria-label="' + label + '"></button></div>'; };
    var eligible = S.customers.filter(function (c) { return !c.methods.length && !c.excluded; }).length;
    main.innerHTML = '<div class="page"><h1 class="h1">Notifications</h1><p class="sub">Manage the notifications that your customers are receiving.</p>' +
      '<div class="tabs" role="tablist"><button class="tab" role="tab" data-nt="default" aria-selected="' + (tab === 'default') + '">Default</button><button class="tab" role="tab" data-nt="exceptions" aria-selected="' + (tab === 'exceptions') + '">Exceptions' + (exceptions.length ? ' (' + exceptions.length + ')' : '') + '</button></div>' +
      (tab === 'default' ?
        '<div style="max-width:1000px;margin-top:28px"><p class="sec__title" style="margin-bottom:4px">Customer Portal</p>' +
        '<div class="setrow"><p><b>Send welcome email</b><span>Invite customers without a payment method on file to manage and pay bills (' + eligible + ' eligible). Exclude individual customers from their Notifications tab.</span></p><button class="sbtn sbtn--line" id="n-send"' + (eligible ? '' : ' disabled') + '>Send Email</button></div>' +
        '<p class="sec__title" style="margin:28px 0 4px">Payments</p>' + tg('autopay', 'Send on AutoPay enrollment', 'Email customers when they’re enrolled in AutoPay.') +
        tg('reminders', 'Send payment reminders', 'Remind customers to pay unpaid invoices.') +
        (n.reminders ? tg('dueDate', 'On due date', 'Send a reminder on the due date if the invoice is unpaid.', true) + tg('before', 'Before due date', 'Send a reminder ahead of the due date.', true) +
          (n.before ? '<div style="padding:12px 0 0 20px;display:flex;gap:8px;align-items:center"><select class="input" id="n-when" style="width:240px;height:36px" aria-label="When to remind">' + ['1 day before due date', '3 days before due date', '7 days before due date'].map(function (o) { return '<option' + (o === n.beforeWhen ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select></div>' : '') : '') + '</div>'
      : '<div style="margin-top:24px;padding:16px;background:var(--g25);border-radius:10px;display:flex;gap:12px;max-width:1000px">' + IC.bell + '<p><b style="display:block;font-weight:600">Custom notifications</b><span style="color:var(--g600)">Customers with edited notifications. These exceptions override the default settings.</span></p></div>' +
        '<table style="margin-top:24px"><thead><tr><th>Name</th><th>Edits</th><th style="width:160px"></th></tr></thead><tbody>' +
        (exceptions.length ? exceptions.map(function (c) { return '<tr><td>' + esc(c.name) + '</td><td>' + [c.excluded ? 'Payment portal' : '', !c.onIssue ? 'Invoices' : ''].filter(Boolean).join(', ') + '</td><td style="text-align:right"><button class="sbtn" data-reset="' + c.id + '">Reset to Default</button></td></tr>'; }).join('')
          : '<tr class="empty-row"><td colspan="3">No exceptions yet. Edit a customer’s Notifications tab to create one.</td></tr>') + '</tbody></table>') + '</div>';
    var again = function () { renderNotifications(main); };
    $$('[data-nt]', main).forEach(function (b) { b.addEventListener('click', function () { S.sup.notifTab = b.getAttribute('data-nt'); again(); }); });
    $$('[data-n]', main).forEach(function (b) { b.addEventListener('click', function () { var k = b.getAttribute('data-n'); n[k] = !n[k]; again(); toast('Notification settings saved'); }); });
    var w = $('#n-when', main); if (w) w.addEventListener('change', function () { n.beforeWhen = w.value; toast('Reminder set to ' + w.value); });
    var send = $('#n-send', main); if (send) send.addEventListener('click', function () { sendInvites(S.customers.filter(function (c) { return !c.methods.length && !c.excluded; })); });
    $$('[data-reset]', main).forEach(function (b) { b.addEventListener('click', function () { var c = byId(S.customers, b.getAttribute('data-reset')); c.excluded = false; c.onIssue = true; again(); toast(c.name + ' reset to default'); }); });
  }

  /* ===================================================
     INBOX + SIGN UP
     =================================================== */
  function renderMail() {
    var m = $('#mail');
    if (!S.invited) {
      m.innerHTML = '<div class="mail__empty"><b>No new email</b>Pizzeria Libretto hasn’t been invited yet. In the supplier dashboard, select Pizzeria Libretto and send a payment portal invitation.<br><br><button class="sbtn sbtn--dark" data-jump="supplier">Go to supplier dashboard</button></div>';
      return;
    }
    m.innerHTML = '<div class="mail__head"><span class="mail__avatar"><img src="assets/notch-logo-dark.svg" alt=""></span><div><p class="mail__subject">Simplify Your Payments with Our Comprehensive Bill Payment Portal</p><p class="mail__meta"><b>Juice Concepts via Notch</b> &lt;payments@notch.financial&gt; to twhite@pizzerialibretto.com</p></div><span class="mail__time">Just now</span></div>' +
      '<div class="mail__body"><img src="assets/welcome-email.png" width="630" height="1185" alt="Welcome email: Simplify your payments. A bill management portal, powered by Notch. Set Up Your Account Now."><span class="mail__logo" aria-hidden="true"><img src="assets/notch-logo-dark.svg" alt=""></span><button class="mail__cta" id="mail-cta" aria-label="Set Up Your Account Now"></button></div>';
    $('#mail-cta').addEventListener('click', function () { show(S.signedUp ? 'portal' : 'signup'); });
  }
  var req = ['#f-pass', '#f-first', '#f-last'];
  function checkSignup() { $('#signup-go').disabled = !req.every(function (s) { return $(s).value.trim().length > 0; }); }
  req.forEach(function (s) { $(s).addEventListener('input', checkSignup); });
  $('#signup-form').addEventListener('submit', function (e) {
    e.preventDefault(); if ($('#signup-go').disabled) return;
    S.signedUp = true; S.por.general.first = $('#f-first').value.trim(); S.por.general.last = $('#f-last').value.trim(); show('portal');
  });

  /* ===================================================
     CUSTOMER PORTAL (Pizzeria Libretto, the payer)
     =================================================== */
  function renderPortal() {
    $$('#s-portal [data-por-page]').forEach(function (b) { b.classList.toggle('is-on', b.getAttribute('data-por-page') === S.por.page); });
    if (current !== 'portal') return;
    var main = $('#por-main'); abar(null);
    if (S.por.page === 'bills') renderBills(main);
    else if (S.por.page === 'suppliers') renderSuppliers(main);
    else renderSettings(main);
  }
  function billStatus(b) { if (b.status === 'paid') return 'paid'; if (b.status === 'disputed') return 'disputed'; return b.due < NOW ? 'overdue' : 'open'; }
  function statusBadge(st) {
    if (st === 'paid') return '<span class="badge badge--green">' + IC.check + 'Paid</span>';
    if (st === 'overdue') return '<span class="badge badge--red">' + IC.circle + 'Overdue</span>';
    if (st === 'disputed') return '<span class="badge badge--purple">' + IC.flag + 'Disputed</span>';
    return '<span class="badge">' + IC.circle + 'Open</span>';
  }
  // Which card pays a supplier: its Vendor Default if set and still enabled, otherwise the wallet default.
  function supplierMethod(name) {
    var sp = S.suppliers.filter(function (x) { return x.name === name; })[0];
    var vd = sp && sp.vendorDefault && byId(S.wallet, sp.vendorDefault);
    return vd || defaultOf(S.wallet);
  }
  function renderBills(main) {
    var p = S.por, q = p.q.trim().toLowerCase();
    var list = S.bills.filter(function (b) {
      var st = billStatus(b);
      if (q && b.num.indexOf(q) < 0 && b.sup.toLowerCase().indexOf(q) < 0) return false;
      if (p.fStatus !== 'all' && st !== p.fStatus) return false;
      if (p.fSup !== 'all' && b.sup !== p.fSup) return false;
      if (p.fDue === 'week') { var dd = (b.due - NOW) / 864e5; if (dd < 0 || dd > 7) return false; }
      if (p.fDue === 'past' && !(b.due < NOW)) return false;
      return true;
    }).sort(function (a, b) { return p.sort === 'due' ? a.due - b.due : p.sort === 'issueNew' ? b.issue - a.issue : a.issue - b.issue; });
    var payable = list.filter(function (b) { return b.status !== 'paid'; });
    var allOn = payable.length && payable.every(function (b) { return p.sel[b.id]; }), someOn = payable.some(function (b) { return p.sel[b.id]; });
    var sups = S.suppliers.map(function (s) { return s.name; });
    var stL = { all: 'Status', open: 'Open', overdue: 'Overdue', paid: 'Paid', disputed: 'Disputed' };
    var filtered = q || p.fStatus !== 'all' || p.fSup !== 'all' || p.fDue !== 'all' || p.sort !== 'due';
    var totalOpen = S.bills.filter(function (b) { return b.status === 'open'; }).reduce(function (a, b) { return a + b.total; }, 0);
    main.innerHTML = '<div class="page"><h1 class="h1">Bills</h1><p class="sub">' + money(totalOpen) + ' open across ' + S.bills.filter(function (b) { return b.status === 'open'; }).length + ' bills</p>' +
      '<label class="search">' + IC.search + '<input id="b-q" placeholder="Search by invoice number or supplier" value="' + esc(p.q) + '" aria-label="Search bills"></label>' +
      '<div class="filters">' + dropdown('b-st', stL[p.fStatus], [['all', 'All'], ['open', 'Open'], ['overdue', 'Overdue'], ['paid', 'Paid'], ['disputed', 'Disputed']], p.fStatus, p.fStatus !== 'all') +
        dropdown('b-sup', p.fSup === 'all' ? 'Supplier' : p.fSup, [['all', 'All suppliers']].concat(sups.map(function (s) { return [s, s]; })), p.fSup, p.fSup !== 'all') +
        dropdown('b-due', p.fDue === 'all' ? 'Due date' : p.fDue === 'week' ? 'Due in 7 days' : 'Past due', [['all', 'Any time'], ['week', 'Due in the next 7 days'], ['past', 'Past due']], p.fDue, p.fDue !== 'all') +
        dropdown('b-sort', p.sort === 'due' ? 'Invoice Date' : p.sort === 'issueNew' ? 'Newest first' : 'Oldest first', [['due', 'Sort by due date'], ['issueNew', 'Invoice date: newest'], ['issueOld', 'Invoice date: oldest']], p.sort, p.sort !== 'due') +
        (filtered ? '<button class="clear" id="b-clear">Clear all</button>' : '') + '</div>' +
      '<table><thead><tr><th style="width:150px"><span class="cellwrap">' + cbx('id="b-all"', allOn ? 'true' : someOn ? 'mixed' : 'false', 'Select all unpaid bills') + 'Total Amount</span></th><th style="width:120px"></th><th style="width:160px">Remaining Amount</th><th style="width:130px">Issue Date</th><th style="width:130px">Due date</th><th style="width:240px">Supplier</th><th style="width:150px">Payment Method</th><th>Invoice #</th><th class="more"></th></tr></thead><tbody>' +
      (list.length ? list.map(function (b) {
        var st = billStatus(b), pm = b.status === 'paid' ? b.pm : supplierMethod(b.sup);
        return '<tr class="' + (p.sel[b.id] ? 'is-sel' : '') + '"><td><span class="cellwrap">' + (b.status === 'paid' ? '<span class="cbx" style="opacity:.35;cursor:default" aria-hidden="true"></span>' : cbx('data-sel="' + b.id + '"', !!p.sel[b.id], 'Select invoice ' + b.num)) + money(b.total) + '</span></td>' +
          '<td>' + statusBadge(st) + '</td><td>' + money(b.status === 'paid' ? 0 : b.total) + '</td><td>' + fmtDate(b.issue) + '</td><td>' + fmtDate(b.due) + '</td><td>' + esc(b.sup) + '</td><td>' + pmLabel(pm) + '</td><td>' + b.num + '</td>' +
          '<td class="more"><button class="more__btn" data-menu="bm-' + b.id + '" aria-label="Actions for invoice ' + b.num + '">' + IC.more + '</button><div class="menu menu--right" id="bm-' + b.id + '">' +
          '<button data-b="pay" data-id="' + b.id + '"' + (b.status === 'paid' ? ' disabled' : '') + '>' + IC.pay + 'Pay</button>' +
          (b.status === 'disputed' ? '<button data-b="undispute" data-id="' + b.id + '">' + IC.flag + 'Withdraw dispute</button>' : '<button data-b="dispute" data-id="' + b.id + '"' + (b.status === 'paid' ? ' disabled' : '') + '>' + IC.flag + 'Dispute</button>') +
          '<button data-b="pdf" data-id="' + b.id + '">' + IC.mail + 'Email me the PDF</button></div></td></tr>';
      }).join('') : '<tr class="empty-row"><td colspan="9">No bills match your filters. <a class="link" id="b-clear2">Clear all</a></td></tr>') +
      '</tbody></table><div class="pager">Showing ' + (list.length ? 1 : 0) + '-' + list.length + ' of ' + list.length + ' <span><button disabled aria-label="Previous page">' + IC.left + '</button><button disabled aria-label="Next page">' + IC.right + '</button></span></div></div>';

    var again = function () { renderBills(main); };
    bindSearch(main, '#b-q', function (v) { p.q = v; }, again);
    bindDropdown(main, 'b-st', function (v) { p.fStatus = v; again(); });
    bindDropdown(main, 'b-sup', function (v) { p.fSup = v; again(); });
    bindDropdown(main, 'b-due', function (v) { p.fDue = v; again(); });
    bindDropdown(main, 'b-sort', function (v) { p.sort = v; again(); });
    [$('#b-clear', main), $('#b-clear2', main)].forEach(function (b) { if (b) b.addEventListener('click', function () { p.q = ''; p.fStatus = 'all'; p.fSup = 'all'; p.fDue = 'all'; p.sort = 'due'; again(); }); });
    $('#b-all', main).addEventListener('click', function () { var on = !allOn; payable.forEach(function (b) { p.sel[b.id] = on; }); again(); });
    main.querySelector('tbody').addEventListener('click', function (e) {
      var cb = e.target.closest('[data-sel]'); if (cb) { var k = cb.getAttribute('data-sel'); p.sel[k] = !p.sel[k]; again(); return; }
      var a = e.target.closest('[data-b]'); if (!a || a.disabled) return; closeMenus();
      var b = byId(S.bills, a.getAttribute('data-id')), act = a.getAttribute('data-b');
      if (act === 'pay') startPay([b]);
      if (act === 'dispute') { b.status = 'disputed'; p.sel[b.id] = false; again(); toast('Dispute sent to ' + b.sup); }
      if (act === 'undispute') { b.status = 'open'; again(); toast('Dispute withdrawn'); }
      if (act === 'pdf') toast('Invoice #' + b.num + ' emailed to ' + S.por.general.email);
    });
    var sel = S.bills.filter(function (b) { return p.sel[b.id] && b.status !== 'paid'; });
    var disputable = sel.filter(function (b) { return b.status !== 'disputed'; });
    if (sel.length) abar('<span class="abar__count">' + sel.length + ' bill' + (sel.length > 1 ? 's' : '') + ' selected</span><button class="sbtn" id="ab-pay">Pay (' + sel.length + ')</button><button class="sbtn" id="ab-dis"' + (disputable.length ? '' : ' disabled') + '>Dispute (' + disputable.length + ')</button><button class="abar__x" id="ab-x" aria-label="Clear selection">' + IC.x + '</button>', function (a) {
      $('#ab-x', a).addEventListener('click', function () { p.sel = {}; again(); });
      $('#ab-pay', a).addEventListener('click', function () { startPay(sel); });
      $('#ab-dis', a).addEventListener('click', function () { disputable.forEach(function (b) { b.status = 'disputed'; }); p.sel = {}; again(); toast(disputable.length + ' bill' + (disputable.length > 1 ? 's' : '') + ' disputed'); });
    });
  }

  /* Pay: overview grouped by supplier; the accordion lets you swap the card per supplier. */
  var payCtx = null;
  function startPay(bills) {
    if (!S.wallet.filter(function (m) { return !expired(m.e); }).length) { toast('Add a payment method to pay bills'); openSetup(false, function () { startPay(bills); }); return; }
    var groups = {};
    bills.forEach(function (b) {
      if (!groups[b.sup]) { var m = supplierMethod(b.sup); if (!m || expired(m.e)) m = S.wallet.filter(function (x) { return !expired(x.e); })[0]; groups[b.sup] = { sup: b.sup, bills: [], amount: 0, credit: 0, pm: m.id }; }
      groups[b.sup].bills.push(b); groups[b.sup].amount += b.total; groups[b.sup].credit += b.credit;
    });
    payCtx = { bills: bills, groups: Object.keys(groups).map(function (k) { return groups[k]; }), open: false };
    paintOverview(); modal('m-overview');
  }
  function paintOverview() {
    var total = 0, usable = S.wallet.filter(function (m) { return !expired(m.e); });
    var html = payCtx.groups.map(function (g, i) {
      var sub = Math.max(0, g.amount - g.credit); total += sub;
      return '<div class="ov__group"><span class="ov__sup">' + esc(g.sup) + '</span><span>' + money(g.amount) + '</span><span class="ov__count">' + g.bills.length + ' x Invoice' + (g.bills.length > 1 ? 's' : '') + '</span>' +
        (g.credit ? '<span>Credits</span><span class="ov__credit">- ' + money(g.credit) + '</span>' : '') +
        '<span>Subtotal</span><span style="color:var(--g700)">' + money(sub) + '</span>' +
        (payCtx.open ? '<div class="ov__pm"><span>Pay with</span><select class="input" data-g="' + i + '" aria-label="Payment method for ' + esc(g.sup) + '">' + usable.map(function (m) { return '<option value="' + m.id + '"' + (m.id === g.pm ? ' selected' : '') + '>' + brandName[m.b] + ' •••• ' + m.l + (m.def ? ' (Default)' : '') + '</option>'; }).join('') + '</select></div>' : '') + '</div>';
    }).join('');
    var first = byId(S.wallet, payCtx.groups[0].pm), mixed = payCtx.groups.some(function (g) { return g.pm !== payCtx.groups[0].pm; });
    $('#ov-body').innerHTML = html + '<button class="ov__acc" id="ov-acc" aria-expanded="' + payCtx.open + '"><span>Payment method' + (payCtx.open ? '' : ': <span style="color:var(--g600);font-weight:400">' + (mixed ? 'Multiple' : brandName[first.b] + ' •••• ' + first.l) + '</span>') + '</span>' + IC.chev + '</button>' +
      '<div class="ov__total"><span>Total</span><span>' + money(total) + '</span></div>';
    $('#ov-acc').addEventListener('click', function () { payCtx.open = !payCtx.open; paintOverview(); });
    $$('#ov-body select').forEach(function (s) { s.addEventListener('change', function () { payCtx.groups[+s.getAttribute('data-g')].pm = s.value; }); });
    $('#pay-now').disabled = false; $('#pay-now').textContent = 'Pay ' + money(total);
  }
  $('#pay-now').addEventListener('click', function () {
    var btn = $('#pay-now'); btn.disabled = true; btn.textContent = 'Processing…';
    setTimeout(function () {
      payCtx.groups.forEach(function (g) { g.bills.forEach(function (b) { b.status = 'paid'; b.pm = byId(S.wallet, g.pm); S.por.sel[b.id] = false; }); });
      syncLibrettoBalance();
      var n = payCtx.bills.length; modal(null); renderPortal();
      toast(n > 1 ? n + ' bills paid' : 'Payment successful');
    }, 900);
  });

  /* Suppliers (payer side) */
  function renderSuppliers(main) {
    var p = S.por, q = p.sq.trim().toLowerCase();
    var rows = S.suppliers.map(function (s) {
      var open = S.bills.filter(function (b) { return b.sup === s.name && b.status !== 'paid'; });
      return { s: s, open: open.reduce(function (a, b) { return a + b.total; }, 0), overdue: open.filter(function (b) { return billStatus(b) === 'overdue'; }).reduce(function (a, b) { return a + b.total; }, 0) };
    }).filter(function (r) {
      if (q && r.s.name.toLowerCase().indexOf(q) < 0) return false;
      if (p.sFap === 'on' && !r.s.autopay) return false; if (p.sFap === 'off' && r.s.autopay) return false;
      if (p.sFpm === 'custom' && !r.s.vendorDefault) return false; if (p.sFpm === 'default' && r.s.vendorDefault) return false;
      return true;
    }).sort(function (a, b) { return p.sSort === 'name' ? a.s.name.localeCompare(b.s.name) : p.sSort === 'open' ? b.open - a.open : b.overdue - a.overdue; });
    var filtered = q || p.sFpm !== 'all' || p.sFap !== 'all' || p.sSort !== 'name';
    main.innerHTML = '<div class="page"><h1 class="h1">Suppliers</h1>' +
      '<label class="search">' + IC.search + '<input id="s-q" placeholder="Search suppliers" value="' + esc(p.sq) + '" aria-label="Search suppliers"></label>' +
      '<div class="filters">' + dropdown('s-fpm', p.sFpm === 'all' ? 'Payment method' : p.sFpm === 'custom' ? 'Vendor default set' : 'Uses wallet default', [['all', 'All'], ['default', 'Uses wallet default'], ['custom', 'Vendor default set']], p.sFpm, p.sFpm !== 'all') +
        dropdown('s-fap', p.sFap === 'all' ? 'AutoPay' : p.sFap === 'on' ? 'AutoPay on' : 'AutoPay off', [['all', 'All'], ['on', 'AutoPay on'], ['off', 'AutoPay off']], p.sFap, p.sFap !== 'all') +
        dropdown('s-sort', p.sSort === 'name' ? 'Sort by' : p.sSort === 'open' ? 'Open balance' : 'Overdue balance', [['name', 'Name A–Z'], ['open', 'Open balance'], ['overdue', 'Overdue balance']], p.sSort, p.sSort !== 'name') +
        (filtered ? '<button class="clear" id="s-clear">Clear all</button>' : '') + '</div>' +
      '<table><thead><tr><th style="width:320px">Name</th><th style="width:200px">Open balance</th><th style="width:200px">Overdue balance</th><th>Default Payment method</th><th class="more"></th></tr></thead><tbody>' +
      (rows.length ? rows.map(function (r) {
        var s = r.s, m = supplierMethod(s.name);
        return '<tr class="is-click" data-id="' + s.id + '"><td>' + esc(s.name) + '</td><td>' + money(r.open) + '</td><td>' + money(r.overdue) + '</td><td><span class="cellwrap">' + (m ? pmLabel(m) : '<span style="color:var(--g500)">None yet</span>') + (s.vendorDefault ? '<span class="badge badge--sm badge--green">Vendor Default</span>' : '') + (s.autopay ? '<span class="badge badge--sm badge--purple">AutoPay</span>' : '') + '</span></td>' +
          '<td class="more"><button class="more__btn" data-menu="sm-' + s.id + '" aria-label="Actions for ' + esc(s.name) + '">' + IC.more + '</button><div class="menu menu--right" id="sm-' + s.id + '"><button data-s="edit" data-id="' + s.id + '">' + IC.edit + 'Edit payment methods</button><button data-s="bills" data-id="' + s.id + '">' + IC.pay + 'View bills</button></div></td></tr>';
      }).join('') : '<tr class="empty-row"><td colspan="5">No suppliers match your filters. <a class="link" id="s-clear2">Clear all</a></td></tr>') +
      '</tbody></table><div class="pager">Showing ' + (rows.length ? 1 : 0) + '-' + rows.length + ' of ' + rows.length + ' <span><button disabled aria-label="Previous page">' + IC.left + '</button><button disabled aria-label="Next page">' + IC.right + '</button></span></div></div>';
    var again = function () { renderSuppliers(main); };
    bindSearch(main, '#s-q', function (v) { p.sq = v; }, again);
    bindDropdown(main, 's-fpm', function (v) { p.sFpm = v; again(); });
    bindDropdown(main, 's-fap', function (v) { p.sFap = v; again(); });
    bindDropdown(main, 's-sort', function (v) { p.sSort = v; again(); });
    [$('#s-clear', main), $('#s-clear2', main)].forEach(function (b) { if (b) b.addEventListener('click', function () { p.sq = ''; p.sFpm = 'all'; p.sFap = 'all'; p.sSort = 'name'; again(); }); });
    main.querySelector('tbody').addEventListener('click', function (e) {
      var a = e.target.closest('[data-s]');
      if (a) { closeMenus(); var s = byId(S.suppliers, a.getAttribute('data-id')); if (a.getAttribute('data-s') === 'bills') { p.fSup = s.name; p.page = 'bills'; renderPortal(); } else supplierDrawer(s); return; }
      if (e.target.closest('.more')) return;
      var tr = e.target.closest('tr[data-id]'); if (tr) supplierDrawer(byId(S.suppliers, tr.getAttribute('data-id')));
    });
  }
  function supplierDrawer(sp) {
    var walletDef = defaultOf(S.wallet);
    var draft = { vd: sp.vendorDefault || (walletDef && walletDef.id), enabled: {} };
    S.wallet.forEach(function (m) { draft.enabled[m.id] = sp.enabled[m.id] !== false && !expired(m.e); });
    function paint(d) {
      var rows = S.wallet.map(function (m) {
        var on = draft.enabled[m.id], isVD = draft.vd === m.id, exp = expired(m.e);
        return '<div class="mrow' + (on ? '' : ' is-off') + '"><button class="toggle" role="switch" data-t="' + m.id + '" aria-checked="' + on + '" aria-label="Enable ' + brandName[m.b] + ' ending ' + m.l + '"' + (isVD || exp ? ' disabled' : '') + (isVD ? ' title="Set another method as default first"' : '') + '></button>' +
          '<span class="mrow__dim">' + brandIcon(m.b) + '•••• ' + esc(m.l) + ' ' + expBadge(m.e) + '</span><span class="mrow__right">' +
          (isVD ? '<span class="badge badge--sm badge--green">Vendor Default</span>' : '<button class="vlink" data-vd="' + m.id + '"' + (!on || exp ? ' disabled' : '') + '>Set as Default</button>') + '</span></div>';
      }).join('');
      d.innerHTML = '<div class="drawer__head"><p class="drawer__title">' + esc(sp.name) + '</p><button class="m__close" data-close aria-label="Close">' + IC.x + '</button></div>' +
        '<div class="tabs" role="tablist"><button class="tab" role="tab" aria-selected="true">Payments</button></div>' +
        '<div class="drawer__body"><div class="sec"><p class="sec__title">Enable Payment Method</p><p class="sec__desc">Set a default payment method for your supplier. These are made available via your <a class="link" data-go-wallet>wallet</a>.</p>' +
        (rows ? '<div class="mrows">' + rows + '</div>' : '<p class="sec__desc">Your wallet is empty.</p>') + '<button class="addpm" id="sd-add">' + IC.plus + 'Add payment method</button></div>' +
        (sp.autopay ? '<div class="alert" style="background:var(--purple-bg)"><span style="color:var(--purple)">' + IC.info + '</span><p><b>AutoPay is on</b><span>' + esc(sp.name) + ' charges your Vendor Default on the due date.</span></p></div>' : '') + '</div>' +
        '<div class="drawer__foot"><button class="sbtn" data-close>Cancel</button><button class="sbtn sbtn--dark" id="sd-save">Save</button></div>';
      $$('[data-close]', d).forEach(function (b) { b.addEventListener('click', closeDrawer); });
      $$('[data-t]', d).forEach(function (b) { b.addEventListener('click', function () { if (b.disabled) return; var k = b.getAttribute('data-t'); draft.enabled[k] = !draft.enabled[k]; paint(d); }); });
      $$('[data-vd]', d).forEach(function (b) { b.addEventListener('click', function () { if (b.disabled) return; draft.vd = b.getAttribute('data-vd'); paint(d); }); });
      $('[data-go-wallet]', d).addEventListener('click', function () { closeDrawer(); S.por.page = 'settings'; S.por.setTab = 'wallet'; renderPortal(); });
      $('#sd-add', d).addEventListener('click', function () { closeDrawer(); openSetup(false, function () { supplierDrawer(sp); }); });
      $('#sd-save', d).addEventListener('click', function () {
        sp.enabled = draft.enabled; sp.vendorDefault = (walletDef && draft.vd === walletDef.id) ? null : draft.vd;
        closeDrawer(); renderPortal(); toast('Payment methods updated for ' + sp.name);
      });
    }
    drawer(paint);
  }

  /* Settings: General + Wallet */
  function renderSettings(main) {
    var p = S.por, g = p.general, tab = p.setTab;
    var head = '<div class="page"><h1 class="h1">Settings</h1><p class="sub">Manage and update your account information and preferences.</p>' +
      '<div class="tabs" role="tablist"><button class="tab" role="tab" data-st="general" aria-selected="' + (tab === 'general') + '">General</button><button class="tab" role="tab" data-st="wallet" aria-selected="' + (tab === 'wallet') + '">Wallet</button></div>';
    if (tab === 'general') {
      var f = function (k, label, ro) { return '<div class="field"><label for="g-' + k + '">' + label + '</label><input id="g-' + k + '" data-g="' + k + '" value="' + esc(g[k]) + '"' + (ro ? ' readonly' : '') + '></div>'; };
      var sel = function (k, label, opts) { return '<div class="field"><label for="g-' + k + '">' + label + '</label><select id="g-' + k + '" data-g="' + k + '">' + opts.map(function (o) { return '<option' + (o === g[k] ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select></div>'; };
      var regions = g.country === 'Canada' ? ['AB', 'BC', 'MB', 'NB', 'NL', 'NS', 'ON', 'PE', 'QC', 'SK'] : ['CA', 'FL', 'IL', 'NY', 'TX', 'WA'];
      if (regions.indexOf(g.prov) < 0) g.prov = regions[0];
      main.innerHTML = head + '<div class="gen"><p class="sec__title">General</p>' + f('biz', 'Business name', true) + f('email', 'Email Address', true) +
        '<div class="row2">' + f('first', 'First name') + f('last', 'Last name') + '</div><div class="row2"><div style="flex:2">' + f('street', 'Street address') + '</div><div style="flex:1">' + f('unit', 'Unit Number') + '</div></div>' +
        sel('country', 'Country', ['Canada', 'United States']) + '<div class="row2">' + f('city', 'City') + sel('prov', g.country === 'Canada' ? 'Province' : 'State', regions) + '</div>' + sel('currency', 'Currency', ['CAD', 'USD']) +
        '<div style="margin-top:20px;display:flex;gap:8px"><button class="sbtn sbtn--dark" id="g-save"' + (p.dirty ? '' : ' disabled') + '>Save</button></div></div></div>';
      $$('[data-g]', main).forEach(function (el) {
        if (el.readOnly) return;
        el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', function () {
          g[el.getAttribute('data-g')] = el.value; p.dirty = true; $('#g-save', main).disabled = false;
          if (el.id === 'g-country') { g.currency = el.value === 'Canada' ? 'CAD' : 'USD'; renderSettings(main); }
        });
      });
      $('#g-save', main).addEventListener('click', function () { p.dirty = false; renderSettings(main); toast('Settings saved'); });
    } else {
      main.innerHTML = head + '<div class="wallet"><p class="wallet__title">Stored Payment Methods <span title="Pre-authorized methods are charged when you pay bills" style="display:inline-flex;color:var(--g600)">' + IC.info + '</span></p>' +
        '<p class="wallet__desc">Manage and pre-authorize payment methods for supplier bills, ensuring one default payment method as a backup.</p>' +
        (S.wallet.length ? S.wallet.map(function (m) {
          return '<div class="wcard">' + brandIcon(m.b) + '<div><p class="wcard__name">' + brandName[m.b] + '</p><p class="wcard__meta">Ending in •••• ' + esc(m.l) + ' ' + expBadge(m.e) + '</p></div><div class="wcard__right">' + (m.def ? '<span class="badge badge--sm badge--green">Default</span>' : '') +
            '<span class="dd"><button class="more__btn" data-menu="wm-' + m.id + '" aria-label="Actions for ' + brandName[m.b] + ' ending ' + m.l + '">' + IC.more + '</button><div class="menu menu--right" id="wm-' + m.id + '"><button data-w="default" data-id="' + m.id + '"' + (m.def || expired(m.e) ? ' disabled' : '') + '>' + IC.card + 'Make Default</button><button class="danger" data-w="remove" data-id="' + m.id + '">' + IC.trash + 'Remove</button></div></span></div></div>';
        }).join('') : '<div class="wempty"><img src="assets/empty-wallet.png" alt=""><b>No Payment Method Set Up Yet</b>To proceed with bill payments, you need to add a<br>payment method to your account.</div>') +
        '<button class="addpm" id="w-add">' + IC.plus + 'Add payment method</button></div></div>';
      $('#w-add', main).addEventListener('click', function () { openSetup(false); });
      main.querySelector('.wallet').addEventListener('click', function (e) {
        var a = e.target.closest('[data-w]'); if (!a || a.disabled) return; closeMenus();
        var m = byId(S.wallet, a.getAttribute('data-id'));
        if (a.getAttribute('data-w') === 'default') { S.wallet.forEach(function (x) { x.def = x === m; }); syncToSupplier(); renderSettings(main); toast(brandName[m.b] + ' •••• ' + m.l + ' is now your default'); return; }
        var last = S.wallet.length === 1;
        $('#m-confirm-title').textContent = last ? 'Deleting Last Payment Method' : 'Remove ' + brandName[m.b] + ' •••• ' + m.l + '?';
        $('#m-confirm-body').textContent = last ? 'This is your final payment method. Its deletion may disrupt future transactions and you will no longer have access to the app. Consider retaining it for uninterrupted operations.'
          : m.def ? 'This is your default. Your next payment method becomes the default, and suppliers using this card switch to it.' : 'Suppliers using this card will switch to your default payment method.';
        modal('m-confirm');
        $('#confirm-go').onclick = function () {
          var wasDef = m.def; S.wallet = S.wallet.filter(function (x) { return x !== m; });
          if (wasDef && S.wallet[0]) S.wallet[0].def = true;
          S.suppliers.forEach(function (s) { if (s.vendorDefault === m.id) s.vendorDefault = null; });
          syncToSupplier(); modal(null); renderSettings(main); toast('Payment method removed');
          if (last) setTimeout(function () { if (current === 'portal' && !S.wallet.length) openSetup(true); }, 800); // no method, no portal
        };
      });
    }
    $$('[data-st]', main).forEach(function (b) { b.addEventListener('click', function () { p.setTab = b.getAttribute('data-st'); renderSettings(main); }); });
  }

  /* ---------- Screens ---------- */
  var screens = { supplier: $('#s-supplier'), email: $('#s-email'), signup: $('#s-signup'), portal: $('#s-portal') };
  var current = null;
  function show(name) {
    if (name === 'portal' && !S.signedUp) name = S.invited ? 'signup' : 'email';
    current = name; closeDrawer(); modal(null); abar(null); closeMenus();
    Object.keys(screens).forEach(function (k) { screens[k].classList.toggle('is-on', k === name); });
    document.body.classList.toggle('no-nav', name === 'email' || name === 'signup');
    $$('#rec [data-jump]').forEach(function (b) { var j = b.getAttribute('data-jump'); b.setAttribute('aria-current', String(j === name || (j === 'portal' && name === 'signup'))); });
    if (name === 'supplier') renderSupplier();
    if (name === 'email') renderMail();
    if (name === 'signup') setTimeout(function () { $('#f-pass').focus(); }, 300);
    if (name === 'portal') {
      renderPortal();
      if (!S.wallet.length) setTimeout(function () { if (current === 'portal' && !S.wallet.length) openSetup(true); }, 700); // required before anything else
    }
  }
  $$('[data-sup-page]').forEach(function (b) { b.addEventListener('click', function () { S.sup.page = b.getAttribute('data-sup-page'); renderSupplier(); }); });
  $$('[data-por-page]').forEach(function (b) { b.addEventListener('click', function () { S.por.page = b.getAttribute('data-por-page'); renderPortal(); }); });
  function restart() { S = fresh(); $('#signup-form').reset(); $('#f-email').value = 'twhite@pizzerialibretto.com'; $('#signup-go').disabled = true; show('supplier'); toast('Prototype reset'); }

  /* ---------- Keyboard: Esc closes, H hides controls, R restarts, "." autofills forms ---------- */
  document.addEventListener('keydown', function (e) {
    var t = e.target;
    if (e.key === 'Escape') {
      if ($$('.menu.is-open').length) { closeMenus(); return; }
      if ($('#drawer').classList.contains('is-on')) { closeDrawer(); return; }
      if (modalOpen('m-setup')) $('#setup-close').click();
      else if (modalOpen('m-stripe') || modalOpen('m-pad') || modalOpen('m-card')) modal('m-setup');
      else if ($('#scrim').classList.contains('is-on')) modal(null);
      return;
    }
    if ((e.key === ' ' || e.key === 'Enter') && t.classList && t.classList.contains('cbx')) { e.preventDefault(); t.click(); return; }
    if (e.key === '.' && (modalOpen('m-card') || current === 'signup')) {
      e.preventDefault();
      if (modalOpen('m-card')) { $('#card-num').value = '4242 4242 4242 1324'; $('#card-exp').value = '12 / 28 / 123'; cardBrand(); cardOk(); }
      else { $('#f-pass').value = 'libretto-2026'; $('#f-first').value = 'Tyler'; $('#f-last').value = 'White'; checkSignup(); }
      return;
    }
    if (/INPUT|SELECT|TEXTAREA/.test(t.tagName)) return;
    if (e.key === 'h' || e.key === 'H') $('#rec').classList.toggle('is-hidden');
    if (e.key === 'r' || e.key === 'R') restart();
  });

  var qs = new URLSearchParams(location.search);
  if (qs.has('clean')) $('#rec').classList.add('is-hidden');
  show(qs.get('start') || 'supplier');
})();
