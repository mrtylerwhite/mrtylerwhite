// Live scenes for the Notch case study. Each scene is the real product redrawn in HTML:
// either the full app (full: true) or a close-up panel over the app. Steps run in assets/js/case-scenes.js.
const IMG = "/assets/images";
const sv = (p, w = 14, sw = 1.8) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const I = {
  search: sv('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>', 12), down: sv('<path d="m6 9 6 6 6-6"/>', 10, 2.2), dots: sv('<path d="M5 12h.01M12 12h.01M19 12h.01"/>', 12, 2.6),
  ok: sv('<path d="m5 12.5 4.5 4.5L19 7.5"/>', 13, 2.6), x: sv('<path d="M6 6l12 12M18 6 6 18"/>', 14, 2), arrow: sv('<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>', 13, 2), lock: sv('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', 13),
  bank: sv('<path d="M3 9.5 12 4l9 5.5M4 20h16M6 10v7M10 10v7M14 10v7M18 10v7"/>', 15), card: sv('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 10h18"/>', 15), mail: sv('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>', 14),
  home: sv('<path d="M4 11 12 4l8 7v9H4zM10 20v-6h4v6"/>', 12), bill: sv('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6"/>', 12), user: sv('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M6.500 18.500a6 6 0 0 1 11 0"/>', 12), truck: sv('<path d="M3 7h11v10H3zM14 10h4l3 3v4h-7"/><circle cx="7" cy="18" r="1.5"/><circle cx="17" cy="18" r="1.5"/>', 12), gear: sv('<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M5.600 18.400l2.100-2.100M16.300 7.700l2.100-2.100"/>', 12),
};
const cursor = '<svg class="sx-cur" viewBox="0 0 24 24"><path d="M5 3.2v15.6l4.3-3.900 2.700 6 3-1.300-2.700-5.900h5.900z" fill="#141113" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const logo = `<img class="sx-logo" src="${IMG}/home/case-notch-logo.webp" width="182" height="74" alt="" loading="lazy" decoding="async">`;
const chip = (kind, n) => ({ visa: "<i class='v'>VISA</i>", amex: "<i class='a'>AMEX</i>", mc: "<i class='m'></i>", chase: "<i class='c'></i>" }[kind] + `•••• ${n}`);

/* ── The two apps ── */
const side = (items, on) => `<span class="sx-sb">${logo}${items.map(([ic, t]) => `<span${t === on ? ' class="on"' : ""}>${ic}${t}</span>`).join("")}</span>`;
const supplierNav = [[I.home, "Home"], [I.bill, "Invoices"], [I.bank, "Payouts"], [I.user, "Customers"], [I.gear, "Settings"]];
const customerNav = [[I.bill, "Bills"], [I.truck, "Suppliers"], [I.gear, "Settings"]];
// "Before|After" = the label a filter shows before and after it is picked.
const filters = (list, menu = "") => `<span class="sx-fl">${list.map((t) => { const [a, b] = t.split("|"); return b ? `<span class="act"><span class="a0">${a}</span><span class="a1">${b}</span>${I.down}<span class="mu">${menu}</span></span>` : `<span>${a}${I.down}</span>`; }).join("")}</span>`;
const searchBox = (t) => `<span class="sx-se">${I.search}${t}</span>`;

