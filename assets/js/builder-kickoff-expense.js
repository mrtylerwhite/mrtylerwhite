/**
 * Builder Kickoff: "Get your company to pay for it" dialog.
 * Opens from .pr-buy__expense, offers the approval PDF, a manager email, and an
 * invoice request form that posts to /api/invoice-request (saved in Kit).
 */
(function () {
  "use strict";

  var dialog = document.getElementById("bk-expense");
  var openers = document.querySelectorAll(".pr-buy__expense, [data-bk-expense-open]");
  if (!dialog || !openers.length || typeof dialog.showModal !== "function") return;

  var form = document.getElementById("bk-invoice-form");
  var errorEl = dialog.querySelector(".bk-expense__error");
  var doneEl = dialog.querySelector(".bk-expense__done");
  var submit = form.querySelector(".bk-expense__submit");
  var guard = null;

  function track(name, props) {
    if (window.trackEvent) window.trackEvent(name, props || {});
  }

  function open() {
    if (!guard && window.MTWBotGuard) guard = window.MTWBotGuard.create(form);
    dialog.showModal();
    document.documentElement.classList.add("bk-expense-open");
  }

  function close() { dialog.close(); }

  openers.forEach(function (el) { el.addEventListener("click", open); });
  dialog.addEventListener("close", function () {
    document.documentElement.classList.remove("bk-expense-open");
  });
  dialog.querySelectorAll("[data-bk-expense-close]").forEach(function (b) {
    b.addEventListener("click", close);
  });
  /* Click on the backdrop closes it. */
  dialog.addEventListener("click", function (e) {
    if (e.target === dialog) close();
  });

  function showError(msg) {
    errorEl.textContent = msg;
    errorEl.hidden = !msg;
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    showError("");
    if (!form.checkValidity()) {
      var bad = form.querySelector(":invalid");
      var label = bad && bad.closest("label") ? bad.closest("label").querySelector("span").firstChild.textContent.trim() : "the form";
      showError("Please check " + label.toLowerCase() + ".");
      if (bad) bad.focus();
      return;
    }

    var data = Object.fromEntries(new FormData(form).entries());
    submit.disabled = true;
    submit.textContent = "Sending…";
    try {
      if (guard) Object.assign(data, await guard.payload());
      if (window.MTWAttribution) data.attribution = window.MTWAttribution.fields();
      var res = await fetch("/api/invoice-request/", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data),
      });
      var json = await res.json().catch(function () { return {}; });
      if (!res.ok || !json.success) throw new Error(json.error || "");
      form.hidden = true;
      doneEl.hidden = false;
      track("builder_kickoff_invoice_request", { location: "expense_dialog", seats: Number(data.seats) || 1 });
    } catch (err) {
      showError(err.message || "Something went wrong. Please try again, or email tyler@mrtylerwhite.com.");
      if (guard) guard.reset();
    } finally {
      submit.disabled = false;
      submit.textContent = "Request invoice";
    }
  });
})();
