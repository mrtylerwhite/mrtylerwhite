/**
 * newsletter-form.js — shared newsletter signup
 *
 * Any <form data-newsletter-form> posting to a Kit form URL gets the same flow
 * as the /newsletter/ page: browser POST straight to app.kit.com (a server
 * proxy trips Kit's bot guards), then redirect to /newsletter-confirmation/.
 *
 * Attribution (assets/js/attribution.js) is added as hidden fields[...] inputs
 * at submit, so Kit stores referrer, landing_page, utm_* and signup_page as
 * custom fields on the subscriber, in both the background and fallback POST.
 *
 * If that background request fails (privacy blockers and in-app browsers such
 * as LinkedIn's can reject it), the form falls back to a normal full-page
 * POST to Kit instead of showing an error, so the signup still lands.
 *
 * Markup:
 *   <form data-newsletter-form data-track-location="letters_inline"
 *         method="post" action="https://app.kit.com/forms/4969496/subscriptions">
 *     <input type="email" name="email_address" required>
 *     <button type="submit">Subscribe</button>
 *     <p data-newsletter-error role="alert" aria-live="polite"></p>
 *   </form>
 */
(function () {
  "use strict";

  var thankYouUrl = new URL("/newsletter-confirmation/", window.location.origin).href;

  function track(name, props) {
    if (typeof window.trackEvent === "function") window.trackEvent(name, props);
  }

  // Coarse browser bucket for diagnosing failed submits (no fingerprinting).
  function browserKind() {
    var ua = navigator.userAgent || "";
    if (/LinkedInApp/i.test(ua)) return "linkedin_app";
    if (/Instagram|FBAN|FBAV|Twitter/i.test(ua)) return "social_app";
    if (/Brave/i.test(ua) || (navigator.brave && true)) return "brave";
    if (/Safari/i.test(ua) && !/Chrome|Chromium|Android/i.test(ua)) return "safari";
    return "other";
  }

  // Hidden fields[key] inputs Kit's form endpoint saves as custom fields.
  function addAttribution(form) {
    if (!window.MTWAttribution) return;
    var f = window.MTWAttribution.fields();
    Object.keys(f).forEach(function (key) {
      var name = "fields[" + key + "]";
      var input = form.querySelector('input[name="' + name + '"]');
      if (!input) {
        input = document.createElement("input");
        input.type = "hidden";
        input.name = name;
        input.setAttribute("data-attribution", "");
        form.appendChild(input);
      }
      input.value = f[key];
    });
  }

  var TYPO_DOMAINS = {
    "gmial.com": "gmail.com", "gmai.com": "gmail.com", "gmal.com": "gmail.com", "gamil.com": "gmail.com",
    "gnail.com": "gmail.com", "gmaill.com": "gmail.com", "gmail.co": "gmail.com", "gmail.con": "gmail.com",
    "gmail.cm": "gmail.com", "gmail.om": "gmail.com", "gmail.comm": "gmail.com",
    "hotmial.com": "hotmail.com", "hotmai.com": "hotmail.com", "hotmal.com": "hotmail.com",
    "hotmail.co": "hotmail.com", "hotmail.con": "hotmail.com",
    "yaho.com": "yahoo.com", "yahooo.com": "yahoo.com", "yahoo.co": "yahoo.com", "yahoo.con": "yahoo.com",
    "outlok.com": "outlook.com", "outllook.com": "outlook.com", "outlook.co": "outlook.com", "outlook.con": "outlook.com",
    "iclod.com": "icloud.com", "icoud.com": "icloud.com", "icloud.co": "icloud.com", "icloud.con": "icloud.com"
  };

  function wire(form) {
    var btn = form.querySelector('[type="submit"]');
    var input = form.querySelector('input[type="email"]');
    var err = form.querySelector("[data-newsletter-error]");
    var location = form.getAttribute("data-track-location") || "unknown";

    // Background submit failed: record why, then post the form normally so the
    // visitor still gets subscribed (Kit shows its own confirmation page).
    function fallBack(reason) {
      track("newsletter_submit_error", { location: location, reason: reason, browser: browserKind() });
      track("newsletter_submit_fallback", { location: location, reason: reason });
      if (btn) btn.textContent = "Subscribing…";
      HTMLFormElement.prototype.submit.call(form);
    }

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      if (err) err.textContent = "";
      var email = input ? String(input.value).trim() : "";
      if (!email) {
        if (err) err.textContent = "Please enter your email.";
        if (input) input.focus();
        return;
      }
      // Common domain typos bounce and hurt deliverability for the whole list.
      // Same list as TYPO_DOMAINS in api/_lib/bot-guard.js (the API forms check server-side).
      var at = email.lastIndexOf("@");
      var fix = at > 0 ? TYPO_DOMAINS[email.slice(at + 1).toLowerCase()] : null;
      if (fix) {
        if (err) err.textContent = "Did you mean " + email.slice(0, at) + "@" + fix + "? Please check your email address.";
        if (input) input.focus();
        track("newsletter_submit_error", { location: location, reason: "email_typo" });
        return;
      }
      if (btn) btn.disabled = true;
      try {
        // Record where the signup came from in Kit (Signup Source field): location + page path
        var src = form.querySelector("[data-signup-source]");
        if (src && src.value.indexOf("/") === -1) src.value = src.value + " " + window.location.pathname;
        addAttribution(form);
        var res = await fetch(form.action, {
          method: "POST",
          body: new URLSearchParams(new FormData(form)),
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          redirect: "manual",
          mode: "cors",
        });
        var ok = res.type === "opaqueredirect" || res.status === 0 || (res.status >= 200 && res.status < 400);
        if (!ok) return fallBack("http_" + res.status);
        track("newsletter_submit_success", { location: location });
        track("generate_lead", { lead_magnet: "newsletter", location: location });
        window.location.assign(thankYouUrl);
      } catch (_) {
        fallBack("network");
      }
    });
  }

  document.querySelectorAll("form[data-newsletter-form]").forEach(wire);
})();
