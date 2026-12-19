/* Bazardino: shared helpers for affiliate links and click tracking. Loaded on every page. */
(() => {
  "use strict";
  const STORE = { US: "amazon.com", CA: "amazon.ca", MX: "amazon.com.mx", BR: "amazon.com.br", GB: "amazon.co.uk", IE: "amazon.co.uk", FR: "amazon.fr", BE: "amazon.com.be", NL: "amazon.nl", LU: "amazon.fr", CH: "amazon.fr", DE: "amazon.de", AT: "amazon.de", ES: "amazon.es", PT: "amazon.es", IT: "amazon.it", PL: "amazon.pl", SE: "amazon.se", TR: "amazon.com.tr", DZ: "amazon.fr", MA: "amazon.fr", TN: "amazon.fr", EG: "amazon.eg", SA: "amazon.sa", AE: "amazon.ae", QA: "amazon.ae", KW: "amazon.ae", JO: "amazon.ae", LB: "amazon.ae", SN: "amazon.fr", CI: "amazon.fr", CM: "amazon.fr", ZA: "amazon.co.za", IN: "amazon.in", JP: "amazon.co.jp", SG: "amazon.sg", MY: "amazon.sg", AU: "amazon.com.au", NZ: "amazon.com.au" };
  const FB = (window.BAZARDINO && window.BAZARDINO.firebase) || null;
  const country = () => { try { return JSON.parse(localStorage.getItem("bz_country")) || "US"; } catch { return "US"; } };
  const storeFor = (c) => STORE[c] || "amazon.com";
  const amazonUrl = (query, c) => {
    const s = storeFor(c || country());
    const tag = ((window.BAZARDINO || {}).amazonTags || {})[s];
    return `https://www.${s}/s?k=${encodeURIComponent(query)}${tag ? "&tag=" + encodeURIComponent(tag) : ""}`;
  };
  // Records one affiliate click in Firestore (anonymous: product, country, store, page, time).
  function track(product, store) {
    if (!FB || !FB.apiKey) return;
    try {
      const url = `https://firestore.googleapis.com/v1/projects/${FB.projectId}/databases/(default)/documents/clicks?key=${FB.apiKey}`;
      const body = { fields: {
        p: { stringValue: String(product).slice(0, 60) },
        c: { stringValue: String(country()).slice(0, 2) },
        s: { stringValue: String(store).slice(0, 30) },
        pg: { stringValue: location.pathname.slice(0, 80) },
        t: { timestampValue: new Date().toISOString() }
      } };
      fetch(url, { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => {});
    } catch {}
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-track]");
    if (a) track(a.dataset.track, a.dataset.store || "");
  }, true);
  window.BZ = { country, storeFor, amazonUrl, track };
})();
