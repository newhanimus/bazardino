/* Bazardino seasonal pages (winter sales, Valentine's Day, Ramadan): fills #seasonGrid with the
   best-seller products and deals that match the season's words and ship to the visitor's country.
   Every buy link goes through track.js (affiliate links + click counting). */
(() => {
  "use strict";
  const grid = document.getElementById("seasonGrid"); if (!grid) return;
  const words = grid.dataset.words ? new RegExp("\\b(" + grid.dataset.words + ")", "i") : null;
  const lang = ["en", "fr", "ar"].includes(document.documentElement.lang) ? document.documentElement.lang : "en";
  const FB = (window.BAZARDINO || {}).firebase || {};
  const FS = `https://firestore.googleapis.com/v1/projects/${FB.projectId}/databases/(default)/documents`;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const country = () => { try { const u = new URLSearchParams(location.search).get("country"); if (u && /^[A-Z]{2}$/.test(u)) return u; } catch {} return window.BZ ? window.BZ.country() : "US"; };
  const T = {
    en: { buy: "Buy on AliExpress", get: "Get deal", ships: "Ships to {c}", none: "New products for this season are on their way.", newp: "New-customer price", sold: "{n} sold this month", more: "Show more" },
    fr: { buy: "Acheter sur AliExpress", get: "Voir l'offre", ships: "Livré : {c}", none: "De nouveaux produits arrivent pour cette saison.", newp: "Prix nouveau client", sold: "{n} vendus ce mois-ci", more: "Voir plus" },
    ar: { buy: "اشترِ من AliExpress", get: "احصل على العرض", ships: "يُشحن إلى {c}", none: "منتجات جديدة لهذا الموسم في الطريق.", newp: "سعر العملاء الجدد", sold: "بيع منه {n} هذا الشهر", more: "عرض المزيد" }
  }[lang];
  const cName = (c) => { try { return new Intl.DisplayNames([lang], { type: "region" }).of(c); } catch { return c; } };
  const money = (n, cur) => { try { return new Intl.NumberFormat(lang, { style: "currency", currency: cur || "USD", maximumFractionDigits: 2 }).format(n); } catch { return n + " " + (cur || ""); } };
  const compact = (n) => { try { return new Intl.NumberFormat(lang, { notation: "compact", maximumFractionDigits: 0 }).format(n) + "+"; } catch { return n; } };
  const getJSON = (u) => fetch(u, { cache: "no-cache" }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const fsJSON = (path) => (FB.apiKey ? getJSON(`${FS}/${path}?key=${FB.apiKey}`).then((d) => { const j = d && d.fields && d.fields.json && d.fields.json.stringValue; return j ? JSON.parse(j) : null; }).catch(() => null) : Promise.resolve(null));
  function decode(r, C) {
    try {
      const [id, title, price, was, img, rating, sold, cr, mask, hc, , by] = r;
      if (!/^\d{8,20}$/.test(String(id)) || typeof title !== "string" || !(price > 0 || by)) return null;
      const bits = BigInt("0x" + (mask || "0")), ships = (C || []).filter((c, i) => (bits >> BigInt(i)) & 1n);
      return { id: "ae" + id, title, us: [price, was], by: by || {}, price, was: was > price ? was : 0, image: /^[A-Za-z0-9_.-]+$/.test(String(img || "")) ? "https://ae-pic-a1.aliexpress-media.com/kf/" + img : "", rating: +rating || 0, sold: +sold || 0, cr: +cr || 0, hc: !!hc, ships, url: `https://www.aliexpress.com/item/${id}.html` };
    } catch { return null; }
  }
  // AliExpress prices differ by country (same rule as feed.js): own price, EU price for the EU, else the US one.
  const EU = "AT,BE,BG,CY,CZ,DE,DK,EE,ES,FI,FR,GR,HR,HU,IE,IT,LT,LU,LV,MT,NL,PL,PT,RO,SE,SI,SK".split(",");
  const priced = (p, c) => { if (!p.us) return p; const eu = EU.includes(c), [price, was] = p.by[eu ? "FR" : c] || (eu ? [p.us[0], 0] : p.us); return { ...p, price, was: was > price ? was : 0 }; };
  const pct = (p) => (p.was > p.price ? Math.round((1 - p.price / p.was) * 100) : 0);
  const score = (p) => Math.log10((p.sold || 0) + 10) * 14 + Math.min(p.price * (p.cr || 7) / 100, 3) * 3 + pct(p) / 20 + (p.rating || 0) + (p.hc ? 3 : 0);
  let list = [], limit = 24;

  function card(p) {
    const off = pct(p), c = cName(country()), isNew = p.price <= 1.3 && p.was >= 3;
    return `<article class="card dealc pick"><div class="dimg${p.image ? " hasimg" : ""}">${p.image ? `<img src="${esc(p.image)}_480x480.jpg" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="if(!this.dataset.f){this.dataset.f=1;this.src='${esc(p.image)}'}else{this.remove()}">` : ""}<span class="demoji" aria-hidden="true">🛍️</span>${off >= 10 ? `<span class="dbadge${off >= 50 ? " big" : ""}">-${off}%</span>` : ""}<span class="dstore">AliExpress</span></div>
      <div class="cbody"><h3 class="dtitle">${esc(p.title)}</h3><div class="dprice"><b>${esc(money(p.price))}</b>${p.was ? ` <s>${esc(money(p.was))}</s>` : ""}</div>
      ${isNew ? `<div class="dmeta newp">${esc(T.newp)}</div>` : ""}<div class="dmeta">${p.rating ? "★ " + p.rating.toFixed(1) : ""}${p.sold >= 50 ? " · " + esc(T.sold.replace("{n}", compact(p.sold))) : ""}</div>
      <div class="ships">✓ ${esc(T.ships.replace("{c}", c))}</div>
      <div class="dacts"><a class="btn primary" href="${esc(p.url)}" data-aff="${esc(p.url)}" data-track="season:${esc(p.id)}" data-store="aliexpress" target="_blank" rel="sponsored noopener">${esc(T.buy)}</a></div></div></article>`;
  }
  function render() {
    const c = country(), seen = new Set();
    const shown = list.filter((p) => p.ships.includes(c)).map((p) => priced(p, c)).filter((p) => p.price > 0 && (!words || words.test(p.title))).sort((a, b) => score(b) - score(a))
      .filter((p) => { const k = p.image || p.title; if (seen.has(k)) return false; seen.add(k); return true; });
    grid.innerHTML = shown.length ? shown.slice(0, limit).map(card).join("") : `<p class="mute">${esc(T.none)}</p>`;
    const more = document.getElementById("seasonMore");
    if (more) { more.hidden = shown.length <= limit; more.textContent = T.more; }
  }
  document.addEventListener("click", (e) => { if (e.target.closest("#seasonMore")) { limit += 24; render(); } });
  Promise.all([fsJSON("settings/picks"), getJSON("/data/picks.json")]).then(([live, base]) => {
    const fromLive = live && live.v === 1 && Array.isArray(live.items) ? live.items.map((r) => decode(r, live.C)).filter(Boolean) : [];
    const fromFile = base && base.v === 1 && Array.isArray(base.items) ? base.items.map((r) => decode(r, base.C)).filter(Boolean) : ((base && base.items) || []);
    list = fromLive.length ? fromLive : fromFile;
    render();
  });
})();
