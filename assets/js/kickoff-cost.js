/* Kickoff letter: "What skipping the kickoff costs" slider calculator.
   rework = people x weekly cost x weeks; kickoff = one hour of the same people (40h week). */
(function () {
  var root = document.querySelector("[data-kickoff-cost]");
  if (!root) return;
  var get = function (n) { return parseFloat(root.querySelector('input[name="' + n + '"]').value) || 0; };
  var out = function (k, v) { var el = root.querySelector('[data-kc-out="' + k + '"]'); if (el) el.textContent = v; };
  var bar = function (k, pct) { var el = root.querySelector('[data-kc-bar="' + k + '"]'); if (el) el.style.width = pct + "%"; };
  var money = function (v) { return "$" + Math.round(v).toLocaleString("en-US"); };
  var started = false;
  function update() {
    var p = get("people"), c = get("cost"), w = get("weeks");
    var kickoff = p * c / 40, rework = p * c * w;
    out("people", String(p));
    out("cost", money(c));
    out("weeks", w === 1 ? "1 week" : w + " weeks");
    out("kickoff", money(kickoff));
    out("rework", money(rework));
    out("ratio", rework > 0 ? Math.round(rework / kickoff) + "×" : "0×");
    if (!started) return;
    var max = Math.max(rework, kickoff, 1);
    bar("kickoff", kickoff / max * 100);
    bar("rework", rework / max * 100);
  }
  Array.prototype.forEach.call(root.querySelectorAll('input[type="range"]'), function (i) { i.addEventListener("input", update); });
  function start() { started = true; update(); }
  update();
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { start(); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(root);
  } else start();
})();
