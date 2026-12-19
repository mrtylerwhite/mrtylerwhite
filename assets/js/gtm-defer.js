/**
 * Defer Google tag (GT-NBP3W94) until idle or first user interaction.
 *
 * Google Consent Mode: analytics storage is "denied" (cookieless pings only)
 * until the visitor accepts in the consent card (consent.js), then upgraded.
 * Outside the ask-first regions it starts "granted" (see middleware.js).
 *
 * Never loads on local/dev hosts (localhost, 127.0.0.1, LAN IPs, .local) —
 * without this guard, running `npm run dev` / `vercel dev` sends real
 * events straight into the production GA4 property.
 */
(function () {
  "use strict";

  var host = window.location.hostname;
  var isLocalDev =
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "0.0.0.0" ||
    host === "[::1]" ||
    /^192\.168\./.test(host) ||
    /^10\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
    /\.local$/.test(host);
  if (isLocalDev) return;

  // Tyler's own devices: visit any page once with ?internal=1 to stop GA in
  // that browser for good (?internal=0 turns it back on). Keeps his own
  // browsing out of reports, wherever his phone's carrier says he is.
  try {
    var internalParam = new URLSearchParams(window.location.search).get("internal");
    if (internalParam === "1") window.localStorage.setItem("mtw-internal", "1");
    if (internalParam === "0") window.localStorage.removeItem("mtw-internal");
    if (window.localStorage.getItem("mtw-internal") === "1") return;
  } catch (_) {
    /* storage blocked: track as normal */
  }

  var GTM_ID = "GT-NBP3W94";
  var loaded = false;

  // Stored choice wins; with none, analytics are on only outside the
  // ask-first regions (mtw_geo=0, set by middleware.js).
  function analyticsGranted() {
    try {
      var c = JSON.parse(window.localStorage.getItem("mtw-consent") || "null");
      if (c && (c.v === "granted" || c.v === "denied")) return c.v === "granted";
    } catch (_) {
      /* fall through to region default */
    }
    return /(?:^|;\s*)mtw_geo=0(?:;|$)/.test(document.cookie);
  }

  function loadGtm() {
    if (loaded) return;
    loaded = true;
    detachInteraction();

    window.dataLayer = window.dataLayer || [];
    function gtag() {
      window.dataLayer.push(arguments);
    }
    window.gtag = gtag;
    gtag("consent", "default", {
      analytics_storage: analyticsGranted() ? "granted" : "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    gtag("set", "linker", { domains: ["mrtylerwhite.com"] });
    gtag("js", new Date());
    gtag("set", "developer_id.dZTNiMT", true);

    var script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + GTM_ID;
    script.id = "google_gtagjs-js";
    document.head.appendChild(script);
    gtag("config", GTM_ID);
  }

  function detachInteraction() {
    ["pointerdown", "keydown", "touchstart"].forEach(function (name) {
      document.removeEventListener(name, loadGtm, true);
    });
  }

  function attachInteraction() {
    ["pointerdown", "keydown", "touchstart"].forEach(function (name) {
      document.addEventListener(name, loadGtm, { capture: true, passive: true, once: true });
    });
  }

  function scheduleIdle() {
    if ("requestIdleCallback" in window) {
      requestIdleCallback(loadGtm, { timeout: 4000 });
    } else {
      setTimeout(loadGtm, 2500);
    }
  }

  document.addEventListener("mtw:consent", function (e) {
    if (typeof window.gtag !== "function") return;
    window.gtag("consent", "update", {
      analytics_storage: e.detail && e.detail.analytics ? "granted" : "denied",
    });
  });

  attachInteraction();
  // Wait a few seconds after load (or the first interaction, above) so the
  // 180 KB tag never competes with the page's headline in PageSpeed.
  function afterLoad() { setTimeout(scheduleIdle, 3000); }
  if (document.readyState === "complete") {
    afterLoad();
  } else {
    window.addEventListener("load", afterLoad, { once: true });
  }
})();