const BILLS = [["$927.62", 1, "Dec 1, 2026", "Rowe Beef", "06566363"], ["$332.26", 1, "Dec 3, 2026", "Rainhard Brewing", "06566289"], ["$324.32", 1, "Dec 6, 2026", "Brothers foodservice", "06566067"], ["$742.00", 1, "Dec 10, 2026", "Sirna &amp; Sons", "06566141"], ["$324.32", 0, "Dec 14, 2026", "Juice Concepts", "06565956"], ["$189.40", 0, "Dec 15, 2026", "McCarney Produce", "06566104"], ["$332.26", 0, "Dec 16, 2026", "Rainhard Brewing", "06566252"], ["$324.32", 0, "Dec 17, 2026", "Brothers Produce", "06566178"], ["$512.10", 0, "Dec 18, 2026", "Juice Concepts", "06565993"], ["$268.75", 0, "Dec 19, 2026", "Brothers Produce", "06566215"], ["$404.08", 0, "Dec 20, 2026", "Juice Concepts", "06566030"], ["$927.62", 0, "Dec 21, 2026", "Rowe Beef", "06566326"]];
const bills = ({ method = ["visa", "1324"], on = false, pick = [], extra = "" } = {}) => `<span class="sx-w">${side(customerNav, "Bills")}<span class="sx-mn"><span class="sx-ti">Bills</span><span class="sx-su">$5,609.05 open across 12 bills</span>${searchBox("Search by invoice number or supplier")}${filters(["Status", "Supplier", "Due date", "Invoice date"])}
<span class="sx-tr sx-tr--b th"><span class="ck"></span><span>Amount</span><span>Status</span><span class="hm">Due date</span><span>Supplier</span><span>Payment method</span><span class="hm">Invoice #</span></span>${BILLS.map(([a, o, d, n, v], k) => `<span class="sx-tr sx-tr--b${pick.includes(k) ? " pick" : ""}"><span class="ck">${I.ok}</span><span>${a}</span><span class="st${o ? " o" : ""}"><span>${o ? "Overdue" : "Open"}</span><span class="pd">Paid</span></span><span class="hm">${d}</span><span class="el">${n}</span><span class="pm${on ? " in" : ""}" style="--i:${k}">${chip(...method)}</span><span class="hm">${v}</span></span>`).join("")}</span><span class="sx-dm"></span>${extra}</span>`;

const CUSTOMERS = [["Bistro Bliss", "$500.00", "$0.00", ["amex", "8399"], 1, "7"], ["Green Fork Cafe", "$210.00", "$0.00", null, 0, "15"], ["Harbour Noodle Bar", "$1,800.00", "$640.00", ["mc", "5521"], 0, "16"], ["Maple and Ash", "$0.00", "$0.00", null, 0, "18"], ["Olive Branch Deli", "$430.00", "$430.00", ["visa", "7781"], 0, "19", "Expired"], ["Pizzeria Libretto", "$1,240.50", "$0.00", null, 0, "1"], ["Rustic Roots", "$320.00", "$0.00", ["amex", "8399"], 1, "11"], ["Savory Symphony", "$750.00", "$120.00", ["amex", "8399"], 1, "9"], ["The Spicy Spoon", "$500.00", "$500.00", null, 0, "6"], ["Sunset Bistro", "$1,120.00", "$0.00", ["chase", "6789"], 1, "21"], ["The Urban Oven", "$910.00", "$300.00", ["amex", "8399"], 1, "13"]];
const customers = ({ rows = CUSTOMERS, label = "Payment method", label2 = "AutoPay", menu, extra = "" } = {}) => `<span class="sx-w">${side(supplierNav, "Customers")}<span class="sx-mn"><span class="sx-ti">Customers</span>${searchBox("Search by name or email")}${filters([label, label2, "Sort by"], menu)}
<span class="sx-tr sx-tr--c th"><span class="ck"></span><span>Name</span><span class="hp">Open balance</span><span class="hm">Overdue</span><span>Payment method</span><span class="hm">Customer ID</span></span>${rows.map(([n, a, o, m, auto, id, tag], k) => `<span class="sx-tr sx-tr--c${m ? " has" : " none"}${auto ? " auto" : ""}" data-c="${id}"><span class="ck">${I.ok}</span><span class="nm"><span class="el">${n}</span><em class="inv">Invited</em></span><span class="hp">${a}</span><span class="hm">${o}</span><span class="pm${m ? " in" : " gap"}" style="--i:${k}">${m ? chip(...m) : ""}${auto ? "<em class='ap'>AutoPay</em>" : ""}${tag ? `<em class='ex'>${tag}</em>` : ""}</span><span class="hm id">cus_NB5r9FzyAMOS${id}</span></span>`).join("")}</span><span class="sx-dm"></span>${extra}</span>`;

