/* When this file, i18n.js or css/ready.css changes, raise ?v= in index.html, so nobody runs an old cached copy. */
(function () {
  "use strict";

  var CFG = window.RECEPTIONIST_CONFIG || {};
  var EN = window.I18N_EN || {};
  var RO = Object.assign({}, window.I18N_RO_EXTRA || {});
  var STORE = { lang: "ra.lang", region: "ra.region" };
  var state = { lang: "ro", region: "ro" };
  var refreshForm = function () {}; // set by the contact form below

  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ---------- i18n ---------- */
  // Snapshot the Romanian source strings from the DOM.
  $all("[data-i18n]").forEach(function (el) { var k = el.dataset.i18n; if (!(k in RO)) RO[k] = el.textContent; });
  $all("[data-i18n-html]").forEach(function (el) { var k = el.dataset.i18nHtml; if (!(k in RO)) RO[k] = el.innerHTML; });
  $all("[data-i18n-attr]").forEach(function (el) {
    el.dataset.i18nAttr.split(";").forEach(function (pair) {
      var p = pair.split(":"), attr = p[0], k = p[1];
      if (!(k in RO)) RO[k] = el.getAttribute(attr) || "";
    });
  });

  function t(key) {
    var dict = state.lang === "en" ? EN : RO;
    return key in dict ? dict[key] : (RO[key] || key);
  }

  function applyLang(lang) {
    state.lang = lang === "en" ? "en" : "ro";
    document.documentElement.lang = state.lang;
    $all("[data-i18n]").forEach(function (el) { el.textContent = t(el.dataset.i18n); });
    $all("[data-i18n-html]").forEach(function (el) { el.innerHTML = t(el.dataset.i18nHtml); });
    $all("[data-i18n-attr]").forEach(function (el) {
      el.dataset.i18nAttr.split(";").forEach(function (pair) {
        var p = pair.split(":"); el.setAttribute(p[0], t(p[1]));
      });
    });
    document.title = t("meta.title");
    $all(".lang__btn").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.lang === state.lang)); });
    var f = document.querySelector('#lead-form input[name="lang"]'); if (f) f.value = state.lang;
    renderPrices();
    // Keep the live demo widget in the same language as the page.
    if (window.ReceptionistWidget && window.ReceptionistWidget.setLang && window.ReceptionistWidget.__lang !== state.lang) {
      window.ReceptionistWidget.__lang = state.lang;
      window.ReceptionistWidget.setLang(state.lang);
    }
  }

  /* ---------- Pricing ---------- */
  var SYMBOL = { RON: "lei", EUR: "€", GBP: "£", USD: "$" };
  function money(n, cur) {
    var locale = state.lang === "ro" ? "ro-RO" : "en-GB";
    var num = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(n);
    if (cur === "RON") return num + " lei";
    if (cur === "EUR" && state.lang === "ro") return num + " €";
    return SYMBOL[cur] + num;
  }

  function renderPrices() {
    var p = (CFG.pricing || {})[state.region]; if (!p) return;
    $all('[data-price="monthly"]').forEach(function (el) { el.textContent = money(p.monthly, p.currency); });
    $all('[data-price="setup"]').forEach(function (el) { el.textContent = money(p.setup, p.currency); });
    $all('[data-price="cap"]').forEach(function (el) { el.textContent = p.cap; });
    $all('[data-price="extra"]').forEach(function (el) { el.textContent = money(p.extra, p.currency); });
    $all(".region__btn").forEach(function (b) { b.setAttribute("aria-selected", String(b.dataset.region === state.region)); });
    $all("[data-region-only]").forEach(function (el) { el.hidden = el.dataset.regionOnly !== state.region; });
    var f = document.querySelector('#lead-form input[name="region"]'); if (f) f.value = state.region;
    refreshForm(); // every language or region change ends here
  }

  function setRegion(r) {
    if (!(CFG.pricing || {})[r]) return;
    state.region = r; store(STORE.region, r); renderPrices();
  }

  function guessRegion(lang) {
    var langs = (navigator.languages || [navigator.language || ""]).map(function (l) { return l.toLowerCase(); });
    var tz = "";
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
    if (tz === "Europe/Bucharest" || langs[0].indexOf("ro") === 0) return "ro";
    if (tz === "Europe/London" || langs[0] === "en-gb") return "uk";
    if (tz.indexOf("America/") === 0 || langs[0] === "en-us") return "us";
    if (tz.indexOf("Europe/") === 0) return "eu";
    return lang === "ro" ? "ro" : "us";
  }

  /* ---------- Init language + region ---------- */
  var qs = new URLSearchParams(location.search);
  var initialLang = qs.get("lang") || load(STORE.lang) ||
    ((navigator.language || "").toLowerCase().indexOf("ro") === 0 ? "ro" : (navigator.language ? "en" : "ro"));
  state.region = qs.get("region") || load(STORE.region) || guessRegion(initialLang);
  if (!(CFG.pricing || {})[state.region]) state.region = "ro";
  applyLang(initialLang);

  $all(".lang__btn").forEach(function (b) {
    b.addEventListener("click", function () {
      store(STORE.lang, b.dataset.lang);
      var prev = state.lang;
      applyLang(b.dataset.lang);
      // Switching language with no explicit region choice: move to the natural region.
      if (!load(STORE.region) && prev !== state.lang) {
        state.region = state.lang === "ro" ? "ro" : guessRegion("en");
        renderPrices();
      }
    });
  });
  $all(".region__btn").forEach(function (b) { b.addEventListener("click", function () { setRegion(b.dataset.region); }); });

  /* ---------- Topbar border on scroll ---------- */
  var bar = document.querySelector(".topbar");
  function onScroll() { bar.classList.toggle("is-scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  var y = document.getElementById("year"); if (y) y.textContent = new Date().getFullYear();

  /* ---------- Live demo widget slot ---------- */
  var slot = document.getElementById("demo-widget-slot");
  var w = CFG.demoWidget || {};
  if (slot && w.src) {
    var s = document.createElement("script");
    s.src = w.src; s.async = true;
    Object.keys(w.attrs || {}).forEach(function (k) { s.setAttribute(k, w.attrs[k]); });
    s.setAttribute("data-lang", state.lang);
    s.addEventListener("load", function () { if (window.ReceptionistWidget) window.ReceptionistWidget.__lang = state.lang; });
    s.onload = function () { slot.dataset.state = "live"; };
    s.onerror = function () { slot.dataset.state = "error"; console.warn("[demo] widget failed to load:", w.src); };
    slot.appendChild(s);
  }
  // Widget scripts that render into the slot themselves can also flip it live.
  if (slot && window.MutationObserver) {
    new MutationObserver(function () {
      if (slot.querySelector("iframe, [data-receptionist-widget]")) slot.dataset.state = "live";
    }).observe(slot, { childList: true, subtree: true });
  }
  // Suggested prompts: hand them to the widget if it exposes an API, else just scroll to it.
  $all(".prompts .chip").forEach(function (chip) {
    chip.addEventListener("click", function () {
      var text = chip.textContent.trim();
      var api = window.ReceptionistWidget;
      if (api && typeof api.send === "function") api.send(text);
      else if (api && typeof api.open === "function") api.open(text);
      window.dispatchEvent(new CustomEvent("receptionist:prompt", { detail: { text: text } }));
      if (slot) slot.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  });

  /* ---------- Contact form ---------- */
  var form = document.getElementById("lead-form");
  if (form) {
    var status = form.querySelector(".form__status"), statusKey = "";
    var setStatus = function (key, cls) {
      statusKey = key;
      status.className = "form__status" + (cls ? " " + cls : "");
      var msg = key ? t(key) : "";
      if (status.textContent !== msg) status.textContent = msg;
    };

    /* The finished request, shown for visitors who use webmail or have no email app. Nothing is sent from here.
       It is hidden as soon as the form changes, so nobody copies an old version. Same block as on /audit/ and
       /receptionist/ (js/optin.js), but written again in the new language when the visitor switches. */
    var ready = form.querySelector(".ready");
    var request = function () {
      var label = function (el) { return el.closest(".field").querySelector("span").textContent.replace(/\?|\s*\(.*\)/g, "").trim(); };
      var lines = ["name", "business", "email", "phone", "niche", "callback", "message"].map(function (n) {
        var el = form.elements[n];
        var v = el.tagName === "SELECT" ? el.options[el.selectedIndex].textContent : el.value.trim();
        return v && label(el) + ": " + v;
      }).filter(Boolean);
      lines.push(t("price.region") + ": " + t("price." + state.region));
      return { subject: t("brand.name") + ": " + form.elements.business.value.trim(), lines: lines };
    };
    var showRequest = function () {
      var r = request();
      document.getElementById("ready-to").textContent = CFG.formMailto;
      document.getElementById("ready-subject").textContent = r.subject;
      document.getElementById("ready-message").textContent = r.lines.join("\n");
      ready.hidden = false;
      return r;
    };
    var clearSays = []; // one per copy button
    refreshForm = function () {
      setStatus(statusKey, status.className.replace("form__status", "").trim());
      clearSays.forEach(function (clear) { clear(); });
      if (!ready.hidden) showRequest();
    };

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var bad = null;
      $all("input[required], select[required]", form).forEach(function (el) {
        var wrap = el.closest(".field, .check");
        var valid = el.type === "checkbox" ? el.checked : el.checkValidity() && el.value.trim() !== "";
        if (wrap) wrap.classList.toggle("is-invalid", !valid);
        el.setAttribute("aria-invalid", String(!valid));
        if (!valid && !bad) bad = el;
      });
      if (bad) { ready.hidden = true; setStatus("form.invalid", "is-err"); bad.focus(); return; }

      if (CFG.formMailto) {
        // Static hosting (GitHub Pages): no backend, so hand the message to the visitor's email app.
        clearSays.forEach(function (clear) { clear(); });
        var r = showRequest();
        setStatus("form.mailto", "is-ok");
        location.href = "mailto:" + CFG.formMailto + "?subject=" + encodeURIComponent(r.subject) + "&body=" + encodeURIComponent(r.lines.join("\r\n"));
        return;
      }

      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });
      if (data.company_website) { setStatus("form.ok", "is-ok"); form.reset(); return; } // honeypot
      delete data.company_website;
      data.consent = true;
      data.page = location.href;
      data.submittedAt = new Date().toISOString();

      var done = function () { setStatus("form.ok", "is-ok"); form.reset(); applyLang(state.lang); };
      var fail = function (err) { console.error("[lead]", err); setStatus("form.err", "is-err"); };
      if (!CFG.formEndpoint) { console.info("[lead] stub mode, payload:", data); done(); return; }

      form.classList.add("is-sending"); setStatus("form.sending");
      fetch(CFG.formEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(data)
      }).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); done(); })
        .catch(fail)
        .finally(function () { form.classList.remove("is-sending"); });
    });

    form.addEventListener("input", function (ev) {
      var wrap = ev.target.closest(".is-invalid");
      if (wrap) { wrap.classList.remove("is-invalid"); ev.target.removeAttribute("aria-invalid"); }
      if (!ready.hidden) { ready.hidden = true; setStatus("form.changed"); }
    });

    // Copy buttons, the same behaviour as in js/optin.js: if the clipboard is refused, the text is selected.
    $all("[data-copy]", ready).forEach(function (button) {
      var source = document.getElementById(button.dataset.copy);
      var say = button.parentNode.querySelector(".ready__say"), timer;
      var clear = function () { clearTimeout(timer); say.textContent = ""; };
      clearSays.push(clear);
      function done(ok) {
        clear();
        timer = setTimeout(function () {
          say.textContent = ok ? button.dataset.done : button.dataset.refused;
          if (ok) timer = setTimeout(clear, 5000);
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
  }
})();
