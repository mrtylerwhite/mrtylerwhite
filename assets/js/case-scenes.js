/* Case study scenes: plays each app scene once when it scrolls into view, again on hover.
   Steps live in data-steps: [ms, "to", selector] moves the cursor, [ms, "tap", class] presses and adds a state,
   [ms, "add", class] adds a state, [ms, "hide"] fades the cursor out. */
(function () {
  "use strict";
  var scenes = [].slice.call(document.querySelectorAll(".sx[data-steps]"));
  var header = document.getElementById("main-header");
  var shell = header && header.querySelector(".et_menu_container");
  if (shell) {
    var zones = document.querySelectorAll("[data-nav-theme]"), queued = false;
    var check = function () {
      queued = false;
      var r = shell.getBoundingClientRect(), y = r.top + r.height / 2, dark = false;
      for (var i = 0; i < zones.length; i++) { var s = zones[i].getBoundingClientRect(); if (s.top <= y && s.bottom > y) { dark = true; break; } }
      header.classList.toggle("main-header--on-dark", dark);
    };
    var ask = function () { if (!queued) { queued = true; requestAnimationFrame(check); } };
    addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); check();
  }
  if (!scenes.length) return;
  var states = ["s0", "s1", "s2", "s3", "s4", "s5", "s6", "s7"];
  function steps(el) { return JSON.parse(el.getAttribute("data-steps")); }
  if (!("IntersectionObserver" in window) || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) {
    scenes.forEach(function (el) { steps(el).forEach(function (s) { if ((s[1] === "tap" || s[1] === "add") && s[2] !== "s0") el.classList.add(s[2]); }); el.classList.add("is-still"); });
    return;
  }
  function play(el) {
    (el._t || []).forEach(clearTimeout); el._t = [];
    el.classList.add("is-reset"); states.forEach(function (s) { el.classList.remove(s); });
    var art = el.querySelector(".sx-ar"), cur = el.querySelector(".sx-cur");
    cur.style.transition = "none"; cur.style.opacity = "0"; cur.style.transform = "translate(" + art.offsetWidth * 0.6 + "px," + art.offsetHeight * 0.82 + "px)";
    void el.offsetWidth; el.classList.remove("is-reset"); cur.style.transition = "";
    el._busy = true;
    var list = steps(el);
    list.forEach(function (s) {
      el._t.push(setTimeout(function () {
        if (s[1] === "to") {
          var t = el.querySelector(".sx-ar " + s[2]); if (!t) return;
          var a = art.getBoundingClientRect(), b = t.getBoundingClientRect();
          var px = b.width > 60 ? 0.72 : 0.5;
          cur.style.opacity = "1"; cur.style.transform = "translate(" + (b.left - a.left + b.width * px - 5) + "px," + (b.top - a.top + b.height * 0.5 - 3) + "px)";
        } else if (s[1] === "tap") {
          cur.classList.add("tap"); el._t.push(setTimeout(function () { cur.classList.remove("tap"); el.classList.add(s[2]); }, 140));
        } else if (s[1] === "add") el.classList.add(s[2]);
        else if (s[1] === "hide") { cur.style.opacity = "0"; }
      }, s[0]));
    });
    el._t.push(setTimeout(function () { el._busy = false; el._done = true; }, list[list.length - 1][0] + 1800));
  }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (!e.isIntersecting) return; io.unobserve(e.target); play(e.target.closest(".sx")); });
  }, { threshold: 0.55 });
  scenes.forEach(function (el) {
    io.observe(el.querySelector(".sx-fr") || el.querySelector(".sx-ar"));
    el.addEventListener("pointerenter", function (ev) { if (ev.pointerType === "mouse" && el._done && !el._busy) play(el); });
  });
})();
