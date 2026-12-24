/* Amazon picks: a home page row of trending products, each opening the visitor's Amazon store with
   Hani's tag. Shows only where that Amazon store pays a commission.
   Photos are free Unsplash photos of this KIND of product (data/products.json "photo"). Never use
   Amazon's own photos or prices here: Amazon only allows them through its Creators API. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const lang = () => (["en", "fr", "ar"].includes(document.documentElement.lang) ? document.documentElement.lang : "en");
  const TX = {
    en: { title: "🛒 Amazon picks", note: "Popular products to find on Amazon. Photos show the type of product; see exact items and prices on Amazon.", buy: "See on Amazon" },
    fr: { title: "🛒 Sélection Amazon", note: "Des produits populaires à trouver sur Amazon. Les photos montrent le type de produit ; articles exacts et prix sur Amazon.", buy: "Voir sur Amazon" },
    ar: { title: "🛒 مختارات أمازون", note: "منتجات رائجة تجدها على أمازون. الصور توضح نوع المنتج؛ شاهد المنتجات الدقيقة والأسعار على أمازون.", buy: "شاهد على أمازون" }
  };
  const L = (o) => (o && (o[lang()] || o.en)) || "";
  const photo = (p) => (/^photo-[0-9a-f-]+$/.test(String(p.photo || "")) ? `https://images.unsplash.com/${p.photo}?w=600&h=450&fit=crop&auto=format&q=70` : "");
  const MAX = 8;
  let items = [];

  function card(p) {
    const url = window.BZ.amazonUrl(p.query);
    const link = (cls, html, extra) => `<a class="${cls}" href="${esc(url)}" data-aff="${esc(url)}" data-track="amazon:${esc(p.id)}" data-store="${esc(window.BZ.storeFor(window.BZ.country()))}" target="_blank" rel="sponsored noopener"${extra || ""}>${html}</a>`;
    return `<article class="card dealc" style="--sc:#b35c00">
      ${link("thumb", `<img src="${esc(photo(p))}" alt="${esc(L(p.name))}" loading="lazy" decoding="async" onerror="this.closest('article').remove()">`)}
      <div class="cbody">
        <h3 class="dtitle">${esc(L(p.name))}</h3>
        <div class="dmeta">${esc(L(p.signal))}</div>
        <div class="dacts">${link("btn primary", esc(TX[lang()].buy))}</div>
      </div></article>`;
  }
  function render() {
    const sec = $("amazonPicks"); if (!sec || !window.BZ) return;
    const app = window.BZAPP || {}, t = TX[lang()], plain = window.BZ.amazonUrl("x");
    // The tag is what earns the commission: no tag for this country's Amazon store, no row.
    const pays = /[?&]tag=[^&]+/.test(window.BZ.affiliate(plain));
    const list = pays && !(app.savedOnly && app.savedOnly())
      ? items.filter((p) => photo(p) && (!app.passes || app.passes(p.name.en + " " + p.query, p.category))).slice(0, MAX) : [];
    if (!list.length) { sec.hidden = true; sec.innerHTML = ""; return; }
    sec.innerHTML = `<div class="wrap"><div class="sechead"><h2>${esc(t.title)}</h2><p class="mute">${esc(t.note)}</p></div><div class="grid">${list.map(card).join("")}</div></div>`;
    sec.hidden = false;
  }
  async function boot() {
    const [ps] = await Promise.all([fetch("/data/products.json").then((r) => (r.ok ? r.json() : [])).catch(() => []), window.BZ && window.BZ.affReady]);
    // Products known to be hot on Amazon first, then the newest ones.
    const hot = (p) => (/amazon/i.test((p.signal && p.signal.en) || "") ? 1 : 0);
    items = ps.map((p, i) => [p, i]).sort((a, b) => hot(b[0]) - hot(a[0]) || b[1] - a[1]).map((x) => x[0]);
    render();
  }
  document.addEventListener("bz:change", render);
  boot();
})();