/* ── Shared pieces for the front panel ── */
const modal = () => `<span class="sx-pn"><span class="hd"><b>Setup Your Payment Method</b><span class="xx">${I.x}</span><small>Please take a moment to set up your payment method before proceeding.</small></span><span><span class="op op1"><i></i>${I.bank}Setup Canadian Bank Account</span><span class="op op2"><i></i>${I.card}Setup a Credit Card</span></span><span><span class="bt go off">Configure</span><small class="nt">Setting up your payment method pre-authorizes it for use.</small></span></span>`;
const method = (kind, name, n, tag, cls = "") => `<span class="vs ${cls}">${{ visa: "<i class='v'>VISA</i>", chase: "<i class='c'></i>" }[kind]}<span><b>${name}</b><small>Ending in •••• ${n}</small></span>${tag ? `<em class="df">${tag}</em>` : ""}</span>`;
const wallet = (rows, toast) => `<span class="tb"><span>General</span><span class="on">Wallet</span></span><b class="wt">Stored Payment Methods</b><small>Manage and pre-authorize payment methods for supplier bills.</small>${rows}<span class="ad">+ Add payment method</span><span class="bt ok toast">${I.ok}${toast}</span>`;

const scene = ({ id, flip, dim, full, k, h, p, back, front, steps, w = 18 }) => `<section class="sx${full ? " sx--full" : ""}${flip ? " sx--flip" : ""}${dim ? " sx--dim" : ""} sx-${id}" data-steps='${JSON.stringify(steps)}'>
  <div class="sx-tx"><p class="sx-ey">${k}</p><h3 id="${id}">${h}</h3>${p.map((t) => `<p>${t}</p>`).join("")}</div>
  <div class="sx-ar" aria-hidden="true"><span class="sx-bz sx-bk"><span class="sx-in">${back}</span></span>${front ? `<span class="sx-bz sx-fr" style="--w:${w}rem"><span class="sx-in">${front}</span></span>` : ""}${cursor}</div>
</section>`;

const tick = `<u>${I.ok}</u>`;
const toast = (t) => `<span class="tst">${I.ok}<span>${t}</span></span>`;
const withAutoPay = CUSTOMERS.map((c) => (c[0] === "Pizzeria Libretto" ? ["Pizzeria Libretto", "$0.00", "$0.00", ["chase", "6789"], 1, "1"] : c));
const FILTER = [[500, "to", ".act"], [1300, "tap", "s1"], [1800, "to", ".m3"], [2600, "tap", "s2"], [3100, "add", "s3"], [4200, "hide"]];

