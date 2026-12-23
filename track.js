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
  /* ---------- affiliate link engine ----------
     Every outgoing store link goes through BZ.affiliate(url). The owner connects programs in /admin
     (saved in Firestore settings/affiliates as JSON), so new programs work without a code change. */
  const EBAY_ROT = { "ebay.com": "711-53200-19255-0", "ebay.co.uk": "710-53481-19255-0", "ebay.fr": "709-53476-19255-0", "ebay.de": "707-53477-19255-0", "ebay.it": "724-53478-19255-0", "ebay.es": "1185-53479-19255-0", "ebay.ca": "706-53473-19255-0", "ebay.com.au": "705-53470-19255-0" };
  let AFF = null;
  try { AFF = JSON.parse(sessionStorage.getItem("bz_aff") || "null"); } catch {}
  const affReady = (FB && FB.apiKey ? fetch(`https://firestore.googleapis.com/v1/projects/${FB.projectId}/databases/(default)/documents/settings/affiliates?key=${FB.apiKey}`)
    .then((r) => (r.ok ? r.json() : null)).then((d) => { const j = d && d.fields && d.fields.json && d.fields.json.stringValue; AFF = j ? JSON.parse(j) : {}; try { sessionStorage.setItem("bz_aff", JSON.stringify(AFF)); } catch {} })
    .catch(() => { AFF = AFF || {}; }) : Promise.resolve());
  const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, "").toLowerCase(); } catch { return ""; } };
  const hostIs = (h, d) => { d = String(d || "").trim().toLowerCase().replace(/^www\./, ""); return !!d && (h === d || h.endsWith("." + d)); };
  const fill = (tpl, url) => String(tpl).split("{url}").join(encodeURIComponent(url)).split("{rawurl}").join(url);
  const addParams = (url, params) => { try { const u = new URL(url); for (const [k, v] of Object.entries(params)) if (v) u.searchParams.set(k, v); return u.toString(); } catch { return url; } };
  function affiliate(url, opts) {
    const A = AFF || {}, h = hostOf(url);
    if (!h) return url;
    if (opts && opts.link) return opts.link; // a link the owner pasted for this exact deal
    // 1. Custom platforms (any website, any network) win, so the owner can override anything.
    for (const c of A.custom || []) if (c.template && String(c.domains || "").split(/[\s,]+/).some((d) => hostIs(h, d))) return fill(c.template, url);
    // 2. Built-in programs.
    if (/(^|\.)amazon\./.test(h)) { const tags = Object.assign({}, (window.BAZARDINO || {}).amazonTags || {}, A.amazonTags || {}); const t = tags[h] || tags[h.replace(/^smile\./, "")]; return t ? addParams(url, { tag: t }) : url; }
    if (/(^|\.)ebay\./.test(h) && A.ebayCampid) return addParams(url, { mkcid: "1", mkrid: EBAY_ROT[h] || EBAY_ROT["ebay.com"], siteid: "0", campid: A.ebayCampid, toolid: "10001", mkevt: "1" });
    if (/aliexpress\./.test(h) && A.aliKey) return `https://s.click.aliexpress.com/deep_link.htm?aff_short_key=${encodeURIComponent(A.aliKey)}&dl_target_url=${encodeURIComponent(url)}`;
    if (/(^|\.)temu\.com$/.test(h) && A.temuTemplate) return fill(A.temuTemplate, url);
    if (/(^|\.)shein\.[a-z.]+$/.test(h) && A.sheinTemplate) return fill(A.sheinTemplate, url);
    for (const m of A.impact || []) if (m.base && hostIs(h, m.domain)) return `${m.base.replace(/\?.*$/, "")}?u=${encodeURIComponent(url)}`;
    if (A.awinPub) for (const m of A.awin || []) if (m.mid && hostIs(h, m.domain)) return `https://www.awin1.com/cread.php?awinmid=${encodeURIComponent(m.mid)}&awinaffid=${encodeURIComponent(A.awinPub)}&ued=${encodeURIComponent(url)}`;
    if (A.rakutenId) for (const m of A.rakuten || []) if (m.mid && hostIs(h, m.domain)) return `https://click.linksynergy.com/deeplink?id=${encodeURIComponent(A.rakutenId)}&mid=${encodeURIComponent(m.mid)}&murl=${encodeURIComponent(url)}`;
    if (A.cjPid) for (const d of A.cjDomains || []) if (hostIs(h, d)) return `https://www.anrdoezrs.net/links/${encodeURIComponent(A.cjPid)}/type/dlg/${url}`;
    return url;
  }
  // Links marked data-aff get their affiliate version at the moment they're clicked.
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-aff]"); if (!a) return;
    a.href = affiliate(a.dataset.aff, { link: a.dataset.afflink || "" });
  }, true);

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
  window.BZ = { country, storeFor, amazonUrl, track, affiliate, affReady, hostOf, setAff: (a) => { AFF = a || {}; } };
})();
