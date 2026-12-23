/*!
 * Recepționer AI — website widget. Matte Studio SRL.
 * Embed: <script src="https://YOUR-SERVER/widget.js" data-client="CLIENT_ID" async></script>
 * Optional attributes: data-lang="ro|en|..." (force a language), data-mode="page" (full page, used by /c/:id)
 */
(function () {
  "use strict";
  var script = document.currentScript || document.querySelector('script[src*="widget.js"][data-client]');
  if (!script || window.__receptionistAI) return;
  window.__receptionistAI = true;

  var CLIENT = script.getAttribute("data-client");
  var API = script.getAttribute("data-api") || new URL(script.src, location.href).origin;
  // float (default launcher + panel), page (full page, /c/:id), inline (fills the element in data-mount)
  var MOUNT = script.getAttribute("data-mount");
  var MODE = script.getAttribute("data-mode") || (MOUNT ? "inline" : "float");
  var EMBED = MODE === "page" || MODE === "inline";
  // Language: #rai-lang=xx in the page URL (handy for demos), else the data-lang attribute, else the browser.
  var hashLang = (location.hash.match(/rai-lang=([a-z]{2,3})/) || [])[1];
  var FORCED_LANG = hashLang || script.getAttribute("data-lang");
  var SKEY = "rai:" + CLIENT;
  var DEMO = false; // scripted demo mode, see playScript()
  // Static mode (public demo pages, no backend): config + scripted conversation come from one JSON file,
  // nothing typed into the widget is sent anywhere.
  var STATIC = script.getAttribute("data-static");
  var staticData = null;

  // ---------------------------------------------------------------- strings
  var STR = {
    ro: {
      launcher: "Întrebați-ne", sub: "Răspundem pe loc, 24/7", subOff: "Lăsați-ne o cerere, vă sunăm noi", close: "Închide", placeholder: "Scrieți un mesaj…",
      send: "Trimite", book: "Cerere programare", typing: "Scrie…", error: "Nu am putut trimite mesajul. Încercați din nou.",
      chips: ["Vreau o programare", "Ce prețuri aveți?", "Care e programul?", "Unde sunteți?"],
      formTitle: "Cerere de programare", formNote: "Vă sunăm noi pentru a confirma ora.",
      name: "Nume", phone: "Telefon", service: "Serviciu", servicePick: "Alegeți…", serviceOther: "Altceva / nu știu",
      time: "Când ați prefera?", timeHint: "ex. marți după-amiază", notes: "Detalii (opțional)", submit: "Trimite cererea",
      cancel: "Renunță", sent: "Mulțumim! Am primit cererea. Vă sunăm în curând pentru a confirma.",
      badPhone: "Verificați numărul de telefon.", required: "Completați câmpurile marcate.",
      call: "Sunați-ne", powered: "Recepționer AI", privacy: "Datele sunt folosite doar pentru programare.",
      notice: "Vorbiți cu un asistent virtual (AI). Mesajele sunt păstrate cel mult {days} zile. Nu trimiteți date medicale sau date sensibile.",
      staticNotice: "Demonstrație: nimic din ce scrieți aici nu este trimis sau salvat.",
      staticReply: "Aceasta este o demonstrație înregistrată, fără server în spate. În versiunea live, asistentul răspunde aici la orice întrebare despre {name}, din informațiile de pe site.",
      staticSent: "Demonstrație: în versiunea live, cererea ar ajunge imediat la {name}. Datele dumneavoastră nu au fost trimise nicăieri.",
      privacyLink: "Confidențialitate"
    },
    en: {
      launcher: "Ask us", sub: "Instant replies, 24/7", subOff: "Leave a request, we'll call you back", close: "Close", placeholder: "Type a message…",
      send: "Send", book: "Request a booking", typing: "Typing…", error: "Couldn't send that. Please try again.",
      chips: ["I'd like to book", "What are your prices?", "What are your hours?", "Where are you?"],
      formTitle: "Booking request", formNote: "We'll call you to confirm the time.",
      name: "Name", phone: "Phone", service: "Service", servicePick: "Choose…", serviceOther: "Something else / not sure",
      time: "When would suit you?", timeHint: "e.g. Tuesday afternoon", notes: "Details (optional)", submit: "Send request",
      cancel: "Cancel", sent: "Thank you! We've got your request and will call you shortly to confirm.",
      badPhone: "Please check the phone number.", required: "Please fill in the marked fields.",
      call: "Call us", powered: "AI receptionist", privacy: "Your details are only used for this booking.",
      notice: "You're chatting with a virtual assistant (AI). Messages are kept for at most {days} days. Please don't share medical or other sensitive details.",
      staticNotice: "Demo: nothing you type here is sent or stored.",
      staticReply: "This is a recorded demo with no server behind it. In the live version the assistant answers any question about {name} here, from the information on their website.",
      staticSent: "Demo: in the live version this request would go straight to {name}. Your details were not sent anywhere.",
      privacyLink: "Privacy"
    }
  };

  var browserLang = (FORCED_LANG || navigator.language || "ro").toLowerCase().split("-")[0];
  var state = load() || { sessionId: null, log: [], open: false };
  var cfg = null;
  var t = STR.ro;

  function load() {
    try { return JSON.parse(sessionStorage.getItem(SKEY)); } catch (e) { return null; }
  }
  function save() {
    try { sessionStorage.setItem(SKEY, JSON.stringify({ sessionId: state.sessionId, log: state.log.slice(-60), open: state.open })); } catch (e) {}
  }

  // ---------------------------------------------------------------- colours
  function hexToRgb(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function lum(rgb) {
    var a = rgb.map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
  }
  function contrast(a, b) { var x = Math.max(a, b), y = Math.min(a, b); return (x + 0.05) / (y + 0.05); }
  // Text colour on the brand colour: whichever of white / ink reads better.
  function onColor(hex) { var l = lum(hexToRgb(hex)); return contrast(l, 1) >= contrast(l, 0.0109) ? "#ffffff" : "#1c1b19"; }
  // Darkens a too-light brand colour so text links/buttons stay readable on the paper background.
  function readable(hex) {
    var rgb = hexToRgb(hex), i = 0;
    while (lum(rgb) > 0.32 && i++ < 12) rgb = rgb.map(function (v) { return Math.round(v * 0.85); });
    return "#" + rgb.map(function (v) { return ("0" + v.toString(16)).slice(-2); }).join("");
  }

  // ---------------------------------------------------------------- DOM
  var host = document.createElement("div");
  host.setAttribute("data-receptionist-ai", "");
  host.setAttribute("data-receptionist-widget", "");
  var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
  var els = {};

  var CSS = [
    ":host{all:initial}",
    "*{box-sizing:border-box;margin:0;padding:0}",
    ".w{--ink:#1c1b19;--muted:#6b675f;--line:#e6e2d9;--paper:#fbfaf7;--card:#ffffff;font:15px/1.45 ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;color:var(--ink);-webkit-font-smoothing:antialiased}",
    // launcher
    ".launch{position:fixed;right:20px;bottom:20px;z-index:2147483000;display:flex;align-items:center;gap:10px;height:48px;padding:0 18px 0 14px;border:0;border-radius:24px;background:var(--brand);color:var(--on);font:inherit;font-weight:600;cursor:pointer;box-shadow:0 1px 2px rgba(0,0,0,.18),0 8px 24px -8px rgba(0,0,0,.35);transition:transform .15s ease}",
    ".launch:hover{transform:translateY(-1px)}",
    ".launch:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:2px solid var(--brandText);outline-offset:2px}",
    ".dot{width:8px;height:8px;border-radius:50%;background:#3ecf6e;box-shadow:0 0 0 3px rgba(62,207,110,.25)}",
    ".launch[hidden]{display:none}",
    // panel
    ".panel{position:fixed;right:20px;bottom:20px;z-index:2147483001;width:380px;height:min(620px,calc(100vh - 40px));display:flex;flex-direction:column;background:var(--paper);border:1px solid var(--line);border-radius:14px;overflow:hidden;box-shadow:0 2px 6px rgba(0,0,0,.06),0 24px 60px -20px rgba(0,0,0,.35);transform-origin:bottom right;animation:in .18s ease-out}",
    ".panel[hidden]{display:none}",
    "@keyframes in{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:none}}",
    ".inline .panel{position:relative;right:auto;bottom:auto;width:100%;height:100%;min-height:480px;border:0;border-radius:0;box-shadow:none;animation:none;z-index:auto}",
    ".inline .launch{display:none}",
    ".page .panel{position:static;width:100%;max-width:560px;height:100vh;height:100dvh;margin:0 auto;border-radius:0;border-width:0 1px;box-shadow:none;animation:none}",
    ".head{display:flex;align-items:center;gap:12px;padding:14px 14px 12px 16px;border-bottom:1px solid var(--line);background:var(--card)}",
    ".mono{flex:none;width:36px;height:36px;border-radius:9px;display:grid;place-items:center;background:var(--brand);color:var(--on);font-weight:700;font-size:15px;letter-spacing:.02em}",
    ".ttl{flex:1;min-width:0}",
    ".ttl b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".ttl span{display:flex;align-items:center;gap:6px;font-size:12.5px;color:var(--muted)}",
    ".ttl .dot{width:6px;height:6px;box-shadow:none}",
    ".ic{flex:none;width:36px;height:36px;border:0;border-radius:8px;background:transparent;color:var(--muted);cursor:pointer;display:grid;place-items:center}",
    ".ic:hover{background:#f1eee7;color:var(--ink)}",
    ".ic svg{width:18px;height:18px}",
    // log
    ".log{flex:1;overflow-y:auto;padding:18px 16px 8px;display:flex;flex-direction:column;gap:10px;overscroll-behavior:contain}",
    ".m{max-width:86%;white-space:pre-wrap;word-wrap:break-word}",
    ".m.a{align-self:flex-start;padding:2px 0}",
    ".m.u{align-self:flex-end;background:var(--brand);color:var(--on);padding:8px 12px;border-radius:14px 14px 4px 14px}",
    ".m.sys{align-self:stretch;max-width:none;font-size:13.5px;color:var(--muted);border-left:3px solid var(--brand);padding:6px 10px;background:#f4f1ea;border-radius:0 8px 8px 0}",
    ".m a{color:var(--brandText)}",
    ".m.u a{color:inherit;text-decoration:underline}",
    ".notice{align-self:stretch;font-size:12.5px;line-height:1.4;color:var(--muted);padding:8px 10px;border:1px dashed var(--line);border-radius:8px}",
    ".notice a,.form p a{color:var(--brandText)}",
    ".typing{align-self:flex-start;color:var(--muted);font-size:13px;display:flex;gap:4px;align-items:center;padding:4px 0}",
    ".typing i{width:5px;height:5px;border-radius:50%;background:currentColor;animation:b 1s infinite}",
    ".typing i:nth-child(2){animation-delay:.15s}.typing i:nth-child(3){animation-delay:.3s}",
    "@keyframes b{0%,60%,100%{opacity:.25}30%{opacity:1}}",
    ".chips{display:flex;flex-wrap:wrap;gap:6px;padding:4px 16px 10px}",
    ".chip{border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-size:13.5px;padding:6px 11px;border-radius:999px;cursor:pointer}",
    ".chip:hover{border-color:var(--brandText);color:var(--brandText)}",
    // composer
    ".bar{display:flex;gap:8px;align-items:flex-end;padding:10px 12px;border-top:1px solid var(--line);background:var(--card)}",
    ".bar textarea{flex:1;resize:none;max-height:120px;min-height:40px;border:1px solid var(--line);border-radius:10px;padding:9px 12px;font:inherit;color:var(--ink);background:var(--paper)}",
    ".bar textarea:focus{border-color:var(--brandText);outline:none}",
    ".send{flex:none;width:40px;height:40px;border:0;border-radius:10px;background:var(--brand);color:var(--on);cursor:pointer;display:grid;place-items:center}",
    ".send:disabled{opacity:.45;cursor:default}",
    ".send svg{width:18px;height:18px}",
    ".foot{display:flex;justify-content:space-between;gap:8px;padding:0 14px 10px;background:var(--card);font-size:12px;color:var(--muted)}",
    ".foot button{border:0;background:none;font:inherit;color:var(--brandText);font-weight:600;cursor:pointer;padding:0}",
    ".foot a{color:var(--muted)}",
    // form
    ".form{align-self:stretch;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px;display:grid;gap:10px}",
    ".form h3{font-size:15px}",
    ".form p{font-size:13px;color:var(--muted)}",
    ".form label{display:grid;gap:4px;font-size:13px;font-weight:600}",
    ".form input,.form select,.form textarea{font:inherit;font-weight:400;font-size:15px;color:var(--ink);background:var(--paper);border:1px solid var(--line);border-radius:8px;padding:9px 10px;width:100%}",
    ".form textarea{resize:vertical;min-height:60px}",
    ".form .err{color:#b42318;font-size:13px;min-height:0}",
    ".form .row{display:flex;gap:8px}",
    ".btn{flex:1;height:42px;border-radius:9px;font:inherit;font-weight:600;cursor:pointer;border:1px solid var(--line);background:var(--card);color:var(--ink)}",
    ".btn.p{background:var(--brand);color:var(--on);border-color:transparent}",
    ".btn:disabled{opacity:.5}",
    ".hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}",
    // mobile: full-screen sheet
    "@media (max-width:520px){.panel{right:0;bottom:0;width:100%;height:100%;height:100dvh;border-radius:0;border:0}.launch{right:14px;bottom:calc(14px + env(safe-area-inset-bottom))}.bar{padding-bottom:calc(10px + env(safe-area-inset-bottom))}.bar textarea{font-size:16px}.form input,.form select,.form textarea{font-size:16px}}",
    "@media (prefers-reduced-motion:reduce){.panel,.typing i{animation:none}.launch{transition:none}}"
  ].join("\n");

  var ICON = {
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13M13 6l6 6-6 6"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2"/></svg>'
  };

  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === "text") el.textContent = attrs[k];
      else if (k === "html") el.innerHTML = attrs[k];
      else if (k.slice(0, 2) === "on") el.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== false && attrs[k] != null) el.setAttribute(k, attrs[k] === true ? "" : attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) el.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return el;
  }

  function initials(name) {
    var w = name.replace(/[^\p{L}\p{N} ]/gu, " ").trim().split(/\s+/).filter(function (x) { return x.length > 1 || /\d/.test(x); });
    return ((w[0] || "?")[0] + (w[1] ? w[1][0] : "")).toUpperCase();
  }

  /** Text -> nodes, turning URLs, emails and phone numbers into links. No HTML from the server is trusted. */
  function linkify(text) {
    var frag = document.createDocumentFragment();
    var re = /(https?:\/\/[^\s<]+[^\s<.,;:!?)\]])|([\w.+-]+@[\w-]+\.[\w.-]+)|(\+?\d[\d\s().-]{7,}\d)/g, last = 0, m;
    while ((m = re.exec(text))) {
      frag.appendChild(document.createTextNode(text.slice(last, m.index)));
      var href = m[1] ? m[1] : m[2] ? "mailto:" + m[2] : "tel:" + m[3].replace(/[^\d+]/g, "");
      var a = h("a", { href: href, text: m[0] });
      if (m[1]) { a.target = "_blank"; a.rel = "noopener"; }
      frag.appendChild(a);
      last = re.lastIndex;
    }
    frag.appendChild(document.createTextNode(text.slice(last)));
    return frag;
  }

  function build() {
    root.innerHTML = "";
    var brand = cfg.color, brandText = readable(brand);
    var wrap = h("div", { class: "w" + (EMBED ? " " + MODE : "") });
    if (MODE === "inline") wrap.style.height = "100%";
    wrap.style.setProperty("--brand", brand);
    wrap.style.setProperty("--on", onColor(brand));
    wrap.style.setProperty("--brandText", brandText);

    els.launch = h("button", { class: "launch", type: "button", "aria-haspopup": "dialog", onclick: function () { toggle(true); } }, [
      h("span", { class: "dot", "aria-hidden": "true" }), h("span", { text: cfg.launcherLabel || t.launcher })
    ]);

    els.log = h("div", { class: "log", role: "log", "aria-live": "polite" });
    els.chips = h("div", { class: "chips" });
    els.input = h("textarea", { rows: "1", placeholder: t.placeholder, "aria-label": t.placeholder, maxlength: "2000" });
    els.send = h("button", { class: "send", type: "button", "aria-label": t.send, html: ICON.send, onclick: submit });
    els.input.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); submit(); }
    });
    els.input.addEventListener("input", function () {
      els.input.style.height = "auto";
      els.input.style.height = Math.min(els.input.scrollHeight, 120) + "px";
    });

    var headKids = [
      h("div", { class: "mono", "aria-hidden": "true", text: initials(cfg.name) }),
      h("div", { class: "ttl" }, [h("b", { text: cfg.name }), h("span", {}, [h("i", { class: "dot" }), cfg.ai || DEMO ? t.sub : t.subOff])])
    ];
    if (cfg.phone) headKids.push(h("a", { class: "ic", href: "tel:" + cfg.phone.replace(/[^\d+]/g, ""), title: t.call, "aria-label": t.call, html: ICON.phone }));
    if (!EMBED) headKids.push(h("button", { class: "ic", type: "button", "aria-label": t.close, html: ICON.x, onclick: function () { toggle(false); } }));

    els.panel = h("div", { class: "panel", role: "dialog", "aria-label": cfg.name, hidden: true }, [
      h("div", { class: "head" }, headKids),
      els.log,
      els.chips,
      h("div", { class: "bar" }, [els.input, els.send]),
      h("div", { class: "foot" }, [
        h("button", { type: "button", text: t.book, onclick: showForm }),
        h("span", {}, [t.powered + " · ", privacyAnchor()])
      ])
    ]);
    els.panel.addEventListener("keydown", function (e) { if (e.key === "Escape" && !EMBED) toggle(false); });

    root.appendChild(h("style", { text: CSS }));
    wrap.appendChild(els.launch);
    wrap.appendChild(els.panel);
    root.appendChild(wrap);
    var mountEl = MODE === "inline" && document.querySelector(MOUNT);
    if (mountEl) host.style.cssText = "display:block;height:100%";
    (mountEl || (MODE === "page" ? document.body : document.documentElement)).appendChild(host);

    renderLog();
    var wantOpen = EMBED || state.open || /rai-(open|book)/.test(location.hash);
    if (wantOpen) toggle(true, true);
    if (/rai-book/.test(location.hash)) showForm();
  }

  function privacyAnchor(label) {
    return h("a", { href: cfg.privacyUrl, target: "_blank", rel: "noopener", text: label || t.privacyLink });
  }

  function renderLog() {
    els.log.innerHTML = "";
    addBubble("a", cfg.greeting, true);
    if (!state.log.some(function (m) { return m.r === "u"; })) {
      var n = h("p", { class: "notice" }, [(STATIC ? t.staticNotice : t.notice.replace("{days}", cfg.retentionDays)) + " "]);
      n.appendChild(privacyAnchor());
      els.log.appendChild(n);
    }
    state.log.forEach(function (m) { addBubble(m.r, m.t, true); });
    renderChips();
  }

  function renderChips() {
    els.chips.innerHTML = "";
    if (state.log.some(function (m) { return m.r === "u"; })) return;
    (cfg.ai ? t.chips : [t.book]).forEach(function (c, i) {
      els.chips.appendChild(h("button", { class: "chip", type: "button", text: c, onclick: function () {
        if (i === 0 && !cfg.ai) return showForm();
        send(c);
      } }));
    });
  }

  function addBubble(role, text, silent) {
    var b = h("div", { class: "m " + role });
    b.appendChild(linkify(text));
    els.log.appendChild(b);
    if (!silent) { state.log.push({ r: role, t: text }); save(); }
    scroll();
    return b;
  }

  function scroll() { els.log.scrollTop = els.log.scrollHeight; }

  function toggle(open, noFocus) {
    state.open = open;
    save();
    els.panel.hidden = !open;
    els.launch.hidden = open;
    if (open) { scroll(); if (!noFocus || MODE === "page") setTimeout(function () { els.input.focus({ preventScroll: true }); }, 30); }
    else if (!EMBED) els.launch.focus();
  }

  var busy = false;
  function submit() {
    var v = els.input.value.trim();
    if (!v || busy) return;
    els.input.value = "";
    els.input.style.height = "auto";
    send(v);
  }

  function send(text) {
    busy = true;
    els.send.disabled = true;
    els.chips.innerHTML = "";
    addBubble("u", text);
    var typing = h("div", { class: "typing", "aria-label": t.typing }, [h("i"), h("i"), h("i")]);
    els.log.appendChild(typing);
    scroll();
    if (STATIC) {
      var q = text.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
      var hit = ((staticData.langs[cfg.language] || {}).answers || []).filter(function (a) { return new RegExp(a.re).test(q); })[0];
      setTimeout(function () {
        typing.remove();
        addBubble("a", hit ? hit.text : t.staticReply.replace("{name}", cfg.name));
        busy = false; els.send.disabled = false;
        if (hit && hit.openForm) showForm();
      }, 900);
      return;
    }
    post("/api/chat", { clientId: CLIENT, sessionId: state.sessionId, message: text, lang: cfg.language })
      .then(function (r) {
        typing.remove();
        if (r.sessionId) state.sessionId = r.sessionId;
        addBubble("a", r.reply || t.error);
        if (r.offline) showForm();
      })
      .catch(function () { typing.remove(); addBubble("sys", t.error, true); })
      .then(function () { busy = false; els.send.disabled = false; });
  }

  function post(path, body) {
    return fetch(API + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok && !j.reply) { var e = new Error(j.error || "http"); e.data = j; throw e; } return j; }); });
  }

  function showForm() {
    if (els.log.querySelector(".form")) return els.log.querySelector(".form input").focus();
    var err = h("div", { class: "err", role: "alert" });
    var f = {
      name: h("input", { name: "name", autocomplete: "name", required: true, maxlength: "120" }),
      phone: h("input", { name: "phone", type: "tel", autocomplete: "tel", inputmode: "tel", required: true, maxlength: "40" }),
      time: h("input", { name: "preferredTime", placeholder: t.timeHint, required: true, maxlength: "200" }),
      notes: h("textarea", { name: "notes", rows: "2", maxlength: "1000" }),
      hp: h("input", { name: "website", tabindex: "-1", autocomplete: "off" })
    };
    var service;
    if (cfg.services && cfg.services.length) {
      service = h("select", { name: "service", required: true }, [h("option", { value: "", text: t.servicePick })]
        .concat(cfg.services.map(function (s) { return h("option", { value: s, text: s }); }))
        .concat([h("option", { value: t.serviceOther, text: t.serviceOther })]));
    } else service = h("input", { name: "service", required: true, maxlength: "200" });

    var submitBtn = h("button", { class: "btn p", type: "submit", text: t.submit });
    var form = h("form", { class: "form", novalidate: true }, [
      h("h3", { text: t.formTitle }), h("p", { text: t.formNote }),
      h("label", {}, [t.name + " *", f.name]),
      h("label", {}, [t.phone + " *", f.phone]),
      h("label", {}, [t.service + " *", service]),
      h("label", {}, [t.time + " *", f.time]),
      h("label", {}, [t.notes, f.notes]),
      h("label", { class: "hp", "aria-hidden": "true" }, ["Website", f.hp]),
      err,
      h("div", { class: "row" }, [h("button", { class: "btn", type: "button", text: t.cancel, onclick: function () { form.remove(); } }), submitBtn]),
      h("p", {}, [t.privacy + " ", privacyAnchor()])
    ]);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!f.name.value.trim() || !f.phone.value.trim() || !service.value || !f.time.value.trim()) { err.textContent = t.required; return; }
      submitBtn.disabled = true;
      err.textContent = "";
      if (STATIC) { form.remove(); addBubble("sys", t.staticSent.replace("{name}", cfg.name)); return; }
      post("/api/bookings", {
        clientId: CLIENT, sessionId: state.sessionId, lang: cfg.language, website: f.hp.value,
        name: f.name.value, phone: f.phone.value, service: service.value, preferredTime: f.time.value, notes: f.notes.value
      }).then(function () {
        form.remove();
        addBubble("sys", t.sent);
      }).catch(function (e2) {
        submitBtn.disabled = false;
        err.textContent = e2.data && e2.data.error === "invalid_phone" ? t.badPhone : t.error;
      });
    });
    els.chips.innerHTML = "";
    els.log.appendChild(form);
    scroll();
    f.name.focus();
  }

  // ---------------------------------------------------------------- scripted demo
  // #rai-demo in the URL (or data-demo="script") plays a conversation built from the business's
  // own knowledge file. Used for sales demos and videos when no API key is configured.
  DEMO = script.getAttribute("data-demo") === "script" || /rai-demo/.test(location.hash);
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function typeInto(text) {
    var i = 0;
    return new Promise(function (resolve) {
      (function step() {
        els.input.value = text.slice(0, ++i);
        if (i < text.length) setTimeout(step, 28 + Math.random() * 40); else setTimeout(resolve, 350);
      })();
    });
  }
  function playScript() {
    DEMO = true;
    var sub = els.panel.querySelector(".ttl span");
    if (sub) sub.lastChild.textContent = t.sub;
    busy = true;
    els.send.disabled = true;
    var src = staticData
      ? Promise.resolve({ messages: (staticData.langs[cfg.language] || {}).script || [] })
      : fetch(API + "/api/demo-script/" + encodeURIComponent(CLIENT) + "?lang=" + encodeURIComponent(cfg.language)).then(function (r) { return r.json(); });
    return src
      .then(function (j) {
        var chain = wait(800);
        (j.messages || []).forEach(function (m) {
          chain = chain.then(function () { return wait(m.role === "user" ? m.delay : 300); }).then(function () {
            if (m.role === "user") {
              els.chips.innerHTML = "";
              return typeInto(m.text).then(function () { els.input.value = ""; addBubble("u", m.text, true); });
            }
            var typing = h("div", { class: "typing" }, [h("i"), h("i"), h("i")]);
            els.log.appendChild(typing);
            scroll();
            return wait(m.delay).then(function () { typing.remove(); addBubble("a", m.text, true); });
          });
        });
        return chain;
      })
      .then(function () { busy = false; els.send.disabled = false; document.documentElement.setAttribute("data-rai-demo-done", ""); });
  }

  // ---------------------------------------------------------------- public API
  // window.ReceptionistWidget.open(text?) / .send(text) / .close() / .book() / .setLang("en")
  var ready = false, queue = [];
  function whenReady(fn) { return function () { var a = arguments; if (ready) fn.apply(null, a); else queue.push(function () { fn.apply(null, a); }); }; }
  window.ReceptionistWidget = {
    open: whenReady(function (text) { toggle(true); if (text) send(text); }),
    send: whenReady(function (text) { toggle(true); if (text && !busy) send(text); }),
    close: whenReady(function () { if (!EMBED) toggle(false); }),
    book: whenReady(function () { toggle(true); showForm(); }),
    setLang: function (lang) { browserLang = lang; boot(); },
    playDemo: whenReady(function () { toggle(true, true); playScript(); })
  };

  // ---------------------------------------------------------------- boot
  function loadConfig() {
    if (!STATIC) {
      return fetch(API + "/api/widget-config/" + encodeURIComponent(CLIENT) + "?lang=" + encodeURIComponent(browserLang))
        .then(function (r) { if (!r.ok) throw new Error("config " + r.status); return r.json(); });
    }
    var pick = function (d) { var l = d.langs[browserLang] ? browserLang : d.defaultLanguage; return d.langs[l].config; };
    if (staticData) return Promise.resolve(pick(staticData));
    return fetch(STATIC).then(function (r) { if (!r.ok) throw new Error("demo " + r.status); return r.json(); })
      .then(function (d) { staticData = d; return pick(d); });
  }
  function boot() {
    loadConfig()
      .then(function (c) {
        cfg = c;
        cfg.privacyUrl = c.privacyUrl || API + "/privacy/" + encodeURIComponent(CLIENT) + "?lang=" + encodeURIComponent(c.language);
        cfg.retentionDays = c.retentionDays || 90;
        t = STR[c.language] || STR.en;
        var go = function () {
          if (DEMO) state.log = [];
          build();
          ready = true;
          queue.splice(0).forEach(function (f) { f(); });
          if (DEMO) { toggle(true, true); playScript(); }
        };
        if (document.body) go(); else document.addEventListener("DOMContentLoaded", go);
      })
      .catch(function (e) { console.warn("[Recepționer AI] widget disabled:", e.message); });
  }
  boot();
})();
