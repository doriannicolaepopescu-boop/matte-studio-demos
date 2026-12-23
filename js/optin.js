/* Opt-in form on /audit/ and /receptionist/. There is no backend: it opens the visitor's email app with the
   request, the exact consent text, its version and the time, so the email itself is the record of consent.
   When the wording of a consent text changes, change data-consent-version on the form too. */
(function () {
  "use strict";
  var form = document.getElementById("optin");
  var status = form.querySelector(".form__status");
  var text = function (el) { return el.textContent.replace(/\s+/g, " ").trim(); };

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var bad = null;
    form.querySelectorAll("[required]").forEach(function (el) {
      if (el.name === "website" && el.value.trim() && !/^https?:\/\//i.test(el.value.trim())) el.value = "https://" + el.value.trim();
      var ok = el.checkValidity() && (el.name !== "website" || /^https?:\/\/[^\s/]+\.[^\s/.]{2,}/i.test(el.value));
      el.closest(".field, .check").classList.toggle("is-invalid", !ok);
      el.setAttribute("aria-invalid", String(!ok));
      if (!ok && !bad) bad = el;
    });
    if (bad) {
      status.className = "form__status is-err";
      status.textContent = form.getAttribute("data-err-" + bad.name);
      bad.focus();
      return;
    }
    var lines = [];
    form.querySelectorAll(".field").forEach(function (f) { lines.push(text(f.querySelector("span")).replace("?", "") + ": " + f.querySelector("input, select").value.trim()); });
    lines.push("", "[x] " + text(form.querySelector(".check span")), "", "Consent: " + form.dataset.consentVersion, "Time: " + new Date().toISOString(), "Page: " + location.origin + location.pathname);
    if (window.MS_SOURCE) lines.push("Source: " + window.MS_SOURCE); // from source.js
    location.href = "mailto:mattestudiosrl@gmail.com?subject=" + encodeURIComponent(form.dataset.subject) + "&body=" + encodeURIComponent(lines.join("\r\n"));
    status.className = "form__status is-ok";
    status.textContent = form.dataset.ok;
  });
  form.addEventListener("input", function (ev) {
    var w = ev.target.closest(".is-invalid");
    if (w) { w.classList.remove("is-invalid"); ev.target.removeAttribute("aria-invalid"); status.textContent = ""; }
  });
})();
