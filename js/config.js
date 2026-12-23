/* Site configuration — the only file you need to edit before publishing.
   Loaded before main.js. */
/* Set this one line when the site is hosted separately from the backend (Cloudflare Pages):
   window.RECEPTIONIST_API = "https://YOUR-BACKEND-HOST"; */
window.RECEPTIONIST_API = window.RECEPTIONIST_API || "";

window.RECEPTIONIST_CONFIG = {
  /* Where the contact form POSTs (JSON body).
     - "/api/lead" works with the local dev server (site/server.mjs), which
       appends leads to site/.data/leads.jsonl.
     - For production, point this at a real endpoint (your backend, Formspree,
       a serverless function, etc.).
     - Set to "" to run in stub mode: the form validates, logs the payload to
       the console and shows the success message without sending anything. */
  /* Backend base URL. "" = same origin (backend serves this site, or the dev server).
     For Cloudflare Pages, set it to the backend's public URL, e.g. "https://receptionist.example.duckdns.org",
     and add the Pages origin to SITE_ORIGINS on the backend. */
  formEndpoint: (window.RECEPTIONIST_API || "") + "/api/lead",

  /* Live demo chat widget. When `src` is set, main.js injects
     <script src="..." {attrs}> into #demo-widget-slot and marks the slot live.
     `attrs` become data-* / other attributes on the script tag, e.g.
       src: "https://widget.example.com/v1/embed.js",
       attrs: { "data-business-id": "demo-clinic", "data-mount": "#demo-widget-slot" } */
  demoWidget: {
    src: (window.RECEPTIONIST_API || "") + "/widget.js",
    attrs: { "data-client": "exemplu-dental", "data-mount": "#demo-widget-slot" }
  },

  /* Prices per region. Edit here; the page re-renders from this table. */
  pricing: {
    ro: { currency: "RON", setup: 990, monthly: 199, cap: 250, extra: 80 },
    eu: { currency: "EUR", setup: 450, monthly: 89, cap: 400, extra: 12 },
    uk: { currency: "GBP", setup: 390, monthly: 79, cap: 400, extra: 10 },
    us: { currency: "USD", setup: 490, monthly: 99, cap: 400, extra: 12 }
  }
};

/* GitHub Pages build (scripts/build-pages.ts): no backend. The form opens the visitor's email app and the demo widget plays a recorded conversation. */
window.RECEPTIONIST_CONFIG.formEndpoint = "";
window.RECEPTIONIST_CONFIG.formMailto = "mattestudiosrl@gmail.com";
window.RECEPTIONIST_CONFIG.demoWidget = {
  src: "widget.js",
  attrs: { "data-client": "exemplu-dental", "data-mount": "#demo-widget-slot", "data-static": "d/exemplu-dental/demo.json", "data-demo": "script" }
};
