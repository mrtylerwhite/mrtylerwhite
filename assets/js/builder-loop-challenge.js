/**
 * /builder-loop-challenge/: applies window.challengeConfig (builder-loop-challenge/challenge-config.js).
 *
 *   [data-blc="key"]        text from config[key]
 *   [data-blc-href="key"]   href from config[key]
 *   [data-blc-schedule]     list rebuilt from config.schedule
 *   [data-blc-testimonials] section shown only when config.showTestimonials is true,
 *                           cards rebuilt from config.testimonials
 *   form [data-blc-form-id] gets the Kit form ID as data-kit-form-id (sent by lead-form.js)
 *
 * The HTML ships with the same placeholder text, so the page reads the same without JS.
 */
(function () {
  "use strict";

  var cfg = window.challengeConfig;
  if (!cfg) return;

  function has(key) {
    return Object.prototype.hasOwnProperty.call(cfg, key) && cfg[key] != null;
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  document.querySelectorAll("[data-blc]").forEach(function (node) {
    var key = node.getAttribute("data-blc");
    if (has(key)) node.textContent = String(cfg[key]);
  });

  document.querySelectorAll("[data-blc-href]").forEach(function (node) {
    var key = node.getAttribute("data-blc-href");
    if (has(key)) node.setAttribute("href", String(cfg[key]));
  });

  var schedule = document.querySelector("[data-blc-schedule]");
  if (schedule && Array.isArray(cfg.schedule)) {
    var frag = document.createDocumentFragment();
    cfg.schedule.forEach(function (item) {
      var li = el("li", "pr-component-card blc-week");
      li.appendChild(el("span", "pr-component-card__time blc-week__label", [item.week, item.date].filter(Boolean).join(" · ")));
      li.appendChild(el("h3", "pr-component-card__heading", item.title || ""));
      li.appendChild(el("p", "pr-component-card__body", item.body || ""));
      frag.appendChild(li);
    });
    schedule.replaceChildren(frag);
  }

  var quotes = document.querySelector("[data-blc-testimonials]");
  if (quotes) {
    var list = quotes.querySelector("[data-blc-testimonial-list]");
    if (list && Array.isArray(cfg.testimonials)) {
      var qfrag = document.createDocumentFragment();
      cfg.testimonials.forEach(function (t) {
        var fig = el("figure", "blc-quote");
        var bq = el("blockquote", null, t.quote || "");
        fig.appendChild(bq);
        fig.appendChild(el("figcaption", null, t.attribution || ""));
        qfrag.appendChild(fig);
      });
      list.replaceChildren(qfrag);
    }
    quotes.hidden = cfg.showTestimonials !== true;
  }

  document.querySelectorAll("form[data-blc-form-id]").forEach(function (form) {
    if (has("kitFormId")) form.setAttribute("data-kit-form-id", String(cfg.kitFormId));
  });
})();
