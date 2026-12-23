/* Which link brought the visitor (utm_source and so on). Read only from the current address and passed on through the
   links between the home page and the four opt-in pages, marked data-keep-source. Nothing is stored on the device. */
(function () {
  "use strict";
  var qs = new URLSearchParams(location.search), kept = new URLSearchParams(), text = [];
  ["utm_source", "utm_medium", "utm_campaign"].forEach(function (k) {
    var v = (qs.get(k) || "").replace(/[^\w .+-]/g, "").trim().slice(0, 60);
    if (v) { kept.set(k, v); text.push(k + "=" + v); }
  });
  /* Used by optin.js in the prepared email. */
  window.MS_SOURCE = text.join(", ");
  if (text.length) document.querySelectorAll("a[data-keep-source]").forEach(function (a) { a.search = kept.toString(); });
})();
