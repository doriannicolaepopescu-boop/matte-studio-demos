/* Opt-in form on /audit/ and /receptionist/. There is no backend: it opens the visitor's email app with the
   request. Offers are a separate, optional choice: only if that box is ticked does the email get "Offers: yes" with the
   exact text, its version and the time, so the email itself is the record of consent. A request without it is answered
   the same way, and must not be used to send offers.
   The same request is also shown under the button, for visitors who use webmail or have no email app. It is not sent from
   here, and it is hidden as soon as the form changes, so nobody copies an old version.
   When the wording of the offers text changes, change data-consent-version on the form too.
   When this file changes, raise ?v= in the four pages, so nobody runs an old cached copy. */
(function () {
  "use strict";
  var TO = "mattestudiosrl@gmail.com";
  var form = document.getElementById("optin");
  var ready = form.querySelector(".ready");
  var status = form.querySelector(".form__status");
  var text = function (el) { return el.textContent.replace(/\s+/g, " ").trim(); };

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var bad = null;
    form.querySelectorAll("[required]").forEach(function (el) {
      if (el.name === "website" && el.value.trim() && !/^https?:\/\//i.test(el.value.trim())) el.value = "https://" + el.value.trim();
      var ok = el.checkValidity() && (el.name !== "website" || /^https?:\/\/[^\s/]+\.[^\s/.]{2,}/i.test(el.value));
      el.closest(".field").classList.toggle("is-invalid", !ok);
      el.setAttribute("aria-invalid", String(!ok));
      if (!ok && !bad) bad = el;
    });
    if (bad) {
      ready.hidden = true;
      status.className = "form__status is-err";
      status.textContent = form.getAttribute("data-err-" + bad.name);
      bad.focus();
      return;
    }
    var lines = [];
    form.querySelectorAll(".field").forEach(function (f) { lines.push(text(f.querySelector("span")).replace("?", "") + ": " + f.querySelector("input, select").value.trim()); });
    var offers = form.querySelector('[name="offers"]');
    if (offers && offers.checked) lines.push("", "Offers: yes", "[x] " + text(offers.closest(".check").querySelector("span")), "Consent: " + form.dataset.consentVersion, "Time: " + new Date().toISOString());
    lines.push("", "Page: " + location.origin + location.pathname);
    if (window.MS_SOURCE) lines.push("Source: " + window.MS_SOURCE); // from source.js
    document.getElementById("ready-to").textContent = TO;
    document.getElementById("ready-subject").textContent = form.dataset.subject;
    document.getElementById("ready-message").textContent = lines.join("\n");
    ready.querySelectorAll(".ready__say").forEach(function (say) { say.textContent = ""; });
    ready.hidden = false;
    status.className = "form__status is-ok";
    status.textContent = form.dataset.ok;
    location.href = "mailto:" + TO + "?subject=" + encodeURIComponent(form.dataset.subject) + "&body=" + encodeURIComponent(lines.join("\r\n"));
  });
  form.addEventListener("input", function (ev) {
    var w = ev.target.closest(".is-invalid");
    if (w) { w.classList.remove("is-invalid"); ev.target.removeAttribute("aria-invalid"); status.textContent = ""; }
    if (!ready.hidden) {
      ready.hidden = true;
      status.className = "form__status";
      status.textContent = form.dataset.changed;
    }
  });

  // Copy buttons, the same behaviour as in the portfolio contact section: if the clipboard is refused, the text is selected.
  ready.querySelectorAll("[data-copy]").forEach(function (button) {
    var source = document.getElementById(button.dataset.copy);
    var say = button.parentNode.querySelector(".ready__say"), timer;
    function done(ok) {
      clearTimeout(timer);
      say.textContent = "";
      timer = setTimeout(function () {
        say.textContent = ok ? button.dataset.done : button.dataset.refused;
        if (ok) timer = setTimeout(function () { say.textContent = ""; }, 5000);
      }, 60);
    }
    function bySelection() {
      var range = document.createRange(), selection = getSelection(), ok = false;
      range.selectNodeContents(source);
      selection.removeAllRanges();
      selection.addRange(range);
      try { ok = document.execCommand("copy"); } catch (e) { /* the text stays selected */ }
      if (ok) selection.removeAllRanges();
      done(ok);
    }
    button.addEventListener("click", function () {
      if (!navigator.clipboard || !navigator.clipboard.writeText) return bySelection();
      navigator.clipboard.writeText(source.textContent).then(function () { done(true); }, bySelection);
    });
  });
})();