export const scenes = {
  before: scene({ id: "before", full: true, k: "Before", h: "Every empty cell was an invoice someone had to chase", p: ["Filter a supplier&#8217;s list down to the customers with <b>nothing on file</b>, and there they are. No card, no bank account, nothing to charge."],
    back: customers({ label: "Payment method|No payment method", menu: `<span class="m1">All${tick}</span><span class="m2">Has payment method</span><span class="m3">No payment method${tick}</span><span class="m4">Expired card on file</span>` }),
    steps: FILTER }),

  invite: scene({ id: "invite", full: true, k: "Step 1 &middot; Supplier", h: "Invite everyone with nothing on file", p: ["Select the customers, send one branded invite. It only counts customers who still need a method, so <b>nobody who&#8217;s already set up gets nagged</b>."],
    back: customers({ extra: `<span class="sel"><span class="cnt"><b class="n1">1</b><b class="n2">2</b><b class="n3">3</b><b class="n4">4</b></span><span class="cs">selected</span><span class="go bt">Send Payment Portal Invitation</span></span>${toast("Payment portal invitations successfully sent to 4 customers!")}` }),
    steps: [[500, "to", '[data-c="15"] .ck'], [1200, "tap", "s1"], [1500, "to", '[data-c="18"] .ck'], [2000, "tap", "s2"], [2250, "to", '[data-c="1"] .ck'], [2750, "tap", "s3"], [3000, "to", '[data-c="6"] .ck'], [3500, "tap", "s4"], [4000, "to", ".go"], [4900, "tap", "s5"], [6200, "hide"]] }),

  email: scene({ id: "email", flip: true, k: "Step 2 &middot; Customer", h: "Lead with their invoices. Ask second.", p: ["The email sells one thing: <b>every invoice in one place</b>. The payment ask only comes once the customer is in."],
    back: `<span class="sx-w sx-mail"><span class="ml">${logo}<span class="sx-ti">Simplify Your Payments</span><span class="art"><img src="${IMG}/case-studies/notch/email-art.webp" width="794" height="494" alt="" loading="lazy" decoding="async"></span><span class="bt go1">Set Up Your Account Now${I.arrow}</span><small>If you have any questions, please call us.</small></span></span>`, w: 17,
    front: `<span class="su">${logo}<small class="ct">Get Started! Create your account</small><small>Business Name</small><span class="fi dis">Pizzeria Libretto</span><small>Email</small><span class="fi dis">twhite@pizzerialibretto.com</span><small>Password</small><span class="fi pw"><span class="ty">••••••••••••</span></span><span class="bt go off"><span class="l1">Continue</span><span class="l2">${I.ok}Account created</span></span></span>`,
    steps: [[600, "to", ".pw"], [1400, "tap", "s1"], [3000, "add", "s2"], [3200, "to", ".go"], [4000, "tap", "s3"], [5000, "hide"]] }),

  rule: scene({ id: "the-rule", full: true, dim: true, k: "Step 3 &middot; The rule", h: "You can&#8217;t close it. That&#8217;s the point.", p: ["No card or bank account, no bills. Clicking the X does nothing. <b>Add a method and the whole portal opens.</b>"],
    back: bills({ method: ["chase", "6789"], extra: `<span class="mod">${modal()}</span>${toast("You&#8217;ve successfully attached your pre-authorized payment method")}` }),
    steps: [[600, "to", ".xx"], [1400, "tap", "s0"], [2500, "to", ".op1"], [3200, "tap", "s1"], [4000, "to", ".go"], [4700, "tap", "s2"], [5900, "hide"]] }),

  wallet: scene({ id: "wallet", k: "Step 4 &middot; Shared wallet", h: "Add it once. Use it for every supplier.", p: ["Customers who pay several suppliers keep every method in one wallet, so <b>the second and third capture get easier</b>."],
    back: bills({ on: true }),
    front: `<span class="wa"><span class="tb"><span>General</span><span class="on">Wallet</span></span><b class="wt">Stored Payment Methods</b><small>Manage and pre-authorize payment methods for supplier bills.</small>${method("visa", "Visa", "1324", "Default")}${method("chase", "Chase", "6789", "", "nw")}<span class="ad">+ Add payment method</span><span class="bt ok toast">${I.ok}Chase •••• 6789 added to your wallet</span></span>`,
    steps: [[700, "to", ".ad"], [1600, "tap", "s1"], [2500, "add", "s2"], [3600, "hide"]] }),

  pay: scene({ id: "pay", flip: true, k: "One overview, one button", h: "Four bills, two suppliers, one click", p: ["Selected bills group by supplier, credits apply, and <b>one button pays them all</b>."],
    back: bills({ on: true, pick: [4, 5, 8, 10] }),
    front: `<span class="po"><b class="wt">Payment Overview</b><span class="ln"><span><b>Juice Concepts</b><small>3 x Invoices</small></span><u>$1,240.50</u></span><span class="pw2">Pay with<em>Visa •••• 1324${I.down}</em></span><span class="ln"><span><b>McCarney Produce</b><small>1 x Invoice</small></span><u>$189.40</u></span><span class="pw2">Pay with<em>Visa •••• 1324${I.down}</em></span><span class="tt">Total<u>$1,429.90</u></span><span class="bt go"><span class="l1">Pay $1,429.90</span><span class="l2">${I.ok}4 bills paid</span></span></span>`,
    steps: [[800, "to", ".go"], [1800, "tap", "s1"], [3000, "hide"]] }),

  autopay: scene({ id: "autopay", full: true, k: "Step 5 &middot; AutoPay", h: "Flip it once and invoices collect themselves", p: ["The supplier turns AutoPay on with one toggle. The customer&#8217;s preferred method is <b>already selected</b>."],
    back: customers({ rows: withAutoPay, extra: `<span class="drw"><span class="dr"><b class="wt">Pizzeria Libretto</b><span class="tb"><span class="on">Payment</span><span>Notifications</span><span>Contact</span></span><small class="gl">Methods</small><span class="mr"><i class="v">VISA</i>•••• 1324</span><span class="mr"><i class="c"></i>•••• 6789<em class="df">Default</em></span><span class="tg"><span><b>AutoPay</b><small>Charge this customer automatically for new invoices.</small></span><span class="sw"><i></i></span></span><span class="ch"><span><small>Charged on</small><em>Due date${I.down}</em></span><span><small>Charge to</small><em>Chase •••• 6789${I.down}</em></span></span><span class="bt go off">Save</span></span></span>${toast("Auto payment method successfully updated")}` }),
    steps: [[500, "to", '[data-c="1"] .nm'], [1300, "tap", "s1"], [2000, "to", ".sw"], [2900, "tap", "s2"], [3700, "to", ".go"], [4500, "tap", "s3"], [5900, "hide"]] }),

  after: scene({ id: "after", full: true, k: "After", h: "Same list. Now it collects itself.", p: ["Filter to AutoPay on, and every row has a method and nobody to chase. <b>New invoices collect without a follow-up.</b>"],
    back: customers({ label2: "AutoPay|AutoPay on", rows: withAutoPay, menu: `<span class="m1">All${tick}</span><span class="m3">AutoPay on${tick}</span><span class="m4">AutoPay off</span>` }),
    steps: FILTER }),

  options: `<div class="sx-opts">
  <div><span class="oa oa1" aria-hidden="true">${["06566363", "06566289", "06566067"].map((n, k) => `<span>${I.mail}<span><b>Following up on invoice ${n}</b><small>${["Third reminder", "Second reminder", "First reminder"][k]}</small></span></span>`).join("")}</span><p class="sx-on">1. Keep chasing</p><p>Leave the product alone and keep emailing about old invoices. Cheapest to build, and it was the friction we were trying to remove.</p></div>
  <div><span class="oa oa2" aria-hidden="true"><span class="r"><b>$927.62</b>Rowe Beef</span><span class="r"><b>$332.26</b>Rainhard Brewing</span><span class="r lk"><b>$324.32</b>Brothers foodservice${I.lock}</span><span class="r lk"><b>$742.00</b>Sirna &amp; Sons${I.lock}</span><em>Skip for now</em></span><p class="sx-on">2. A soft gate</p><p>Keep the portal open and lock only some data until a method is added. Less friction up front, but the ask is easy to skip.</p></div>
  <div class="pk"><span class="oa oa3" aria-hidden="true"><span class="g"><b>Setup Your Payment Method</b><span>${I.bank}Bank account</span><span>${I.card}Credit card</span></span></span><p class="sx-on">3. A gate up front<em>My pick</em></p><p>Make the payment method the first step. The incentive is the portal itself: every invoice from every supplier in one place.</p></div>
</div>`,
};
